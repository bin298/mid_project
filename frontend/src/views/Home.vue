<template>
  <div class="home">
    <!-- 2D 地图 -->
    <MapContainer
      v-show="viewMode === '2d'"
      :center="[30.72, 114.0]"
      :zoom="7"
      :tile-style="tileStyle"
      @ready="onMapReady"
    >
      <template #overlayTop>
        <div class="floating-panel left-panel">
          <SearchBar
            v-model="filters.keyword"
            :suggestions="suggestions"
            placeholder="搜索高校 / 城市"
            @select="onSuggestionSelect"
          />
          <div class="panel-divider"></div>
          <FilterPanel
            v-model="filterModel"
            :cities="data.cityOptions"
            :types="data.typeOptions"
            :levels="data.levelOptions"
          />
          <p class="panel-hint">
            当前筛选 <strong>{{ filtered.length }}</strong> / {{ data.universities.length }} 所高校
          </p>
        </div>

        <div class="floating-panel right-panel">
          <div class="panel-section">
            <div class="section-title">图层控制</div>
            <label class="switch-row">
              <span>高校标注（聚合）</span>
              <input v-model="layers.markers" type="checkbox" />
            </label>
            <label class="switch-row">
              <span>密度热力图</span>
              <input v-model="layers.heat" type="checkbox" />
            </label>
            <label class="switch-row">
              <span>等时圈（15 分钟）</span>
              <input v-model="layers.isochrone" type="checkbox" :disabled="!selected" />
            </label>
          </div>

          <div class="panel-divider"></div>

          <div class="panel-section">
            <div class="section-title">底图与场景</div>
            <div class="segmented">
              <button
                v-for="item in tileOptions"
                :key="item.value"
                type="button"
                :class="{ 'is-active': tileStyle === item.value }"
                @click="tileStyle = item.value"
              >
                {{ item.label }}
              </button>
            </div>
            <div class="segmented view-switch">
              <button type="button" :class="{ 'is-active': viewMode === '2d' }" @click="viewMode = '2d'">
                2D 地图
              </button>
              <button type="button" :class="{ 'is-active': viewMode === '3d' }" @click="viewMode = '3d'">
                3D 场景
              </button>
            </div>
          </div>

          <div class="panel-divider"></div>

          <div class="stat-mini">
            <div>
              <strong class="mono">{{ data.stats.universityCount }}</strong>
              <span>高校</span>
            </div>
            <div>
              <strong class="mono">{{ data.stats.cityCount }}</strong>
              <span>城市</span>
            </div>
            <div>
              <strong class="mono">{{ data.stats.aPlus }}</strong>
              <span>A+ 学科</span>
            </div>
          </div>
        </div>
      </template>

      <template #overlayBottom>
        <div class="legend">
          <span class="legend-item"><i class="dot dot-985"></i>985 高校</span>
          <span class="legend-item"><i class="dot dot-211"></i>211 高校</span>
          <span class="legend-item"><i class="dot dot-key"></i>省重点</span>
          <span class="legend-item"><i class="dot dot-other"></i>省属院校</span>
          <span class="legend-note">底图 © 高德 · 坐标 WGS-84 已转 GCJ-02</span>
        </div>
      </template>

      <MarkerCluster
        v-if="layers.markers"
        :points="filtered"
        :active-id="selected?.id"
        @select="onMarkerSelect"
      />
      <HeatmapLayer v-if="layers.heat" :points="heatPoints" visible />
      <IsochroneLayer
        v-if="layers.isochrone && selected"
        :center="{ lng: selected.lng, lat: selected.lat }"
        :times="[5, 10, 15]"
      />
    </MapContainer>

    <!-- 3D 场景 -->
    <CesiumViewer
      v-if="viewMode === '3d'"
      :points="filtered"
      :center="[112.27, 30.98]"
      :height="820000"
    />

    <!-- 选中高校详情抽屉 -->
    <transition name="drawer">
      <aside v-if="selected" class="drawer">
        <InfoCard
          :title="selected.name"
          :subtitle="selected.enName"
          :tag="levelShort(selected.level)"
          :tag-class="levelClass(selected.level)"
          closable
          :items="selectedItems"
          :link="`/university/${selected.id}`"
          link-text="进入高校详情"
          @close="selected = null"
        >
          <div class="drawer-extra">
            <div class="extra-row">
              <span>学科评估</span>
              <span class="mono">
                A+ {{ selected.aPlus }} · A {{ selected.a }} · A- {{ selected.aMinus }}
              </span>
            </div>
            <div class="extra-row">
              <span>2024 物理类参考线</span>
              <span class="mono">{{ selected.score2024 }} 分</span>
            </div>
            <div class="extra-row">
              <span>等时圈覆盖</span>
              <span class="mono">5 / 10 / 15 分钟（30km/h 估算）</span>
            </div>
          </div>
        </InfoCard>
      </aside>
    </transition>

    <Loading v-if="data.loading" overlay text="正在加载高校数据" />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useFilterStore, useDataStore } from '@/store'
import { levelClass, levelShort, formatNumber } from '@/utils/format'
import { toLeaflet } from '@/utils/geo'
import MapContainer from '@/components/map/MapContainer.vue'
import MarkerCluster from '@/components/map/MarkerCluster.vue'
import HeatmapLayer from '@/components/map/HeatmapLayer.vue'
import IsochroneLayer from '@/components/map/IsochroneLayer.vue'
import CesiumViewer from '@/components/map/CesiumViewer.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import FilterPanel from '@/components/common/FilterPanel.vue'
import InfoCard from '@/components/common/InfoCard.vue'
import Loading from '@/components/common/Loading.vue'

