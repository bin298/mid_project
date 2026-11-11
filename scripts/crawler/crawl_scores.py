"""
scripts/crawler/crawl_scores.py
爬取招生分数线（数据来源：阳光高考 / 各校招生网）

说明：
1. 阳光高考院校分数线为动态加载，稳定入口是院校页
   https://gaokao.chsi.com.cn/sch/schoolInfo--schId-{sch_id}.dhtml
   本脚本抓取该页表格，按表头关键字（省份/科类/批次/最低分/位次）解析。
2. 内置 SAMPLE_SCORES 仅用于跑通字段与离线演示，数值不代表真实录取线，
   正式使用请以省考试院或学校招生网公布数据为准。

用法：
    python crawl_scores.py                    # 离线样例
    python crawl_scores.py --sch-ids 10486,10487 --year 2024
"""

import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import HUBEI_PROVINCE, OUTPUT_FILES, SUNSHINE_SCHOOL_URL
from utils import fetch_page, logger, normalize_name, save_csv, save_json

FIELDS = [
    "university",
    "year",
    "province",
    "subject_type",
    "batch",
    "min_score",
    "min_rank",
    "source",
    "source_url",
]

# 示例数据：仅演示字段结构与下游流程，数值非真实录取线
SAMPLE_SCORES = [
    ("武汉大学", 10486, 2024, "物理类", "本科批", "", ""),
    ("华中科技大学", 10487, 2024, "物理类", "本科批", "", ""),
    ("武汉理工大学", 10497, 2024, "物理类", "本科批", "", ""),
    ("中国地质大学(武汉)", 10491, 2024, "物理类", "本科批", "", ""),
    ("华中师范大学", 10511, 2024, "物理类", "本科批", "", ""),
]


def get_sample_scores(year=2024):
    """离线样例（分数留空，避免误用为真实录取线）"""
    rows = []
    for university, sch_id, _year, subject, batch, score, rank in SAMPLE_SCORES:
        rows.append({
            "university": normalize_name(university),
            "year": year,
            "province": HUBEI_PROVINCE,
            "subject_type": subject,
            "batch": batch,
            "min_score": score,
            "min_rank": rank,
            "source": "sample",
            "source_url": SUNSHINE_SCHOOL_URL.format(sch_id=sch_id),
        })
    logger.info(f"内置分数线样例 {len(rows)} 条（分数为空，仅演示字段）")
    return rows


def _to_int(text):
    """从 '最低分 625' 这类文本中提取数字"""
    if not text:
        return ""
    match = re.search(r"\d{2,4}", str(text).replace(",", ""))
    return int(match.group()) if match else ""


def parse_score_table(html, university, year, source_url=""):
    """解析院校页面中的分数线表格"""
    try:
        from bs4 import BeautifulSoup
    except ImportError:
        logger.error("缺少依赖 beautifulsoup4，请执行：pip install -r requirements.txt")
        return []

    soup = BeautifulSoup(html, "html.parser")
    rows = []

    for table in soup.find_all("table"):
        header = [th.get_text(strip=True) for th in table.find_all("th")]
        header_text = " ".join(header)
        if not any(k in header_text for k in ("最低分", "录取分数", "投档线")):
            continue

        def find_col(*keywords):
            for i, cell in enumerate(header):
                if any(k in cell for k in keywords):
                    return i
            return -1

        idx_province = find_col("省份", "生源地")
        idx_subject = find_col("科类", "文理", "选科")
        idx_batch = find_col("批次")
        idx_score = find_col("最低分", "投档线", "录取分数")
        idx_rank = find_col("位次", "排名")
        if idx_score < 0:
            continue

        for tr in table.find_all("tr")[1:]:
            cells = [td.get_text(strip=True) for td in tr.find_all("td")]
            if len(cells) <= idx_score:
                continue

            score = _to_int(cells[idx_score])
            if not score:
                continue

            rows.append({
                "university": university,
                "year": year,
                "province": cells[idx_province] if 0 <= idx_province < len(cells) else HUBEI_PROVINCE,
                "subject_type": cells[idx_subject] if 0 <= idx_subject < len(cells) else "",
                "batch": cells[idx_batch] if 0 <= idx_batch < len(cells) else "",
                "min_score": score,
                "min_rank": _to_int(cells[idx_rank]) if 0 <= idx_rank < len(cells) else "",
                "source": "sunshine",
                "source_url": source_url,
            })

    return rows


def crawl_school_scores(sch_id, university, year):
    """抓取单所院校某年的分数线"""
    url = SUNSHINE_SCHOOL_URL.format(sch_id=sch_id)
    logger.info(f"抓取分数线: {university} ({url})")
    response = fetch_page(url, encoding="utf-8")
    if response is None:
        return []
    return parse_score_table(response.text, university, year, source_url=url)


def main():
    parser = argparse.ArgumentParser(description="爬取招生分数线")
    parser.add_argument("--sch-ids", default="", help="阳光高考院校 ID，逗号分隔，如 10486,10487")
    parser.add_argument("--names", default="", help="院校名称，逗号分隔（与 --sch-ids 顺序对应）")
    parser.add_argument("--year", type=int, default=2024, help="招生年份")
    parser.add_argument("--offline", action="store_true", help="只输出内置样例")
    args = parser.parse_args()

    rows = []
    sch_ids = [s.strip() for s in args.sch_ids.split(",") if s.strip()]
    names = [s.strip() for s in args.names.split(",") if s.strip()]

    if sch_ids and not args.offline:
        for index, sch_id in enumerate(sch_ids):
            university = names[index] if index < len(names) else f"院校{sch_id}"
            try:
                rows.extend(crawl_school_scores(sch_id, university, args.year))
            except Exception as e:  # noqa: BLE001
                logger.error(f"{university} 抓取失败: {e}")

    if not rows:
        logger.info("未获取到网络数据，使用内置样例")
        rows = get_sample_scores(args.year)

    save_csv(rows, OUTPUT_FILES["scores_csv"], fieldnames=FIELDS)
    save_json(rows, OUTPUT_FILES["scores_json"])
    logger.info(f"[OK] 分数线完成：{len(rows)} 条")


if __name__ == "__main__":
    main()
