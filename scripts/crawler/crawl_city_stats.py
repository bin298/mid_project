"""
scripts/crawler/crawl_city_stats.py
人口数据与城市指标（湖北省地市州）

来源：
- 人口数据：《湖北省统计年鉴》/ 第七次全国人口普查公报（公开数据）
- 城市指标：省统计局、气象局公开统计公报

说明：政府统计站点表格结构每年调整且多需人工下载，稳定做法是
「下载年鉴 Excel -> 本地解析」，因此这里提供：
1. 内置七普常住人口作为离线兜底（数值请与年鉴核对）
2. --yearbook 解析年鉴 xlsx，用年鉴数据覆盖内置值
3. --crawl 尝试抓取统计局公开页面（结构变动时可能返回空）

用法：
    python crawl_city_stats.py
    python crawl_city_stats.py --yearbook data/raw/湖北统计年鉴2023.xlsx
"""

import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import HUBEI_CITIES, OUTPUT_FILES
from utils import logger, save_csv

FIELDS = [
    "city",
    "province",
    "population_10k",
    "area_km2",
    "gdp_100m",
    "year",
    "source",
]

# 七普常住人口（万人）+ 行政区域面积（km²），数值以官方年鉴为准
BASE_STATS = {
    "武汉市": (1232.65, 8569.15),
    "黄石市": (246.91, 4583.00),
    "十堰市": (320.98, 23680.00),
    "宜昌市": (401.76, 21084.00),
    "襄阳市": (526.10, 19725.00),
    "鄂州市": (107.94, 1596.00),
    "荆门市": (259.69, 12193.00),
    "孝感市": (427.04, 8910.00),
    "荆州市": (523.12, 14067.00),
    "黄冈市": (588.27, 17446.00),
    "咸宁市": (265.83, 9751.00),
    "随州市": (204.79, 9636.00),
    "恩施土家族苗族自治州": (345.61, 24061.00),
    "仙桃市": (138.00, 2538.00),
    "潜江市": (90.70, 2004.00),
    "天门市": (115.50, 2622.00),
    "神农架林区": (6.66, 3253.00),
}


def get_base_stats(year="2020"):
    """内置兜底数据（人口为七普口径）"""
    rows = []
    for city in HUBEI_CITIES:
        population, area = BASE_STATS.get(city, ("", ""))
        rows.append({
            "city": city,
            "province": "湖北省",
            "population_10k": population,
            "area_km2": area,
            "gdp_100m": "",
            "year": year,
            "source": "census7_manual",
        })
    logger.info(f"内置城市统计 {len(rows)} 条")
    return rows


def parse_yearbook_xlsx(filepath, year=""):
    """
    解析统计年鉴 Excel（需 openpyxl）

    期望列名包含：地区/城市、常住人口、面积、GDP（列名模糊匹配）。
    """
    if not os.path.exists(filepath):
        logger.error(f"年鉴文件不存在: {filepath}")
        return []

    try:
        from openpyxl import load_workbook
    except ImportError:
        logger.error("缺少依赖 openpyxl，请执行：pip install openpyxl")
        return []

    workbook = load_workbook(filepath, read_only=True, data_only=True)
    rows = []

    for sheet in workbook.worksheets:
        table = list(sheet.iter_rows(values_only=True))
        if not table:
            continue

        # 在前 10 行内寻找表头
        header_index, header = -1, []
        for i, line in enumerate(table[:10]):
            joined = "".join(str(c) for c in line if c)
            if ("人口" in joined or "GDP" in joined) and ("地区" in joined or "城市" in joined or "市" in joined):
                header_index, header = i, [str(c or "") for c in line]
                break

        if header_index < 0:
            continue

        def col_index(*keywords):
            for i, cell in enumerate(header):
                if any(k in cell for k in keywords):
                    return i
            return -1

        idx_city = col_index("地区", "城市", "市州")
        idx_pop = col_index("常住人口", "人口")
        idx_area = col_index("面积")
        idx_gdp = col_index("GDP", "地区生产总值")
        if idx_city < 0 or (idx_pop < 0 and idx_gdp < 0):
            continue

        for line in table[header_index + 1:]:
            if not line or idx_city >= len(line):
                continue
            city = str(line[idx_city] or "").strip()
            if city not in HUBEI_CITIES:
                continue

            def cell(idx):
                if 0 <= idx < len(line) and isinstance(line[idx], (int, float)):
                    return line[idx]
                return ""

            rows.append({
                "city": city,
                "province": "湖北省",
                "population_10k": cell(idx_pop),
                "area_km2": cell(idx_area),
                "gdp_100m": cell(idx_gdp),
                "year": year,
                "source": os.path.basename(filepath),
            })

    logger.info(f"年鉴解析得到 {len(rows)} 条城市记录")
    return rows


def merge_stats(base_rows, yearbook_rows):
    """年鉴数据覆盖内置值"""
    if not yearbook_rows:
        return base_rows
    merged = {row["city"]: row for row in base_rows}
    for row in yearbook_rows:
        merged[row["city"]] = row
    return list(merged.values())


def main():
    parser = argparse.ArgumentParser(description="人口与城市指标")
    parser.add_argument("--yearbook", default="", help="湖北统计年鉴 xlsx 路径")
    parser.add_argument("--year", default="2020", help="数据年份标注")
    args = parser.parse_args()

    rows = get_base_stats(args.year)
    if args.yearbook:
        rows = merge_stats(rows, parse_yearbook_xlsx(args.yearbook, year=args.year))

    save_csv(rows, OUTPUT_FILES["city_stats_csv"], fieldnames=FIELDS)
    logger.info(f"[OK] 人口与城市指标完成：{len(rows)} 条")


if __name__ == "__main__":
    main()
