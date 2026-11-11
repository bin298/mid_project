"""
scripts/crawler/config.py
爬虫全局配置：路径、请求、数据源、输出文件、空间数据
"""

import os

# ============ 路径配置 ============
CRAWLER_DIR = os.path.dirname(os.path.abspath(__file__))
SCRIPTS_DIR = os.path.dirname(CRAWLER_DIR)
BASE_DIR = os.path.dirname(SCRIPTS_DIR)

DATA_DIR = os.path.join(BASE_DIR, "data")
RAW_DIR = os.path.join(DATA_DIR, "raw")
PROCESSED_DIR = os.path.join(DATA_DIR, "processed")
SPATIAL_DIR = os.path.join(DATA_DIR, "spatial")
LOG_DIR = os.path.join(DATA_DIR, "logs")

# 各类原始资料目录（就业质量报告 PDF、知网手工导出、POI 结果）
EMPLOYMENT_PDF_DIR = os.path.join(RAW_DIR, "employment_reports")
PAPER_EXPORT_DIR = os.path.join(RAW_DIR, "papers")
POI_DIR = os.path.join(SPATIAL_DIR, "poi")

# 自动创建目录
for _d in (
    RAW_DIR,
    PROCESSED_DIR,
    SPATIAL_DIR,
    LOG_DIR,
    EMPLOYMENT_PDF_DIR,
    PAPER_EXPORT_DIR,
    POI_DIR,
):
    os.makedirs(_d, exist_ok=True)

LOG_FILE = os.path.join(LOG_DIR, "crawler.log")

# ============ 请求配置 ============
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                  "AppleWebKit/537.36 (KHTML, like Gecko) "
                  "Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Accept-Encoding": "gzip, deflate",
    "Connection": "keep-alive",
}

# 请求间隔（秒），避免被封
REQUEST_DELAY = 2
# 最大重试次数
MAX_RETRIES = 3
# 超时时间（秒）
TIMEOUT = 15

# ============ 高德地图 API（坐标数据来源） ============
# 建议用环境变量注入：set AMAP_KEY=xxxxx
AMAP_KEY = os.environ.get("AMAP_KEY", "65f9ae09b1fc2dc143e1276b081e961f")  # https://lbs.amap.com/ 申请
AMAP_GEOCODE_URL = "https://restapi.amap.com/v3/geocode/geo"
AMAP_POI_URL = "https://restapi.amap.com/v3/place/text"
# 个人开发者 QPS 上限 3，留一点余量
AMAP_QPS = 3
HUBEI_ADCODE = "420000"

# ============ 数据源地址 ============
# 高校基本信息（教育部全国高等学校名单）
MOE_UNIVERSITY_URL = "http://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A03/"
# 学科评估（教育部学位与研究生教育发展中心）
CDGDC_INDEX_URL = "https://www.cdgdc.edu.cn/"
CDGDC_DISCIPLINE_URL = "https://www.cdgdc.edu.cn/dslxkpgjggb/"
# 招生分数线（阳光高考）
SUNSHINE_GAOKAO_URL = "https://gaokao.chsi.com.cn/"
SUNSHINE_SCHOOL_URL = "https://gaokao.chsi.com.cn/sch/schoolInfo--schId-{sch_id}.dhtml"
# 论文合作（公开 API，合规优先）
OPENALEX_API = "https://api.openalex.org"
OPENALEX_MAILTO = os.environ.get("OPENALEX_MAILTO", "your_email@example.com")

# ============ 湖北省行政区划 ============
HUBEI_PROVINCE = "湖北省"
HUBEI_CITIES = [
    "武汉市", "黄石市", "十堰市", "宜昌市", "襄阳市", "鄂州市", "荆门市",
    "孝感市", "荆州市", "黄冈市", "咸宁市", "随州市",
    "恩施土家族苗族自治州", "仙桃市", "潜江市", "天门市", "神农架林区",
]

# ============ 空间数据（OSMnx 路网） ============
OSM_PLACE = "Hubei, China"
OSM_NETWORK_TYPE = "drive"
OSM_ROAD_GRAPHML = os.path.join(SPATIAL_DIR, "hubei_drive.graphml")
OSM_ROAD_EDGES_CSV = os.path.join(SPATIAL_DIR, "hubei_drive_edges.csv")

# ============ 输出文件 ============
OUTPUT_FILES = {
    # 高校基本信息 + 坐标
    "universities_csv": os.path.join(RAW_DIR, "universities.csv"),
    "universities_json": os.path.join(RAW_DIR, "universities.json"),
    "universities_geo_csv": os.path.join(PROCESSED_DIR, "universities_geo.csv"),
    # 学科评估
    "disciplines_csv": os.path.join(RAW_DIR, "disciplines.csv"),
    "disciplines_json": os.path.join(RAW_DIR, "disciplines.json"),
    # 分数线
    "scores_csv": os.path.join(RAW_DIR, "scores.csv"),
    "scores_json": os.path.join(RAW_DIR, "scores.json"),
    # 论文合作
    "papers_csv": os.path.join(RAW_DIR, "papers_collaboration.csv"),
    # 就业质量报告
    "employment_csv": os.path.join(PROCESSED_DIR, "employment_summary.csv"),
    # 人口与城市指标
    "city_stats_csv": os.path.join(RAW_DIR, "city_stats.csv"),
    # OSM POI
    "campus_poi_csv": os.path.join(POI_DIR, "campus_poi.csv"),
}

# ============ 数据库配置（可选，后端写入时使用） ============
DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "localhost"),
    "port": int(os.environ.get("DB_PORT", 5432)),
    "database": os.environ.get("DB_NAME", "hubei_campus"),
    "user": os.environ.get("DB_USER", "postgres"),
    "password": os.environ.get("DB_PASSWORD", "your_password"),
}
