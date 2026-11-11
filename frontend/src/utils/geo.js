/**
 * 地理工具：坐标系转换与几何计算
 *
 * 高德底图使用 GCJ-02，高校坐标多为 WGS-84，直接叠加会出现数百米偏移，
 * 因此地图展示前统一做 WGS-84 -> GCJ-02 转换。
 */

const PI = Math.PI
const A = 6378245.0
const EE = 0.00669342162296594323

function outOfChina(lng, lat) {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271
}

function transformLat(x, y) {
  let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0
  ret += ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0
  ret += ((160.0 * Math.sin((y / 12.0) * PI) + 320 * Math.sin((y * PI) / 30.0)) * 2.0) / 3.0
  return ret
}

function transformLng(x, y) {
  let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0
  ret += ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0
  ret += ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) * 2.0) / 3.0
  return ret
}

/** WGS-84 -> GCJ-02 */
export function wgs84ToGcj02(lng, lat) {
  if (outOfChina(lng, lat)) return [lng, lat]
  let dLat = transformLat(lng - 105.0, lat - 35.0)
  let dLng = transformLng(lng - 105.0, lat - 35.0)
  const radLat = (lat / 180.0) * PI
  let magic = Math.sin(radLat)
  magic = 1 - EE * magic * magic
  const sqrtMagic = Math.sqrt(magic)
  dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI)
  dLng = (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI)
  return [lng + dLng, lat + dLat]
}

/** GCJ-02 -> WGS-84（迭代逼近） */
export function gcj02ToWgs84(lng, lat) {
  if (outOfChina(lng, lat)) return [lng, lat]
  let wgsLng = lng
  let wgsLat = lat
  for (let i = 0; i < 3; i += 1) {
    const [gcjLng, gcjLat] = wgs84ToGcj02(wgsLng, wgsLat)
    wgsLng += lng - gcjLng
    wgsLat += lat - gcjLat
  }
  return [wgsLng, wgsLat]
}

/** 直接返回 [lat, lng] 供 Leaflet 使用 */
export function toLeaflet(lng, lat, convert = true) {
  if (!convert) return [lat, lng]
  const [gcjLng, gcjLat] = wgs84ToGcj02(lng, lat)
  return [gcjLat, gcjLng]
}

/** Haversine 距离，单位：公里 */
export function haversine([lng1, lat1], [lng2, lat2]) {
  const R = 6371
  const toRad = (v) => (v * PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

/** 生成近似的圆环多边形坐标（用于等时圈） */
export function ringPolygon([lng, lat], radiusKm, segments = 72) {
  const points = []
  const latDelta = radiusKm / 111.32
  const lngDelta = radiusKm / (111.32 * Math.cos((lat * PI) / 180))
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * 2 * PI
    points.push([lng + lngDelta * Math.cos(angle), lat + latDelta * Math.sin(angle)])
  }
  return points
}

/** 湖北省初始视野边界 */
export const HUBEI_BOUNDS = [
  [29.0, 108.3],
  [33.3, 116.2],
]
