<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">均衡性分析</h1>
        <p class="page-sub">从城市尺度衡量高校资源的空间分布差异，量化「一城独大」的集聚程度</p>
      </div>
      <div class="segmented">
        <button
          v-for="item in metrics"
          :key="item.key"
          type="button"
          :class="{ 'is-active': metric === item.key }"
          @click="metric = item.key"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card is-accent">
        <span class="stat-label">资源首位城市</span>
        <strong class="stat-value">{{ topCity?.name || '—' }}</strong>
        <span class="stat-hint">
          占全省 {{ topCity ? ((topCity.count / totalUniversities) * 100).toFixed(1) : 0 }}% 的高校
        </span>
      </div>
      <div class="stat-card">
        <span class="stat-label">基尼系数</span>
        <strong class="stat-value">{{ giniValue }}</strong>
        <span class="stat-hint">0 完全均衡 · 1 完全集中</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">变异系数 CV</span>
        <strong class="stat-value">{{ cvValue }}</strong>
        <span class="stat-hint">标准差 / 均值</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">覆盖城市</span>
        <strong class="stat-value">{{ activeCities.length }} / {{ cityStats.length }}</strong>
        <span class="stat-hint">有高校布局的地市州</span>
      </div>
    </div>

    <div class="analysis-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">城市高校分布</span>
          <span class="muted" style="font-size: 11.5px">点击气泡查看城市画像</span>
        </div>
        <div class="map-box">
          <MapContainer :center="[31.1, 112.3]" :zoom="6" :min-zoom="5">
            <MarkerCluster :points="mapPoints" :active-id="selectedCity" @select="onCitySelect" />
            <IsochroneLayer
              v-if="selectedCityPoint"
              :center="{ lng: selectedCityPoint.lng, lat: selectedCityPoint.lat }"
              :times="[30, 60, 120]"
              :speed="70"
            />
          </MapContainer>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">
            {{ metrics.find((m) => m.key === metric)?.label }}排行
          </span>
          <span class="muted" style="font-size: 11.5px">Top 12</span>
        </div>
        <div class="panel-body">
          <BarChart
            :categories="barCategories"
            :series="[{ name: metrics.find((m) => m.key === metric)?.label, data: barValues }]"
            horizontal
            :height="420"
            :show-label="true"
            :unit="metricUnit"
            :max-bar-width="15"
          />
        </div>
      </section>
    </div>

    <div class="bottom-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">城市资源画像</span>
          <span class="muted" style="font-size: 11.5px">
            {{ selectedCity || '全省平均' }} vs 省域均值
          </span>
        </div>
        <div class="panel-body">
          <RadarChart :indicators="radarIndicators" :values="radarValues" :height="300" />
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">城市明细</span>
          <span class="muted" style="font-size: 11.5px">按高校数排序</span>
        </div>
        <div class="panel-body table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>城市</th>
                <th>高校数</th>
                <th>在校生</th>
                <th>A+ 学科</th>
                <th>每百万人口高校数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="city in sortedCities.slice(0, 9)" :key="city.name">
                <td>{{ city.name }}</td>
                <td class="mono">{{ city.count }}</td>
                <td class="mono">{{ formatNumber(city.students) }}</td>
                <td class="mono">{{ city.aPlus }}</td>
                <td class="mono">{{ city.perMillion.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <p class="note" style="margin-top: 14px">
      基尼系数与变异系数基于「地市州高校数量」计算；人口为第七次全国人口普查常住人口。指标仅反映数量分布，不代表办学质量差异。
    </p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/store'
import { formatNumber } from '@/utils/format'
import MapContainer from '@/components/map/MapContainer.vue'
import MarkerCluster from '@/components/map/MarkerCluster.vue'
import IsochroneLayer from '@/components/map/IsochroneLayer.vue'
import BarChart from '@/components/chart/BarChart.vue'
import RadarChart from '@/components/chart/RadarChart.vue'

const data = useDataStore()

const metric = ref('count')
const selectedCity = ref('')

const metrics = [
  { key: 'count', label: '高校数量', unit: ' 所' },
  { key: 'students', label: '在校生规模', unit: ' 人' },
  { key: 'perMillion', label: '每百万人口高校数', unit: ' 所' },
  { key: 'aPlus', label: 'A+ 学科数', unit: ' 个' },
]

const metricUnit = computed(() => metrics.find((m) => m.key === metric.value)?.unit || '')

const cityStats = computed(() =>
  data.cities.map((city) => {
    const unis = data.universities.filter((u) => u.city === city.name)
    return {
      ...city,
      count: unis.length,
      students: unis.reduce((sum, u) => sum + (u.students || 0), 0),
      aPlus: unis.reduce((sum, u) => sum + (u.aPlus || 0), 0),
      perMillion: city.population ? (unis.length / city.population) * 100 : 0,
    }
  }),
)

const activeCities = computed(() => cityStats.value.filter((c) => c.count > 0))

const sortedCities = computed(() => [...cityStats.value].sort((a, b) => b.count - a.count))

const totalUniversities = computed(() => data.universities.length)

const topCity = computed(() => sortedCities.value[0] || null)

const giniValue = computed(() => {
  const values = cityStats.value.map((c) => c.count).sort((a, b) => a - b)
  const n = values.length
  const sum = values.reduce((a, b) => a + b, 0)
  if (!n || !sum) return '0.000'
  let g = 0
  values.forEach((value, index) => {
    g += (2 * (index + 1) - n - 1) * value
  })
  return (g / (n * sum)).toFixed(3)
})

const cvValue = computed(() => {
  const values = cityStats.value.map((c) => c.count)
  const mean = values.reduce((a, b) => a + b, 0) / (values.length || 1)
  if (!mean) return '0.000'
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length || 1)
  return (Math.sqrt(variance) / mean).toFixed(2)
})

const barCities = computed(() =>
  [...activeCities.value]
    .sort((a, b) => (b[metric.value] || 0) - (a[metric.value] || 0))
    .slice(0, 12),
)

const barCategories = computed(() => barCities.value.map((c) => c.name))
const barValues = computed(() => barCities.value.map((c) => Number((c[metric.value] || 0).toFixed(2))))

const maxOf = (key) => Math.max(1, ...cityStats.value.map((c) => c[key] || 0))

const mapPoints = computed(() =>
  activeCities.value.map((city) => ({
    id: city.name,
    name: `${city.name} · ${city.count} 所高校`,
    lng: city.lng,
    lat: city.lat,
    color: selectedCity.value === city.name ? '#f59e0b' : '#1d4ed8',
    size: 16 + Math.min(20, (city.count / maxOf('count')) * 20),
  })),
)

const selectedCityPoint = computed(() =>
  cityStats.value.find((c) => c.name === selectedCity.value) || null,
)

const radarIndicators = [
  { name: '高校数量', max: 100 },
  { name: '在校生规模', max: 100 },
  { name: 'A+ 学科', max: 100 },
  { name: '高校密度', max: 100 },
]

function normalized(city) {
  return [
    Math.round(((city.count || 0) / maxOf('count')) * 100),
    Math.round(((city.students || 0) / maxOf('students')) * 100),
    Math.round(((city.aPlus || 0) / maxOf('aPlus')) * 100),
    Math.round(((city.perMillion || 0) / maxOf('perMillion')) * 100),
  ]
}

const radarValues = computed(() => {
  const average = radarIndicators.map((_, index) => {
    const list = activeCities.value
    if (!list.length) return 0
    return Math.round(
      list.reduce((sum, city) => sum + normalized(city)[index], 0) / list.length,
    )
  })

  const values = [{ name: '省域均值', data: average, color: '#94a3b8' }]
  if (selectedCityPoint.value) {
    values.unshift({
      name: selectedCity.value,
      data: normalized(selectedCityPoint.value),
      color: '#1d4ed8',
    })
  }
  return values
})

function onCitySelect(point) {
  selectedCity.value = selectedCity.value === point.id ? '' : point.id
}

onMounted(async () => {
  await data.loadAll()
  selectedCity.value = topCity.value?.name || ''
})
</script>

<style scoped>
.analysis-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.bottom-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 16px;
  margin-top: 16px;
}

.map-box {
  height: 424px;
  display: flex;
  border-radius: 0 0 var(--radius) var(--radius);
  overflow: hidden;
}

.table-wrap {
  max-height: 340px;
  overflow: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.data-table th {
  text-align: left;
  font-weight: 600;
  color: var(--c-muted);
  font-size: 11.5px;
  padding: 6px 8px;
  border-bottom: 1px solid var(--c-border);
  position: sticky;
  top: 0;
  background: #fff;
}

.data-table td {
  padding: 8px;
  border-bottom: 1px solid #f1f5fb;
  color: var(--c-text-2);
}

.data-table tbody tr:hover {
  background: #f8fafd;
}

@media (max-width: 1080px) {
  .analysis-grid,
  .bottom-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
