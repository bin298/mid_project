/** 数字千分位 */
export function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '—'
  return Number(value).toLocaleString('zh-CN')
}

/** 万 / 亿 单位缩写 */
export function formatWan(value) {
  if (!value && value !== 0) return '—'
  const num = Number(value)
  if (num >= 10000) return `${(num / 10000).toFixed(1)} 万`
  return `${num}`
}

/** 百分比 */
export function formatPercent(value, digits = 1) {
  if (value === null || value === undefined || value === '') return '—'
  return `${Number(value).toFixed(digits)}%`
}

/** 层次对应的标签样式 */
export function levelClass(level = '') {
  if (level.includes('985')) return 'tag is-985'
  if (level.includes('211')) return 'tag is-211'
  if (level.includes('省重点')) return 'tag is-province'
  return 'tag is-ghost'
}

/** 层次简写 */
export function levelShort(level = '') {
  if (level.includes('985')) return '985'
  if (level.includes('211')) return '211'
  if (level.includes('省重点')) return '省重点'
  return '省属'
}

/** 学科等级颜色 */
export const GRADE_COLORS = {
  'A+': '#b45309',
  A: '#1d4ed8',
  'A-': '#0d9488',
  'B+': '#7c3aed',
  B: '#64748b',
}

export function gradeColor(grade) {
  return GRADE_COLORS[grade] || '#64748b'
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}
