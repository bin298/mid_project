"""
scripts/crawler/crawl_universities.py
爬取湖北省高校基本信息
数据来源：教育部官网 + 手动补充
"""

import json
import os
from config import RAW_DIR, PROCESSED_DIR
from utils import logger, save_csv, save_json


def get_hubei_universities():
    """
    湖北省高校列表（教育部2024年公布）
    实际项目中可从教育部官网爬取，这里提供基础数据框架
    数据来源：http://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A03/
    """
    
    # 湖北省高校基础数据（部分示例，完整版需从教育部网站获取）
    universities = [
        {
            "name": "武汉大学",
            "english_name": "Wuhan University",
            "code": "10486",
            "city": "武汉市",
            "district": "武昌区",
            "address": "湖北省武汉市武昌区八一路299号",
            "type": "综合",
            "level": "985/211/双一流",
            "affiliation": "教育部",
            "is_public": True,
            "website": "https://www.whu.edu.cn",
            "phone": "027-68754231",
            "founded_year": 1893,
            "student_count": 58000,
            "campus_area": 5195,  # 亩
        },
        {
            "name": "华中科技大学",
            "english_name": "Huazhong University of Science and Technology",
            "code": "10487",
            "city": "武汉市",
            "district": "洪山区",
            "address": "湖北省武汉市洪山区珞喻路1037号",
            "type": "理工",
            "level": "985/211/双一流",
            "affiliation": "教育部",
            "is_public": True,
            "website": "https://www.hust.edu.cn",
            "phone": "027-87542228",
            "founded_year": 1952,
            "student_count": 60000,
            "campus_area": 7170,
        },
        {
            "name": "武汉理工大学",
            "english_name": "Wuhan University of Technology",
            "code": "10497",
            "city": "武汉市",
            "district": "洪山区",
            "address": "湖北省武汉市洪山区珞狮路122号",
            "type": "理工",
            "level": "211/双一流",
            "affiliation": "教育部",
            "is_public": True,
            "website": "https://www.whut.edu.cn",
            "phone": "027-87859018",
            "founded_year": 1946,
            "student_count": 56000,
            "campus_area": 4000,
        },
        {
            "name": "中国地质大学（武汉）",
            "english_name": "China University of Geosciences (Wuhan)",
            "code": "10491",
            "city": "武汉市",
            "district": "洪山区",
            "address": "湖北省武汉市洪山区鲁磨路388号",
            "type": "理工",
            "level": "211/双一流",
            "affiliation": "教育部",
            "is_public": True,
            "website": "https://www.cug.edu.cn",
            "phone": "027-67883041",
            "founded_year": 1952,
            "student_count": 30000,
            "campus_area": 1500,
        },
        {
            "name": "华中师范大学",
            "english_name": "Central China Normal University",
            "code": "10511",
            "city": "武汉市",
            "district": "洪山区",
            "address": "湖北省武汉市洪山区珞喻路152号",
            "type": "师范",
            "level": "211/双一流",
            "affiliation": "教育部",
            "is_public": True,
            "website": "https://www.ccnu.edu.cn",
            "phone": "027-67867995",
            "founded_year": 1903,
            "student_count": 35000,
            "campus_area": 2000,
        },
        {
            "name": "中南财经政法大学",
            "english_name": "Zhongnan University of Economics and Law",
            "code": "10520",
            "city": "武汉市",
            "district": "洪山区",
            "address": "湖北省武汉市东湖高新技术开发区南湖大道182号",
            "type": "财经",
            "level": "211/双一流",
            "affiliation": "教育部",
            "is_public": True,
            "website": "https://www.zuel.edu.cn",
            "phone": "027-88386296",
            "founded_year": 1948,
            "student_count": 28000,
            "campus_area": 2800,
        },
        {
            "name": "湖北大学",
            "english_name": "Hubei University",
            "code": "10512",
            "city": "武汉市",
            "district": "武昌区",
            "address": "湖北省武汉市武昌区友谊大道368号",
            "type": "综合",
            "level": "省重点",
            "affiliation": "湖北省",
            "is_public": True,
            "website": "https://www.hubu.edu.cn",
            "phone": "027-88664176",
            "founded_year": 1931,
            "student_count": 30000,
            "campus_area": 1500,
        },
        {
            "name": "武汉科技大学",
            "english_name": "Wuhan University of Science and Technology",
            "code": "10488",
            "city": "武汉市",
            "district": "青山区",
            "address": "湖北省武汉市青山区和平大道947号",
            "type": "理工",
            "level": "省重点",
            "affiliation": "湖北省",
            "is_public": True,
            "website": "https://www.wust.edu.cn",
            "phone": "027-68862888",
            "founded_year": 1898,
            "student_count": 32000,
            "campus_area": 2500,
        },
        {
            "name": "长江大学",
            "english_name": "Yangtze University",
            "code": "10489",
            "city": "荆州市",
            "district": "荆州区",
            "address": "湖北省荆州市荆州区南环路1号",
            "type": "综合",
            "level": "省重点",
            "affiliation": "湖北省",
            "is_public": True,
            "website": "https://www.yangtzeu.edu.cn",
            "phone": "0716-8060550",
            "founded_year": 1950,
            "student_count": 38000,
            "campus_area": 5118,
        },
        {
            "name": "三峡大学",
            "english_name": "China Three Gorges University",
            "code": "11075",
            "city": "宜昌市",
            "district": "西陵区",
            "address": "湖北省宜昌市西陵区大学路8号",
            "type": "综合",
            "level": "省重点",
            "affiliation": "湖北省",
            "is_public": True,
            "website": "https://www.ctgu.edu.cn",
            "phone": "0717-6392282",
            "founded_year": 1923,
            "student_count": 35000,
            "campus_area": 3000,
        },
    ]
    
    logger.info(f"共整理 {len(universities)} 所高校基础数据")
    return universities


