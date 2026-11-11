"""
scripts/utils/download_osm_roads.py
路网数据下载（数据来源：OpenStreetMap，经 OSMnx 获取）

OSM 数据遵守 ODbL 协议，使用时需注明 © OpenStreetMap contributors。

依赖：pip install osmnx
用法：
    python download_osm_roads.py                              # 湖北省驾车路网
    python download_osm_roads.py --place "Wuhan, Hubei, China"
    python download_osm_roads.py --city 武汉市 --network drive
"""

import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "crawler"
))

from config import (  # noqa: E402
    OSM_NETWORK_TYPE,
    OSM_PLACE,
    OSM_ROAD_EDGES_CSV,
    OSM_ROAD_GRAPHML,
    SPATIAL_DIR,
)
from utils import logger  # noqa: E402


def load_osmnx():
    """按需导入 osmnx，缺依赖时给出明确提示"""
    try:
        import osmnx as ox
        return ox
    except ImportError:
        logger.error("缺少依赖 osmnx，请执行：pip install osmnx")
        return None


def download_graph(place=None, bbox=None, network_type=OSM_NETWORK_TYPE):
    """
    下载路网图

    :param place: 地名，如 "Wuhan, Hubei, China"
    :param bbox: (north, south, east, west)，与 place 二选一
    """
    ox = load_osmnx()
    if ox is None:
        return None

    ox.settings.use_cache = True
    ox.settings.log_console = False

    if bbox:
        north, south, east, west = bbox
        logger.info(f"下载路网 bbox={bbox} network_type={network_type}")
        return ox.graph_from_bbox(
            bbox=(west, south, east, north), network_type=network_type
        )

    logger.info(f"下载路网 place={place} network_type={network_type}")
    return ox.graph_from_place(place, network_type=network_type, which_result=1)


def export_graph(graph, graphml_path, edges_csv):
    """保存 graphml 并导出边表 CSV（含长度，单位米）"""
    ox = load_osmnx()
    if ox is None or graph is None:
        return

    os.makedirs(os.path.dirname(graphml_path), exist_ok=True)
    ox.save_graphml(graph, graphml_path)
    logger.info(f"已保存路网图: {graphml_path}")

    nodes, edges = ox.graph_to_gdfs(graph)
    keep_columns = [
        c for c in ("length", "name", "highway", "oneway", "maxspeed", "geometry")
        if c in edges.columns
    ]
    edges_out = edges[keep_columns].copy()
    edges_out["u"] = edges_out.index.get_level_values(0)
    edges_out["v"] = edges_out.index.get_level_values(1)
    if "geometry" in edges_out.columns:
        edges_out["geometry"] = edges_out["geometry"].astype(str)

    os.makedirs(os.path.dirname(edges_csv), exist_ok=True)
    edges_out.to_csv(edges_csv, index=False, encoding="utf-8-sig")
    logger.info(f"已导出路网边表: {edges_csv}（{len(edges_out)} 条）")


def main():
    parser = argparse.ArgumentParser(description="下载 OSM 路网")
    parser.add_argument("--place", default=OSM_PLACE, help='地名，如 "Wuhan, Hubei, China"')
    parser.add_argument(
        "--city",
        default="",
        help="中文城市名，自动拼接成 OSM 地名（如 武汉市 -> Wuhan, Hubei, China 需手填）",
    )
    parser.add_argument(
        "--network",
        default=OSM_NETWORK_TYPE,
        choices=["drive", "drive_service", "walk", "bike", "all"],
        help="路网类型",
    )
    parser.add_argument(
        "--bbox",
        default="",
        help="边界框 north,south,east,west，填了则忽略 --place",
    )
    parser.add_argument("--graphml", default=OSM_ROAD_GRAPHML, help="graphml 输出路径")
    parser.add_argument("--edges-csv", default=OSM_ROAD_EDGES_CSV, help="边表 CSV 输出路径")
    args = parser.parse_args()

    bbox = None
    if args.bbox:
        parts = [float(x) for x in args.bbox.split(",")]
        if len(parts) == 4:
            bbox = tuple(parts)

    place = args.place
    if args.city:
        # OSM 检索中文地名支持不稳定，这里仅做提示，真正下载建议用拼音地名 + Hubei, China
        place = args.city
        logger.info("中文地名在 OSM 中可能检索失败，建议改用 --place 指定英文地名")

    graph = download_graph(place=place, bbox=bbox, network_type=args.network)
    export_graph(graph, args.graphml, args.edges_csv)
    logger.info(f"[OK] 路网数据输出目录: {SPATIAL_DIR}")


if __name__ == "__main__":
    main()
