"""
scripts/crawler/crawl_employment.py
就业数据（来源：各校《毕业生就业质量年度报告》PDF）

流程：
1. 把各校就业质量报告 PDF 放入 data/raw/employment_reports/
2. 脚本批量提取文本，正则匹配就业率、升学率、留鄂就业比例等关键指标
3. 输出 data/processed/employment_summary.csv

用法：
    python crawl_employment.py                         # 扫描默认目录
    python crawl_employment.py --dir <报告目录> --year 2023
"""

import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import EMPLOYMENT_PDF_DIR, OUTPUT_FILES
from utils import logger, normalize_name, read_pdf_text, save_csv

FIELDS = [
    "university",
    "year",
    "graduates",
    "employment_rate",
    "further_study_rate",
    "abroad_rate",
    "hubei_retention_rate",
    "source_file",
]

GRADUATES_PATTERN = r"毕业生(?:总)?(?:人数|规模)[^\d]{0,8}([\d,]{4,7})\s*(?:人|名)"
EMPLOYMENT_PATTERN = r"(?:毕业去向落实率|就业率|落实率)[^\d]{0,12}(\d{2}(?:\.\d{1,2})?)\s*%"
FURTHER_PATTERN = r"(?:国内)?升学率[^\d]{0,12}(\d{2}(?:\.\d{1,2})?)\s*%"
ABROAD_PATTERN = r"(?:出国|出境)[^\d]{0,14}?(\d{2}(?:\.\d{1,2})?)\s*%"
HUBEI_PATTERN = r"(?:湖北省|留鄂|省内)[^\d]{0,20}?(\d{2}(?:\.\d{1,2})?)\s*%"
YEAR_PATTERN = r"(20\d{2})\s*届"


def _first_number(text, pattern):
    """返回第一个匹配到的数值（浮点），未匹配返回空字符串"""
    match = re.search(pattern, text)
    if not match:
        return ""
    try:
        return float(match.group(1).replace(",", ""))
    except ValueError:
        return ""


def infer_university(filename, text):
    """优先从文件名识别高校，其次从正文首段开头识别"""
    stem = os.path.splitext(os.path.basename(filename))[0]
    match = re.match(r"([\u4e00-\u9fa5()（）]{2,30})", stem)
    if match:
        return normalize_name(match.group(1))

    head = text[:200].replace("\n", "")
    match = re.search(r"([\u4e00-\u9fa5]{2,15}(?:大学|学院))", head)
    return normalize_name(match.group(1)) if match else ""


def parse_report(filepath, default_year=""):
    """解析单份就业质量报告"""
    text = read_pdf_text(filepath)
    if not text.strip():
        logger.warning(f"未提取到文本（扫描件需 OCR）: {os.path.basename(filepath)}")
        return None

    # 去除多余空白，避免正则跨行失效
    flat = re.sub(r"\s+", " ", text)
    university = infer_university(filepath, flat)
    if not university:
        logger.warning(f"无法识别高校名称: {os.path.basename(filepath)}")
        return None

    year_match = re.search(YEAR_PATTERN, flat)
    year = year_match.group(1) if year_match else default_year

    row = {
        "university": university,
        "year": year,
        "graduates": _first_number(flat, GRADUATES_PATTERN),
        "employment_rate": _first_number(flat, EMPLOYMENT_PATTERN),
        "further_study_rate": _first_number(flat, FURTHER_PATTERN),
        "abroad_rate": _first_number(flat, ABROAD_PATTERN),
        "hubei_retention_rate": _first_number(flat, HUBEI_PATTERN),
        "source_file": os.path.basename(filepath),
    }
    logger.info(
        f"{university} {year}：落实率 {row['employment_rate'] or '未识别'}%，"
        f"升学率 {row['further_study_rate'] or '未识别'}%"
    )
    return row


def main():
    parser = argparse.ArgumentParser(description="解析就业质量报告 PDF")
    parser.add_argument("--dir", default=EMPLOYMENT_PDF_DIR, help="PDF 所在目录")
    parser.add_argument("--year", default="", help="文件名无年份时的默认年份")
    args = parser.parse_args()

    if not os.path.isdir(args.dir):
        logger.error(f"目录不存在: {args.dir}")
        return

    pdf_files = sorted(
        os.path.join(args.dir, f)
        for f in os.listdir(args.dir)
        if f.lower().endswith(".pdf")
    )
    if not pdf_files:
        logger.warning(f"未找到 PDF，请把就业质量报告放入: {args.dir}")
        return

    rows = []
    for filepath in pdf_files:
        try:
            row = parse_report(filepath, default_year=args.year)
            if row:
                rows.append(row)
        except Exception as e:  # noqa: BLE001
            logger.error(f"解析失败 {os.path.basename(filepath)}: {e}")

    save_csv(rows, OUTPUT_FILES["employment_csv"], fieldnames=FIELDS)
    logger.info(f"[OK] 就业数据完成：{len(rows)}/{len(pdf_files)} 份报告")


if __name__ == "__main__":
    main()
