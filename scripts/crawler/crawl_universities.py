"""
scripts/crawler/crawl_universities.py
爬取湖北省高校基本信息，并调用高德地图 API 补全坐标

数据来源：
1. 教育部全国高等学校名单（http://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A03/）
2. 高德地图地理编码 API（坐标数据）

用法：
    python crawl_universities.py                 # 使用内置整理数据 + 坐标补全
    python crawl_universities.py --source moe    # 先抓教育部名单，再补坐标
    python crawl_universities.py --no-geocode    # 只导出属性，不调高德
"""

import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import (
    AMAP_KEY,
    HUBEI_PROVINCE,
    MOE_UNIVERSITY_URL,
    OUTPUT_FILES,
    RAW_DIR,
)
from utils import (
    amap_is_configured,
    enrich_with_geocode,
    fetch_page,
    logger,
    normalize_name,
    save_csv,
    save_json,
)

# 统一字段顺序，CSV/JSON 与后端入库保持一致
FIELDS = [
    "name",
    "english_name",
    "code",
    "province",
    "city",
    "district",
    "address",
    "type",
    "level",
    "affiliation",
    "is_public",
    "website",
    "phone",
    "founded_year",
    "student_count",
    "campus_area",
    "lng",
    "lat",
    "geocode_level",
    "source",
]


