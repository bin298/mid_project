/**
 * 地理工具（window.Geo）
 *
 * 项目数据坐标统一为 WGS-84（天地图/谷歌地球拾取系）。
 * 高德底图为 GCJ-02，叠加 WGS-84 数据会偏移数百米，
 * 因此在高德底图下绘制前统一做 WGS-84 -> GCJ-02 正向转换；
 * 天地图 / Esri / OSM 底图（WGS 对齐）则直出。
 */
(function () {
  var PI = Math.PI;
  var A = 6378245.0;
  var EE = 0.00669342162296594323;

  function outOfChina(lng, lat) {
    return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
  }

  function transformLat(x, y) {
    var ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
    ret += ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0;
    ret += ((160.0 * Math.sin((y / 12.0) * PI) + 320 * Math.sin((y * PI) / 30.0)) * 2.0) / 3.0;
    return ret;
  }

  function transformLng(x, y) {
    var ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
    ret += ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0;
    ret += ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) * 2.0) / 3.0;
    return ret;
  }

  /** WGS-84 -> GCJ-02，返回 [lng, lat] */
  function wgs84ToGcj02(lng, lat) {
    if (outOfChina(lng, lat)) return [lng, lat];
    var dLat = transformLat(lng - 105.0, lat - 35.0);
    var dLng = transformLng(lng - 105.0, lat - 35.0);
    var radLat = (lat / 180.0) * PI;
    var magic = Math.sin(radLat);
    magic = 1 - EE * magic * magic;
    var sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI);
    dLng = (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI);
    return [lng + dLng, lat + dLat];
  }

  /** GCJ-02 → WGS-84（迭代反推，误差 < 1m） */
  function gcj02ToWgs84(lng, lat) {
    if (outOfChina(lng, lat)) return [lng, lat];
    var wgs = [lng, lat];
    for (var i = 0; i < 2; i++) {
      var gcj = wgs84ToGcj02(wgs[0], wgs[1]);
      wgs = [lng - (gcj[0] - lng), lat - (gcj[1] - lat)];
    }
    return wgs;
  }

  /**
   * 页面数据坐标（WGS-84）→ [lat, lng]。
   * gcj=true（高德底图）：正向偏移到 GCJ-02；gcj=false（天地图/Esri/OSM）：直出。
   */
  function toLeaflet(lng, lat, gcj) {
    if (!gcj) return [lat, lng];
    var g = wgs84ToGcj02(lng, lat);
    return [g[1], g[0]];
  }

  /** WGS-84 数据（校园 geojson 等）→ [lat, lng]，与 toLeaflet 同义，语义更明确 */
  function wgsToLeaflet(lng, lat, gcj) {
    return toLeaflet(lng, lat, gcj);
  }

  /** Haversine 距离，单位：公里 */
  function haversine(lng1, lat1, lng2, lat2) {
    var R = 6371;
    var toRad = function (v) { return (v * PI) / 180; };
    var dLat = toRad(lat2 - lat1);
    var dLng = toRad(lng2 - lng1);
    var a =
      Math.pow(Math.sin(dLat / 2), 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.pow(Math.sin(dLng / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  window.Geo = {
    wgs84ToGcj02: wgs84ToGcj02,
    gcj02ToWgs84: gcj02ToWgs84,
    toLeaflet: toLeaflet,
    wgsToLeaflet: wgsToLeaflet,
    haversine: haversine,
  };
})();
