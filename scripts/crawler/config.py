"""
scripts/crawler/config.py
爬虫全局配置
"""

import os

# ============ 路径配置 ============
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
RAW_DIR = os.path.join(DATA_DIR, "raw")
PROCESSED_DIR = os.path.join(DATA_DIR, "processed")
SPATIAL_DIR = os.path.join(DATA_DIR, "spatial")

# 自动创建目录
for d in [RAW_DIR, PROCESSED_DIR, SPATIAL_DIR]:
    os.makedirs(d, exist_ok=True)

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

# ============ 高德地图API ============
AMAP_KEY = "你的高德API_KEY"  # 去 https://lbs.amap.com/ 申请
AMAP_GEOCODE_URL = "https://restapi.amap.com/v3/geocode/geo"
AMAP_POI_URL = "https://restapi.amap.com/v3/place/text"

# ============ 数据库配置（可选） ============
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "hubei_campus",
    "user": "postgres",
    "password": "your_password"
}
