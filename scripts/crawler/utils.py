"""
scripts/crawler/utils.py
爬虫公共工具：日志、请求重试、文件读写、高德地理编码、PDF 文本提取

所有爬虫脚本都从这里导入工具函数，避免各脚本重复实现。
"""

import csv
import json
import logging
import os
import random
import re
import sys
import time
from functools import wraps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import (
    AMAP_GEOCODE_URL,
    AMAP_KEY,
    AMAP_QPS,
    HEADERS,
    LOG_FILE,
    MAX_RETRIES,
    REQUEST_DELAY,
    TIMEOUT,
)

# requests 为可选依赖，缺失时仍可运行离线模式（使用脚本内置数据）
try:
    import requests

    REQUESTS_AVAILABLE = True
except ImportError:  # pragma: no cover
    requests = None
    REQUESTS_AVAILABLE = False


# ============ 日志 ============
def setup_logger():
    """统一 logger：同时输出到控制台与 data/logs/crawler.log"""
    _logger = logging.getLogger("crawler")
    if _logger.handlers:
        return _logger

    _logger.setLevel(logging.INFO)
    formatter = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")

    file_handler = logging.FileHandler(LOG_FILE, encoding="utf-8")
    file_handler.setFormatter(formatter)

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)

    _logger.addHandler(file_handler)
    _logger.addHandler(console_handler)
    _logger.propagate = False
    return _logger


logger = setup_logger()


def require_requests():
    """请求类脚本的前置依赖检查"""
    if not REQUESTS_AVAILABLE:
        raise RuntimeError(
            "缺少依赖 requests，请先执行：pip install -r requirements.txt"
        )


# ============ 请求相关 ============
def random_delay(min_sec=1, max_sec=3):
    """随机延时，降低被目标站点限制的概率"""
    time.sleep(random.uniform(min_sec, max_sec))


def retry_on_failure(func):
    """请求失败自动重试，指数退避"""

    @wraps(func)
    def wrapper(*args, **kwargs):
        last_error = None
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                return func(*args, **kwargs)
            except Exception as e:  # noqa: BLE001
                last_error = e
                logger.warning(f"第 {attempt} 次尝试失败: {e}")
                if attempt < MAX_RETRIES:
                    wait = attempt * 2
                    logger.info(f"等待 {wait} 秒后重试...")
                    time.sleep(wait)
        logger.error(f"最终失败: {func.__name__} ({last_error})")
        return None

    return wrapper


@retry_on_failure
def fetch_page(
    url,
    params=None,
    headers=None,
    encoding=None,
    method="GET",
    data=None,
    json_body=None,
    timeout=None,
):
    """
    通用页面请求

    :param url: 请求 URL
    :param params: URL 查询参数
    :param headers: 自定义 headers
    :param encoding: 强制指定编码（gbk / utf-8）
    :param method: GET / POST
    :param data: POST 表单
    :param json_body: POST JSON
    :return: requests.Response，失败返回 None
    """
    require_requests()

    if headers is None:
        headers = HEADERS.copy()

    response = requests.request(
        method=method.upper(),
        url=url,
        params=params,
        headers=headers,
        data=data,
        json=json_body,
        timeout=timeout or TIMEOUT,
    )

    if encoding:
        response.encoding = encoding

    if response.status_code != 200:
        raise Exception(f"HTTP {response.status_code}: {url}")

    random_delay(REQUEST_DELAY * 0.5, REQUEST_DELAY * 1.5)
    return response


def fetch_json(url, params=None, headers=None):
    """请求并解析 JSON，失败返回空字典"""
    response = fetch_page(url, params=params, headers=headers)
    if response is None:
        return {}
    try:
        return response.json()
    except ValueError:
        logger.error(f"响应不是合法 JSON: {url}")
        return {}


# ============ 文件读写 ============
def save_json(data, filepath):
    """保存 JSON（UTF-8，保留中文）"""
    os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    logger.info(f"已保存: {filepath}（{len(data) if hasattr(data, '__len__') else 0} 条）")


def load_json(filepath, default=None):
    """读取 JSON"""
    if not os.path.exists(filepath):
        return default if default is not None else []
    with open(filepath, "r", encoding="utf-8") as f:
        return json.load(f)


