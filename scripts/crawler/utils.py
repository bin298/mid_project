"""
scripts/crawler/utils.py
爬虫工具函数
"""

import time
import random
import requests
import logging
from functools import wraps
from config import HEADERS, REQUEST_DELAY, MAX_RETRIES, TIMEOUT

# 日志配置
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("crawler.log", encoding="utf-8"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


def random_delay(min_sec=1, max_sec=3):
    """随机延时，模拟人类行为"""
    delay = random.uniform(min_sec, max_sec)
    time.sleep(delay)


def retry_on_failure(func):
    """重试装饰器"""
    @wraps(func)
    def wrapper(*args, **kwargs):
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                return func(*args, **kwargs)
            except Exception as e:
                logger.warning(f"第{attempt}次尝试失败: {e}")
                if attempt < MAX_RETRIES:
                    wait = attempt * 2
                    logger.info(f"等待{wait}秒后重试...")
                    time.sleep(wait)
                else:
                    logger.error(f"最终失败: {func.__name__}")
                    return None
    return wrapper


@retry_on_failure
def fetch_page(url, params=None, headers=None, encoding=None):
    """
    通用页面请求
    :param url: 请求URL
    :param params: 查询参数
    :param headers: 自定义headers
    :param encoding: 编码
    :return: Response对象
    """
    if headers is None:
        headers = HEADERS.copy()
    
    response = requests.get(
        url,
        params=params,
        headers=headers,
        timeout=TIMEOUT
    )
    
    if encoding:
        response.encoding = encoding
    
    if response.status_code == 200:
        random_delay()
        return response
    else:
        raise Exception(f"HTTP {response.status_code}: {url}")


def save_json(data, filepath):
    """保存JSON文件"""
    import json
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    logger.info(f"已保存: {filepath}")


def save_csv(data_list, filepath, fieldnames=None):
    """保存CSV文件"""
    import csv
    if not data_list:
        logger.warning("数据为空，跳过保存")
        return
    
    if fieldnames is None:
        fieldnames = data_list[0].keys()
    
    with open(filepath, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data_list)
    logger.info(f"已保存: {filepath}，共{len(data_list)}条")