def get_base_universities():
    """
    湖北省主要高校基础数据（人工整理，用于离线运行与字段校对）

    完整名单以教育部公布为准，可用 --source moe 抓取。
    """
    universities = [
        {
            "name": "武汉大学", "english_name": "Wuhan University", "code": "10486",
            "city": "武汉市", "district": "武昌区",
            "address": "湖北省武汉市武昌区八一路299号",
            "type": "综合", "level": "985/211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.whu.edu.cn",
            "phone": "027-68754231", "founded_year": 1893,
            "student_count": 58000, "campus_area": 5195,
            "source": "moe_manual",
        },
        {
            "name": "华中科技大学", "english_name": "Huazhong University of Science and Technology",
            "code": "10487", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区珞喻路1037号",
            "type": "理工", "level": "985/211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.hust.edu.cn",
            "phone": "027-87542228", "founded_year": 1952,
            "student_count": 60000, "campus_area": 7170,
            "source": "moe_manual",
        },
        {
            "name": "武汉理工大学", "english_name": "Wuhan University of Technology",
            "code": "10497", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区珞狮路122号",
            "type": "理工", "level": "211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.whut.edu.cn",
            "phone": "027-87859018", "founded_year": 1946,
            "student_count": 56000, "campus_area": 4000,
            "source": "moe_manual",
        },
        {
            "name": "中国地质大学(武汉)", "english_name": "China University of Geosciences (Wuhan)",
            "code": "10491", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区鲁磨路388号",
            "type": "理工", "level": "211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.cug.edu.cn",
            "phone": "027-67883041", "founded_year": 1952,
            "student_count": 30000, "campus_area": 1500,
            "source": "moe_manual",
        },
        {
            "name": "华中师范大学", "english_name": "Central China Normal University",
            "code": "10511", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区珞喻路152号",
            "type": "师范", "level": "211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.ccnu.edu.cn",
            "phone": "027-67867995", "founded_year": 1903,
            "student_count": 35000, "campus_area": 2000,
            "source": "moe_manual",
        },
        {
            "name": "中南财经政法大学", "english_name": "Zhongnan University of Economics and Law",
            "code": "10520", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市东湖高新技术开发区南湖大道182号",
            "type": "财经", "level": "211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.zuel.edu.cn",
            "phone": "027-88386296", "founded_year": 1948,
            "student_count": 28000, "campus_area": 2800,
            "source": "moe_manual",
        },
        {
            "name": "华中农业大学", "english_name": "Huazhong Agricultural University",
            "code": "10504", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区狮子山街1号",
            "type": "农林", "level": "211/双一流", "affiliation": "教育部",
            "is_public": True, "website": "https://www.hzau.edu.cn",
            "phone": "027-87282027", "founded_year": 1898,
            "student_count": 27000, "campus_area": 7500,
            "source": "moe_manual",
        },
        {
            "name": "湖北大学", "english_name": "Hubei University", "code": "10512",
            "city": "武汉市", "district": "武昌区",
            "address": "湖北省武汉市武昌区友谊大道368号",
            "type": "综合", "level": "省重点", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.hubu.edu.cn",
            "phone": "027-88664176", "founded_year": 1931,
            "student_count": 30000, "campus_area": 1500,
            "source": "moe_manual",
        },
        {
            "name": "武汉科技大学", "english_name": "Wuhan University of Science and Technology",
            "code": "10488", "city": "武汉市", "district": "青山区",
            "address": "湖北省武汉市青山区和平大道947号",
            "type": "理工", "level": "省重点", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.wust.edu.cn",
            "phone": "027-68862888", "founded_year": 1898,
            "student_count": 32000, "campus_area": 2500,
            "source": "moe_manual",
        },
        {
            "name": "湖北工业大学", "english_name": "Hubei University of Technology",
            "code": "10500", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区南李路28号",
            "type": "理工", "level": "省重点", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.hbut.edu.cn",
            "phone": "027-59750222", "founded_year": 1952,
            "student_count": 24000, "campus_area": 1600,
            "source": "moe_manual",
        },
        {
            "name": "武汉工程大学", "english_name": "Wuhan Institute of Technology",
            "code": "10490", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区雄楚大街693号",
            "type": "理工", "level": "省重点", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.wit.edu.cn",
            "phone": "027-87195649", "founded_year": 1972,
            "student_count": 22000, "campus_area": 1500,
            "source": "moe_manual",
        },
        {
            "name": "武汉纺织大学", "english_name": "Wuhan Textile University",
            "code": "10495", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区纺织路1号",
            "type": "理工", "level": "省属", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.wtu.edu.cn",
            "phone": "027-59367511", "founded_year": 1958,
            "student_count": 21000, "campus_area": 2000,
            "source": "moe_manual",
        },
        {
            "name": "江汉大学", "english_name": "Jianghan University", "code": "11072",
            "city": "武汉市", "district": "沌口经济开发区",
            "address": "湖北省武汉市经济技术开发区三角湖路8号",
            "type": "综合", "level": "省属", "affiliation": "武汉市",
            "is_public": True, "website": "https://www.jhun.edu.cn",
            "phone": "027-84237298", "founded_year": 2001,
            "student_count": 20000, "campus_area": 2100,
            "source": "moe_manual",
        },
        {
            "name": "长江大学", "english_name": "Yangtze University", "code": "10489",
            "city": "荆州市", "district": "荆州区",
            "address": "湖北省荆州市荆州区南环路1号",
            "type": "综合", "level": "省重点", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.yangtzeu.edu.cn",
            "phone": "0716-8060550", "founded_year": 1950,
            "student_count": 38000, "campus_area": 5118,
            "source": "moe_manual",
        },
        {
            "name": "三峡大学", "english_name": "China Three Gorges University",
            "code": "11075", "city": "宜昌市", "district": "西陵区",
            "address": "湖北省宜昌市西陵区大学路8号",
            "type": "综合", "level": "省重点", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.ctgu.edu.cn",
            "phone": "0717-6392282", "founded_year": 1923,
            "student_count": 35000, "campus_area": 3000,
            "source": "moe_manual",
        },
        {
            "name": "湖北中医药大学", "english_name": "Hubei University of Chinese Medicine",
            "code": "10507", "city": "武汉市", "district": "洪山区",
            "address": "湖北省武汉市洪山区黄家湖西路16号",
            "type": "医药", "level": "省属", "affiliation": "湖北省",
            "is_public": True, "website": "https://www.hbucm.edu.cn",
            "phone": "027-68890000", "founded_year": 1958,
            "student_count": 16000, "campus_area": 1600,
            "source": "moe_manual",
        },
    ]

    for uni in universities:
        uni["province"] = HUBEI_PROVINCE
        uni.setdefault("lng", "")
        uni.setdefault("lat", "")
        uni.setdefault("geocode_level", "")

    logger.info(f"内置高校数据共 {len(universities)} 所")
    return universities


def extract_city(location):
    """从「湖北省武汉市」这类所在地字段中提取地市州名称"""
    if not location:
        return ""
    remainder = re.sub(r"^.*?省", "", location).strip()
    match = re.match(r"(.+?(?:市|自治州|地区|林区))", remainder)
    if match:
        return match.group(1)
    return remainder


