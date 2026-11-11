import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/api'

/** 全站数据源：高校 / 城市 / 学科 / 分数线 / 合作网络 */
export const useDataStore = defineStore('data', () => {
  const universities = ref([])
  const cities = ref([])
  const disciplines = ref([])
  const scores = ref([])
  const cooperation = ref([])
  const cooperationTrend = ref([])

  const loading = ref(false)
  const error = ref('')
  let loaded = false

  async function loadAll(force = false) {
    if (loaded && !force) return
    loading.value = true
    error.value = ''
    try {
      const [uni, city, disc, score, coop, trend] = await Promise.all([
        api.getUniversities(),
        api.getCities(),
        api.getDisciplines(),
        api.getScores(),
        api.getCooperation(),
        api.getCooperationTrend(),
      ])
      universities.value = uni || []
      cities.value = city || []
      disciplines.value = disc || []
      scores.value = score || []
      cooperation.value = coop || []
      cooperationTrend.value = trend || []
      loaded = true
    } catch (e) {
      error.value = e?.message || '数据加载失败'
    } finally {
      loading.value = false
    }
  }

  const cityOptions = computed(() => [...new Set(universities.value.map((u) => u.city))])
  const typeOptions = computed(() => [...new Set(universities.value.map((u) => u.type))])
  const levelOptions = [
    { label: '985', value: '985' },
    { label: '211', value: '211' },
    { label: '省重点', value: '省重点' },
    { label: '省属', value: '省属' },
  ]

  const stats = computed(() => {
    const list = universities.value
    const totalStudents = list.reduce((sum, u) => sum + (u.students || 0), 0)
    const aPlus = list.reduce((sum, u) => sum + (u.aPlus || 0), 0)
    const avgEmployment = list.length
      ? list.reduce((sum, u) => sum + (u.employmentRate || 0), 0) / list.length
      : 0
    return {
      universityCount: list.length,
      cityCount: new Set(list.map((u) => u.city)).size,
      studentTotal: totalStudents,
      aPlus,
      avgEmployment,
    }
  })

  function byId(id) {
    return universities.value.find((u) => u.id === id) || null
  }

  function disciplinesOf(universityId) {
    return disciplines.value.filter((d) => d.universityId === universityId)
  }

  function scoresOf(universityId) {
    return scores.value
      .filter((s) => s.universityId === universityId)
      .sort((a, b) => a.year - b.year)
  }

  function universitiesOfCity(cityName) {
    return universities.value.filter((u) => u.city === cityName)
  }

  return {
    universities,
    cities,
    disciplines,
    scores,
    cooperation,
    cooperationTrend,
    loading,
    error,
    loadAll,
    cityOptions,
    typeOptions,
    levelOptions,
    stats,
    byId,
    disciplinesOf,
    scoresOf,
    universitiesOfCity,
  }
})

/** 全局筛选条件（首页地图与列表共享） */
export const useFilterStore = defineStore('filter', () => {
  const keyword = ref('')
  const city = ref('')
  const level = ref('')
  const type = ref('')

  function reset() {
    keyword.value = ''
    city.value = ''
    level.value = ''
    type.value = ''
  }

  function matches(uni) {
    if (keyword.value) {
      const kw = keyword.value.trim().toLowerCase()
      const haystack = `${uni.name}${uni.enName || ''}${uni.city}${uni.district || ''}`.toLowerCase()
      if (!haystack.includes(kw)) return false
    }
    if (city.value && uni.city !== city.value) return false
    if (level.value && !uni.level.includes(level.value)) return false
    if (type.value && uni.type !== type.value) return false
    return true
  }

  const isActive = computed(() => Boolean(keyword.value || city.value || level.value || type.value))

  return { keyword, city, level, type, reset, matches, isActive }
})