def crawl_from_moe():
    """
    从教育部官网爬取完整高校名单（补充方案）
    教育部网址：http://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A03/
    
    注意：教育部网站结构可能变化，需根据实际页面调整选择器
    """
    from bs4 import BeautifulSoup
    from utils import fetch_page
    
    url = "http://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A03/202406/t20240621_1136980.html"
    
    try:
        response = fetch_page(url, encoding="utf-8")
        if response is None:
            logger.error("教育部页面获取失败")
            return []
        
        soup = BeautifulSoup(response.text, "html.parser")
        
        # 根据实际页面结构调整选择器
        # 教育部通常以表格形式展示
        table = soup.find("table")
        if table is None:
            logger.warning("未找到表格，尝试其他选择器")
            return []
        
        rows = table.find_all("tr")
        universities = []
        
        for row in rows[1:]:  # 跳过表头
            cols = row.find_all("td")
            if len(cols) >= 4:
                uni = {
                    "code": cols[0].get_text(strip=True),
                    "name": cols[1].get_text(strip=True),
                    "affiliation": cols[2].get_text(strip=True),
                    "city": cols[3].get_text(strip=True),
                    "level": cols[4].get_text(strip=True) if len(cols) > 4 else "",
                    "is_public": "公办" in cols[5].get_text(strip=True) if len(cols) > 5 else True,
                }
                universities.append(uni)
        
        logger.info(f"从教育部网站爬取到 {len(universities)} 所高校")
        return universities
        
    except Exception as e:
        logger.error(f"爬取教育部数据失败: {e}")
        return []


def main():
    """主函数"""
    # 方式1：使用整理好的数据
    universities = get_hubei_universities()
    
    # 方式2：从教育部爬取（可选）
    # moe_data = crawl_from_moe()
    
    # 保存原始数据
    save_csv(universities, os.path.join(RAW_DIR, "universities.csv"))
    save_json(universities, os.path.join(RAW_DIR, "universities.json"))
    
    logger.info("✅ 高校基本信息爬取完成")


if __name__ == "__main__":
    main()