def parse_moe_table(html):
    """
    解析教育部全国高等学校名单页面中的表格

    页面结构可能调整，这里按表头关键字定位，避免依赖固定列序。
    """
    try:
        from bs4 import BeautifulSoup
    except ImportError:
        logger.error("缺少依赖 beautifulsoup4，请执行：pip install -r requirements.txt")
        return []

    soup = BeautifulSoup(html, "html.parser")

    for table in soup.find_all("table"):
        header_text = table.get_text(" ", strip=True)
        if "学校名称" not in header_text:
            continue

        header_cells = [th.get_text(strip=True) for th in table.find_all("th")]
        if not header_cells:
            first_row = table.find("tr")
            header_cells = [td.get_text(strip=True) for td in first_row.find_all("td")] if first_row else []

        def column_index(*keywords):
            for i, cell in enumerate(header_cells):
                if any(k in cell for k in keywords):
                    return i
            return -1

        idx_name = column_index("学校名称", "高校名称")
        idx_code = column_index("学校标识码", "代码")
        idx_dept = column_index("主管部门", "举办者")
        idx_city = column_index("所在地", "城市")
        idx_level = column_index("办学层次", "层次")
        idx_type = column_index("办学类型", "类型")

        results = []
        for row in table.find_all("tr")[1:]:
            cells = [td.get_text(strip=True) for td in row.find_all("td")]
            if len(cells) < 3 or idx_name < 0 or idx_name >= len(cells):
                continue

            name = normalize_name(cells[idx_name])
            if not name:
                continue

            dept = cells[idx_dept] if 0 <= idx_dept < len(cells) else ""
            location = cells[idx_city] if 0 <= idx_city < len(cells) else ""
            row_text = " ".join(cells)

            # 只保留湖北省内高校（教育部名单为全国表）
            if "湖北" not in location and "湖北" not in dept:
                continue

            results.append({
                "name": name,
                "english_name": "",
                "code": cells[idx_code] if 0 <= idx_code < len(cells) else "",
                "province": HUBEI_PROVINCE,
                "city": extract_city(location),
                "district": "",
                "address": "",
                "type": cells[idx_type] if 0 <= idx_type < len(cells) else "",
                "level": cells[idx_level] if 0 <= idx_level < len(cells) else "",
                "affiliation": dept,
                "is_public": "民办" not in row_text,
                "website": "",
                "phone": "",
                "founded_year": "",
                "student_count": "",
                "campus_area": "",
                "lng": "",
                "lat": "",
                "geocode_level": "",
                "source": "moe",
            })

        if results:
            logger.info(f"从教育部名单解析到 {len(results)} 条记录")
            return results

    logger.warning("教育部页面未找到「学校名称」表格，可能页面结构已调整")
    return []


def crawl_from_moe(url=MOE_UNIVERSITY_URL):
    """抓取教育部高校名单页面并解析（需要网络与 bs4）"""
    logger.info(f"抓取教育部名单: {url}")
    response = fetch_page(url, encoding="utf-8")
    if response is None:
        logger.error("教育部页面获取失败，退回内置数据")
        return []
    return parse_moe_table(response.text)


def main():
    parser = argparse.ArgumentParser(description="爬取湖北省高校基本信息与坐标")
    parser.add_argument(
        "--source",
        choices=["base", "moe", "both"],
        default="base",
        help="base=内置整理数据；moe=教育部名单；both=两者合并（默认 base）",
    )
    parser.add_argument("--no-geocode", action="store_true", help="跳过高德坐标补全")
    parser.add_argument("--amap-key", default=None, help="临时指定高德 Key")
    args = parser.parse_args()

    if args.amap_key:
        os.environ["AMAP_KEY"] = args.amap_key

    universities = []
    if args.source in ("base", "both"):
        universities.extend(get_base_universities())
    if args.source in ("moe", "both"):
        universities.extend(crawl_from_moe())

    if not universities:
        logger.error("没有获取到任何数据，退出")
        return

    # 按校名去重（教育部名单可能覆盖内置记录）
    merged = {}
    for uni in universities:
        merged[normalize_name(uni["name"])] = uni
    universities = list(merged.values())
    logger.info(f"去重后共 {len(universities)} 所高校")

    # 坐标补全
    if not args.no_geocode:
        if amap_is_configured() or args.amap_key:
            universities = enrich_with_geocode(universities)
        else:
            logger.warning(
                "未配置高德 Key（config.py 的 AMAP_KEY 或环境变量 AMAP_KEY），跳过坐标补全"
            )

    # 落盘：原始表 + 带坐标的空间化表
    save_csv(universities, OUTPUT_FILES["universities_csv"], fieldnames=FIELDS)
    save_json(universities, OUTPUT_FILES["universities_json"])

    geo_rows = [u for u in universities if u.get("lng") not in ("", None)]
    save_csv(geo_rows, OUTPUT_FILES["universities_geo_csv"], fieldnames=FIELDS)

    logger.info(
        f"[OK] 高校信息完成：共 {len(universities)} 所，含坐标 {len(geo_rows)} 所"
    )


if __name__ == "__main__":
    main()
