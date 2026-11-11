"""
scripts/crawler/crawl_papers.py
论文合作数据（合规优先）

合规说明：
- 中国知网、万方等商业数据库的服务条款禁止批量自动抓取。本脚本不访问这些站点，
  只解析用户自己通过检索界面「手工导出」的题录文件（RefWorks / EndNote / NoteExpress）。
- 需要自动化获取合作论文数据时，使用 OpenAlex（开放学术图谱，CC0）公开 API。

数据产出：
- 高校 × 合作国家 的论文合作量（OpenAlex）
- 高校 × 合作机构 的论文合作量（知网手工导出题录解析）

用法：
    python crawl_papers.py --universities "武汉大学,华中科技大学" --from 2019 --to 2024
    python crawl_papers.py --exports data/raw/papers/whu_2020_2024.txt
"""

import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import OPENALEX_API, OPENALEX_MAILTO, OUTPUT_FILES, PAPER_EXPORT_DIR
from utils import fetch_json, logger, normalize_name, save_csv

FIELDS = [
    "university",
    "partner_country",
    "partner_institution",
    "year_from",
    "year_to",
    "paper_count",
    "source",
]

# ============ OpenAlex：高校 × 合作国家 ============
def search_institution_id(name):
    """按校名查询 OpenAlex 机构 ID"""
    data = fetch_json(
        f"{OPENALEX_API}/institutions",
        params={"search": name, "per-page": 5, "mailto": OPENALEX_MAILTO},
    )
    for item in data.get("results", []):
        display = item.get("display_name", "")
        # 粗略匹配，避免把国外同名机构当成目标高校
        if name.split("(")[0][:2] in display or "China" in str(item.get("country_code")):
            return item.get("id", "").rsplit("/", 1)[-1], display
    return "", ""


def count_country_collaboration(institution_id, year_from, year_to):
    """按合作国家统计论文数（OpenAlex group_by）"""
    data = fetch_json(
        f"{OPENALEX_API}/works",
        params={
            "filter": f"institutions.id:{institution_id},"
                      f"publication_year:{year_from}-{year_to}",
            "group_by": "authorships.countries",
            "mailto": OPENALEX_MAILTO,
        },
    )
    groups = data.get("group_by", [])
    return [
        (
            g.get("key_display_name") or g.get("key", ""),
            g.get("count", 0),
        )
        for g in groups
    ]


def crawl_openalex(universities, year_from, year_to):
    """批量抓取合作国家维度数据"""
    rows = []
    for university in universities:
        institution_id, display = search_institution_id(university)
        if not institution_id:
            logger.warning(f"OpenAlex 未找到机构: {university}")
            continue

        logger.info(f"{university} -> {display} ({institution_id})")
        for country, count in count_country_collaboration(institution_id, year_from, year_to):
            rows.append({
                "university": normalize_name(university),
                "partner_country": country,
                "partner_institution": "",
                "year_from": year_from,
                "year_to": year_to,
                "paper_count": count,
                "source": "openalex",
            })
    return rows


# ============ 知网手工导出题录：高校 × 合作机构 ============
def parse_refworks_export(filepath):
    """
    解析知网/万方手工导出的 RefWorks 文本

    典型字段：RT(类型) T1(标题) AD(作者机构) PY(年份) SO(来源)
    """
    if not os.path.exists(filepath):
        logger.warning(f"题录文件不存在: {filepath}")
        return []

    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        raw = f.read()

    records = []
    current = {}

    for line in raw.splitlines():
        line = line.strip()
        match = re.match(r"^([A-Z][A-Z0-9])\s+(.*)$", line)
        if not match:
            continue
        tag, value = match.group(1), match.group(2).strip()

        if tag == "RT":
            if current:
                records.append(current)
            current = {"tags": {}}
        elif "tags" in current:
            current["tags"].setdefault(tag, []).append(value)

    if current:
        records.append(current)

    logger.info(f"解析题录 {len(records)} 条: {os.path.basename(filepath)}")
    return records


def aggregate_institutions(records, university):
    """统计与本机构合作的其他机构出现次数"""
    counter = {}
    for record in records:
        affiliations = record.get("tags", {}).get("AD", [])
        for affiliation in affiliations:
            for part in re.split(r"[;；]", affiliation):
                part = part.strip()
                if not part or university in part:
                    continue
                counter[part] = counter.get(part, 0) + 1

    return sorted(counter.items(), key=lambda x: x[1], reverse=True)


def crawl_manual_exports(exports, universities):
    """批量处理手工导出题录"""
    rows = []
    for filepath in exports:
        base = os.path.splitext(os.path.basename(filepath))[0]
        university = next((u for u in universities if u in base or normalize_name(u) in base), "")
        if not university:
            logger.warning(f"无法从文件名判断所属高校，跳过: {base}")
            continue

        records = parse_refworks_export(filepath)
        years = []
        for record in records:
            for value in record.get("tags", {}).get("PY", []):
                match = re.search(r"\d{4}", value)
                if match:
                    years.append(int(match.group()))

        year_from = min(years) if years else ""
        year_to = max(years) if years else ""

        for institution, count in aggregate_institutions(records, university):
            rows.append({
                "university": normalize_name(university),
                "partner_country": "",
                "partner_institution": institution,
                "year_from": year_from,
                "year_to": year_to,
                "paper_count": count,
                "source": "cnki_manual_export",
            })
    return rows


def main():
    parser = argparse.ArgumentParser(description="论文合作数据（OpenAlex API + 知网手工导出解析）")
    parser.add_argument(
        "--universities",
        default="武汉大学,华中科技大学,中国地质大学(武汉)",
        help="高校名称，逗号分隔",
    )
    parser.add_argument("--from", dest="year_from", type=int, default=2019)
    parser.add_argument("--to", dest="year_to", type=int, default=2024)
    parser.add_argument(
        "--exports",
        default="",
        help=f"知网手工导出题录路径，逗号分隔；留空则扫描 {PAPER_EXPORT_DIR}",
    )
    parser.add_argument("--skip-openalex", action="store_true", help="跳过 OpenAlex 网络抓取")
    args = parser.parse_args()

    universities = [u.strip() for u in args.universities.split(",") if u.strip()]

    rows = []
    if not args.skip_openalex:
        try:
            rows.extend(crawl_openalex(universities, args.year_from, args.year_to))
        except Exception as e:  # noqa: BLE001
            logger.error(f"OpenAlex 抓取失败: {e}")

    if args.exports:
        exports = [p.strip() for p in args.exports.split(",") if p.strip()]
    else:
        exports = [
            os.path.join(PAPER_EXPORT_DIR, f)
            for f in os.listdir(PAPER_EXPORT_DIR)
            if f.lower().endswith((".txt", ".ris", ".refworks"))
        ] if os.path.isdir(PAPER_EXPORT_DIR) else []

    if exports:
        rows.extend(crawl_manual_exports(exports, universities))

    if not rows:
        logger.warning("未获取到论文合作数据：请检查网络，或把知网导出题录放入 data/raw/papers/")
        return

    save_csv(rows, OUTPUT_FILES["papers_csv"], fieldnames=FIELDS)
    logger.info(f"[OK] 论文合作完成：{len(rows)} 条")


if __name__ == "__main__":
    main()
