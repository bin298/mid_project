import * as mock from './mock'

const BASE = import.meta.env.VITE_API_BASE || '/api'
// 设为 true 时完全离线，不发起任何请求
const FORCE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

/**
 * 统一请求：后端未就绪 / 请求失败时自动降级到内置样例数据，
 * 保证前端独立可演示。对接 FastAPI 后只需保证返回结构一致。
 */
async function request(path, fallback) {
  if (FORCE_MOCK) {
    return fallback
  }
  try {
    const response = await fetch(`${BASE}${path}`, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    if (data && Array.isArray(data.items)) return data.items
    if (data && data.data) return data.data
    return data
  } catch {
    return fallback
  }
}

export const api = {
  getUniversities: () => request('/universities', mock.universities),
  getUniversity: (id) => {
    const found = mock.universities.find((u) => u.id === id)
    return request(`/universities/${id}`, found || null)
  },
  getDisciplines: () => request('/disciplines', mock.disciplines),
  getCities: () => request('/cities', mock.cities),
  getScores: () => request('/scores', mock.scores),
  getCooperation: () => request('/cooperation', mock.cooperation),
  getCooperationTrend: () => request('/cooperation/trend', mock.cooperationTrend),
}

export { mock }