const data = useDataStore()
const filters = useFilterStore()

const mapInstance = ref(null)
const selected = ref(null)
const viewMode = ref('2d')
const tileStyle = ref('amap')

const layers = reactive({ markers: true, heat: false, isochrone: false })

const tileOptions = [
  { label: '标准', value: 'amap' },
  { label: '卫星', value: 'amapSatellite' },
  { label: 'OSM', value: 'osm' },
]

const filterModel = computed({
  get: () => ({ city: filters.city, level: filters.level, type: filters.type }),
  set: (value) => {
    filters.city = value.city || ''
    filters.level = value.level || ''
    filters.type = value.type || ''
  },
})

const filtered = computed(() => data.universities.filter((u) => filters.matches(u)))

const heatPoints = computed(() =>
  filtered.value.map((u) => ({
    lng: u.lng,
    lat: u.lat,
    weight: 0.3 + Math.min(0.7, (u.aPlus * 0.14 + u.students / 120000)),
  })),
)

const suggestions = computed(() => [
  ...data.universities.map((u) => ({ id: u.id, label: u.name, sub: `${u.city} · ${levelShort(u.level)}`, kind: 'university' })),
  ...data.cities.map((c) => ({ id: c.name, label: c.name, sub: '城市', kind: 'city' })),
])

const selectedItems = computed(() => {
  if (!selected.value) return []
  const u = selected.value
  return [
    { label: '所在城市', value: `${u.city} · ${u.district || ''}` },
    { label: '办学类型', value: `${u.type} · ${u.isPublic ? '公办' : '民办'}` },
    { label: '在校学生', value: `${formatNumber(u.students)} 人` },
    { label: '校园面积', value: `${formatNumber(u.area)} 亩` },
    { label: '建校年份', value: `${u.founded} 年` },
    { label: '就业率', value: `${u.employmentRate}%` },
  ]
})

function onMapReady(map) {
  mapInstance.value = map
  map.fitBounds([
    [29.2, 108.5],
    [33.2, 116.1],
  ])
}

function onMarkerSelect(point) {
  selected.value = point
  layers.isochrone = true
  if (mapInstance.value) {
    mapInstance.value.flyTo(toLeaflet(point.lng, point.lat), Math.max(11, mapInstance.value.getZoom()), {
      duration: 0.9,
    })
  }
}

function onSuggestionSelect(item) {
  if (!item) return
  if (item.kind === 'university') {
    const uni = data.byId(item.id)
    if (uni) onMarkerSelect(uni)
  } else if (item.kind === 'city') {
    filters.city = item.label
    const city = data.cities.find((c) => c.name === item.label)
    if (city && mapInstance.value) {
      mapInstance.value.flyTo(toLeaflet(city.lng, city.lat), 9, { duration: 0.9 })
    }
  }
}

onMounted(() => data.loadAll())
</script>

<style scoped>
.home {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.floating-panel {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 14px;
}

.left-panel {
  width: 286px;
}

.right-panel {
  width: 236px;
}

.panel-divider {
  height: 1px;
  background: var(--c-border);
  margin: 12px 0;
}

.panel-hint {
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--c-muted);
}

.panel-hint strong {
  color: var(--c-primary);
}

.section-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--c-text-2);
  letter-spacing: 0.02em;
  margin-bottom: 8px;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  color: var(--c-text-2);
  padding: 5px 0;
  cursor: pointer;
}

.switch-row input {
  appearance: none;
  width: 30px;
  height: 17px;
  border-radius: 999px;
  background: #d6dee9;
  position: relative;
  transition: background 0.18s ease;
  cursor: pointer;
  flex: 0 0 auto;
}

.switch-row input::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.18s ease;
}

.switch-row input:checked {
  background: var(--c-primary);
}

.switch-row input:checked::after {
  transform: translateX(13px);
}

.switch-row input:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.view-switch {
  margin-top: 8px;
  width: 100%;
}

.view-switch button {
  flex: 1;
}

.stat-mini {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  text-align: center;
}

.stat-mini strong {
  display: block;
  font-size: 17px;
  font-weight: 700;
  color: var(--c-primary);
  line-height: 1.3;
}

.stat-mini span {
  font-size: 10.5px;
  color: var(--c-muted);
}

.legend {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  border: 1px solid var(--c-border);
  box-shadow: var(--shadow-sm);
  font-size: 11.5px;
  color: var(--c-text-2);
  flex-wrap: wrap;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  border: 1.5px solid #fff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.24);
}

.dot-985 {
  background: #1d4ed8;
}

.dot-211 {
  background: #0d9488;
}

.dot-key {
  background: #7c3aed;
}

.dot-other {
  background: #64748b;
}

.legend-note {
  color: var(--c-muted);
  font-size: 10.5px;
}

.drawer {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 950;
  width: 320px;
}

.drawer-extra {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f7f9fd;
  font-size: 12px;
  color: var(--c-text-2);
}

.extra-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

@media (max-width: 900px) {
  .right-panel {
    display: none;
  }

  .drawer {
    display: none;
  }
}
</style>