def save_csv(data_list, filepath, fieldnames=None):
    """保存 CSV（utf-8-sig，Excel 直接打开不乱码）"""
    if not data_list:
        logger.warning(f"数据为空，跳过保存: {filepath}")
        return
    os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
    if fieldnames is None:
        fieldnames = list(data_list[0].keys())

    with open(filepath, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(data_list)
    logger.info(f"已保存: {filepath}，共 {len(data_list)} 条")


def load_csv(filepath):
    """读取 CSV 为字典列表"""
    if not os.path.exists(filepath):
        logger.warning(f"文件不存在: {filepath}")
        return []
    with open(filepath, "r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def save_rows(rows, csv_path, json_path=None):
    """CSV + JSON 双份落盘"""
    save_csv(rows, csv_path)
    if json_path:
        save_json(rows, json_path)


def dedupe_rows(rows, keys):
    """
    按指定字段去重，保留最后一次出现的记录

    :param rows: 字典列表
    :param keys: 去重字段名列表
    """
    merged = {}
    for row in rows:
        key = tuple(str(row.get(k, "")).strip() for k in keys)
        merged[key] = row
    return list(merged.values())


def normalize_name(name):
    """高校名称规范化：统一全角括号、去除空白"""
    if not name:
        return ""
    s = str(name).strip()
    s = s.replace("（", "(").replace("）", ")")
    s = re.sub(r"\s+", "", s)
    return s


# ============ 高德地图 API ============
def amap_is_configured():
    """是否已配置有效的高德 Key"""
    return (
        REQUESTS_AVAILABLE
        and bool(AMAP_KEY)
        and "你的高德" not in AMAP_KEY
        and len(AMAP_KEY) > 10
    )


def amap_geocode(address, city="", key=None):
    """
    高德正向地理编码：地址 -> 经纬度

    :return: {"lng":..., "lat":..., "formatted_address":..., "level":...} 或 None
    """
    if not address:
        return None
    if not (key or amap_is_configured()):
        return None

    params = {
        "key": key or AMAP_KEY,
        "address": address,
        "city": city,
        "output": "JSON",
    }
    data = fetch_json(AMAP_GEOCODE_URL, params=params)
    if not data or str(data.get("status")) != "1":
        logger.warning(f"地理编码失败: {address} -> {data.get('info') if data else '空响应'}")
        return None

    geocodes = data.get("geocodes") or []
    if not geocodes:
        logger.warning(f"未匹配到坐标: {address}")
        return None

    first = geocodes[0]
    location = first.get("location", "")
    if "," not in location:
        return None

    lng, lat = location.split(",", 1)
    return {
        "lng": float(lng),
        "lat": float(lat),
        "formatted_address": first.get("formatted_address", ""),
        "level": first.get("level", ""),
    }


def enrich_with_geocode(rows, address_key="address", city_key="city", sleep=None):
    """
    批量为记录补充经纬度（原地写入 lng / lat 字段）

    高德个人开发者 QPS 有上限，因此逐条限速调用。
    """
    if not amap_is_configured():
        logger.warning("未配置 AMAP_KEY，跳过坐标补全（可设置环境变量 AMAP_KEY）")
        return rows

    interval = sleep if sleep is not None else 1.0 / max(AMAP_QPS, 1)
    success = 0

    for index, row in enumerate(rows, start=1):
        address = row.get(address_key, "")
        city = row.get(city_key, "") or ""
        result = amap_geocode(address, city=city)
        if result:
            row["lng"] = result["lng"]
            row["lat"] = result["lat"]
            row["geocode_level"] = result["level"]
            success += 1
        else:
            row.setdefault("lng", "")
            row.setdefault("lat", "")
        if index % 10 == 0:
            logger.info(f"坐标补全进度 {index}/{len(rows)}，成功 {success} 条")
        time.sleep(interval)

    logger.info(f"坐标补全完成：{success}/{len(rows)} 条")
    return rows


# ============ PDF 解析（就业质量报告） ============
def read_pdf_text(filepath):
    """
    提取 PDF 全文，依次尝试 pdfplumber / pypdf / PyPDF2
    未安装任何 PDF 库时返回空字符串
    """
    if not os.path.exists(filepath):
        logger.warning(f"PDF 不存在: {filepath}")
        return ""

    try:
        import pdfplumber

        with pdfplumber.open(filepath) as pdf:
            return "\n".join((page.extract_text() or "") for page in pdf.pages)
    except ImportError:
        pass

    try:
        from pypdf import PdfReader

        reader = PdfReader(filepath)
        return "\n".join((page.extract_text() or "") for page in reader.pages)
    except ImportError:
        pass

    try:
        import PyPDF2

        reader = PyPDF2.PdfReader(filepath)
        return "\n".join((page.extract_text() or "") for page in reader.pages)
    except ImportError:
        logger.error("缺少 PDF 解析库，请执行：pip install pdfplumber")
        return ""
