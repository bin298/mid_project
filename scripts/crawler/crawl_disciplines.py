"""
scripts/crawler/crawl_disciplines.py
爬取学科评估结果（数据来源：教育部学位与研究生教育发展中心）

说明：
1. 学位中心官网以 PDF / 图片形式公布评估结果，且页面结构会随轮次调整，
   这里提供「表格解析器 + 内置样例」两种方式，解析失败时自动退回样例数据。
2. 内置样例仅收录第四轮评估中湖北省高校的 A+ 学科子集，用于跑通流程与
   校验字段，完整结果请以官方公布文件为准。

用法：
    python crawl_disciplines.py              # 离线样例 + 尽量抓取
    python crawl_disciplines.py --offline     # 只用内置样例
    python crawl_disciplines.py --url <评估结果页面URL>
"""

import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import CDGDC_DISCIPLINE_URL, OUTPUT_FILES
from utils import fetch_page, logger, normalize_name, save_csv, save_json

FIELDS = [
    "university",
    "discipline_code",
    "discipline_name",
    "category",
    "grade",
    "round",
    "source",
    "source_url",
]

# 第四轮学科评估 A+ 学科（湖北省高校，示例子集）
SAMPLE_DISCIPLINES = [
    # 武汉大学
    ("武汉大学", "0305", "马克思主义理论", "法学", "A+"),
    ("武汉大学", "0708", "地球物理学", "理学", "A+"),
    ("武汉大学", "0816", "测绘科学与技术", "工学", "A+"),
    ("武汉大学", "1205", "图书情报与档案管理", "管理学", "A+"),
    # 华中科技大学
    ("华中科技大学", "0802", "机械工程", "工学", "A+"),
    ("华中科技大学", "0803", "光学工程", "工学", "A+"),
    ("华中科技大学", "0831", "生物医学工程", "工学", "A+"),
    ("华中科技大学", "1004", "公共卫生与预防医学", "医学", "A+"),
    # 中国地质大学(武汉)
    ("中国地质大学(武汉)", "0709", "地质学", "理学", "A+"),
    ("中国地质大学(武汉)", "0818", "地质资源与地质工程", "工学", "A+"),
    # 华中农业大学
    ("华中农业大学", "0902", "园艺学", "农学", "A+"),
    ("华中农业大学", "0905", "畜牧学", "农学", "A+"),
    ("华中农业大学", "0906", "兽医学", "农学", "A+"),
    # 武汉理工大学
    ("武汉理工大学", "0805", "材料科学与工程", "工学", "A+"),
]

GRADE_PATTERN = r"A\+|A-|A|B\+|B-|B|C\+|C-|C"


def get_sample_disciplines():
    """内置样例数据（第四轮 A+ 学科子集）"""
    rows = []
    for university, code, name, category, grade in SAMPLE_DISCIPLINES:
        rows.append({
            "university": normalize_name(university),
            "discipline_code": code,
            "discipline_name": name,
            "category": category,
            "grade": grade,
            "round": "第四轮",
            "source": "cdgdc_sample",
            "source_url": CDGDC_DISCIPLINE_URL,
        })
    logger.info(f"内置学科评估样例 {len(rows)} 条")
    return rows


def parse_discipline_table(html, round_name="第四轮", source_url=CDGDC_DISCIPLINE_URL):
    """
    通用表格解析：抓取「高校 / 学科 / 评估结果」三列

    学位中心页面通常按学科分表公布，表头包含「学校名称」「学科名称」「评估结果」。
    """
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

        # 定位必需列
        def find_col(*keywords):
            for i, cell in enumerate(header):
                if any(k in cell for k in keywords):
                    return i
            return -1

        idx_uni = find_col("学校", "高校", "单位")
        idx_disc = find_col("学科", "专业")
        idx_grade = find_col("评估", "结果", "等级")
        if idx_uni < 0 or idx_disc < 0 or idx_grade < 0:
            continue

        for tr in table.find_all("tr")[1:]:
            cells = [td.get_text(strip=True) for td in tr.find_all("td")]
            if len(cells) <= max(idx_uni, idx_disc, idx_grade):
                continue

            university = normalize_name(cells[idx_uni])
            discipline = cells[idx_disc]
            grade = cells[idx_grade]

            if not university or not discipline:
                continue

            # 学科名称常带代码前缀，如 "0816 测绘科学与技术"
            code = ""
            name = discipline
            parts = discipline.split(None, 1)
            if len(parts) == 2 and parts[0].isdigit():
                code, name = parts[0], parts[1]

            rows.append({
                "university": university,
                "discipline_code": code,
                "discipline_name": name,
                "category": "",
                "grade": grade,
                "round": round_name,
                "source": "cdgdc",
                "source_url": source_url,
            })

    if rows:
        logger.info(f"从页面解析到 {len(rows)} 条学科评估记录")
    else:
        logger.warning("页面未解析到学科评估表格（可能为 PDF/图片公布，需人工转换）")
    return rows


def crawl_disciplines(url=CDGDC_DISCIPLINE_URL, round_name="第四轮"):
    """抓取指定页面（网络不可用时返回空列表）"""
    logger.info(f"抓取学科评估页面: {url}")
    response = fetch_page(url, encoding="utf-8")
    if response is None:
        return []
    return parse_discipline_table(response.text, round_name=round_name, source_url=url)


def main():
    parser = argparse.ArgumentParser(description="爬取学科评估结果")
    parser.add_argument("--url", default=CDGDC_DISCIPLINE_URL, help="评估结果页面地址")
    parser.add_argument("--round", default="第四轮", help="评估轮次标注")
    parser.add_argument("--offline", action="store_true", help="只输出内置样例")
    args = parser.parse_args()

    rows = []
    if not args.offline:
        try:
            rows = crawl_disciplines(args.url, round_name=args.round)
        except Exception as e:  # noqa: BLE001
            logger.error(f"抓取失败: {e}")

    if not rows:
        logger.info("使用内置样例数据")
        rows = get_sample_disciplines()

    save_csv(rows, OUTPUT_FILES["disciplines_csv"], fieldnames=FIELDS)
    save_json(rows, OUTPUT_FILES["disciplines_json"])
    logger.info(f"[OK] 学科评估完成：{len(rows)} 条")


if __name__ == "__main__":
    main()
