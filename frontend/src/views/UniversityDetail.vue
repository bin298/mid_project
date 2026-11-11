<template>
  <div class="page">
    <Loading v-if="!uni" text="正在加载高校档案" />

    <template v-else>
      <button type="button" class="back-btn" @click="$router.back()">← 返回上一页</button>

      <section class="hero">
        <div class="hero-main">
          <div class="hero-tags">
            <span :class="levelClass(uni.level)">{{ levelShort(uni.level) }}</span>
            <span class="tag is-ghost">{{ uni.type }}</span>
            <span class="tag is-ghost">{{ uni.city }} · {{ uni.district }}</span>
            <span class="tag is-ghost">{{ uni.affiliation }}</span>
          </div>
          <h1 class="hero-title">{{ uni.name }}</h1>
          <p class="hero-en">{{ uni.enName }}</p>
          <p class="hero-intro">{{ uni.intro }}</p>
        </div>

        <div class="hero-side">
          <a :href="uni.website" target="_blank" rel="noreferrer" class="btn is-primary">
            访问学校官网 ↗
          </a>
          <span class="mono hero-code">院校代码 {{ uni.code || '—' }}</span>
        </div>
      </section>

      <div class="stat-grid">
        <div class="stat-card is-accent">
          <span class="stat-label">A+ 学科</span>
          <strong class="stat-value">{{ uni.aPlus }}</strong>
          <span class="stat-hint">A {{ uni.a }} · A- {{ uni.aMinus }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">在校学生</span>
          <strong class="stat-value">{{ formatNumber(uni.students) }}</strong>
          <span class="stat-hint">人</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">校园面积</span>
          <strong class="stat-value">{{ formatNumber(uni.area) }}</strong>
          <span class="stat-hint">亩</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">就业率</span>
          <strong class="stat-value">{{ uni.employmentRate }}%</strong>
          <span class="stat-hint">毕业生就业质量报告</span>
        </div>
      </div>

      <div class="detail-grid">
        <div class="left-col">
          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">区位与可达性</span>
              <span class="muted" style="font-size: 11.5px">
                {{ uni.lng.toFixed(4) }}, {{ uni.lat.toFixed(4) }}
              </span>
            </div>
            <div class="map-box">
              <MapContainer :center="mapCenter" :zoom="13" :min-zoom="10">
                <MarkerCluster :points="[uni]" :active-id="uni.id" />
                <IsochroneLayer :center="{ lng: uni.lng, lat: uni.lat }" :times="[5, 10, 15]" />
              </MapContainer>
            </div>
            <div class="map-foot">
              <span>等时圈按平均车速 30km/h 估算，可用于分析校园周边 15 分钟服务范围</span>
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">优势学科</span>
              <span class="muted" style="font-size: 11.5px">{{ subjects.length }} 个</span>
            </div>
            <div class="panel-body">
              <div v-if="subjects.length" class="list">
                <router-link
                  v-for="item in subjects"
                  :key="item.id"
                  to="/discipline"
                  class="list-row"
                >
                  <span class="row-main">
                    <span class="row-title">{{ item.discipline }}</span>
                    <span class="row-sub">{{ item.code }} · {{ item.category }} · {{ item.round }}</span>
                  </span>
                  <span class="grade" :style="{ color: gradeColor(item.grade) }">{{ item.grade }}</span>
                </router-link>
              </div>
              <p v-else class="note">该校暂未收录 A+ 学科，可在「学科联通」页面查看完整学科评估数据。</p>
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">基本信息</span>
            </div>
            <div class="panel-body">
              <dl class="base-info">
                <div v-for="item in baseInfo" :key="item.label">
                  <dt>{{ item.label }}</dt>
                  <dd>{{ item.value }}</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>

        <div class="right-col">
          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">综合实力画像</span>
              <span class="muted" style="font-size: 11.5px">演示评分</span>
            </div>
            <div class="panel-body">
              <RadarChart :indicators="radarIndicators" :values="radarValues" :height="300" />
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">近年录取分数</span>
              <span class="muted" style="font-size: 11.5px">{{ subjectLabel }}</span>
            </div>
            <div class="panel-body">
              <TimelineChart
                :categories="scoreYears"
                :series="[{ name: '最低分', data: scoreValues }]"
                unit=" 分"
                :height="238"
              />
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">同城高校</span>
              <span class="muted" style="font-size: 11.5px">{{ uni.city }}</span>
            </div>
            <div class="panel-body">
              <div class="nearby">
                <router-link
                  v-for="item in nearby"
                  :key="item.id"
                  :to="`/university/${item.id}`"
                  class="nearby-card"
                >
                  <span :class="levelClass(item.level)">{{ levelShort(item.level) }}</span>
                  <strong>{{ item.name }}</strong>
                  <span class="nearby-score mono">参考线 {{ item.score2024 }} 分</span>
                </router-link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useDataStore } from '@/store'
import { formatNumber, gradeColor, levelClass, levelShort } from '@/utils/format'
import { toLeaflet } from '@/utils/geo'
import MapContainer from '@/components/map/MapContainer.vue'
import MarkerCluster from '@/components/map/MarkerCluster.vue'
import IsochroneLayer from '@/components/map/IsochroneLayer.vue'
import RadarChart from '@/components/chart/RadarChart.vue'
import TimelineChart from '@/components/chart/TimelineChart.vue'
import Loading from '@/components/common/Loading.vue'

const props = defineProps({
  id: { type: String, required: true },
})

const data = useDataStore()

const uni = computed(() => data.byId(props.id))
const subjects = computed(() => data.disciplinesOf(props.id))
const nearby = computed(() => {
  if (!uni.value) return []
  return data.universities
    .filter((u) => u.city === uni.value.city && u.id !== uni.value.id)
    .sort((a, b) => b.aPlus - a.aPlus)
    .slice(0, 4)
})

const mapCenter = computed(() => (uni.value ? toLeaflet(uni.value.lng, uni.value.lat) : [30.59, 114.3]))

const baseInfo = computed(() => {
  if (!uni.value) return []
  return [
    { label: '办学层次', value: uni.value.level },
    { label: '办学类型', value: uni.value.isPublic ? '公办' : '民办' },
    { label: '主管部门', value: uni.value.affiliation },
    { label: '建校年份', value: `${uni.value.founded} 年` },
    { label: '通信地址', value: uni.value.address },
    { label: '招生电话', value: uni.value.phone },
  ]
})

const radarIndicators = [
  { name: '学科实力', max: 100 },
  { name: '师资规模', max: 100 },
  { name: '科研产出', max: 100 },
  { name: '生源质量', max: 100 },
  { name: '就业质量', max: 100 },
]

const radarValues = computed(() => {
  if (!uni.value?.radar) return []
  return [
    {
      name: uni.value.name,
      data: radarIndicators.map((indicator) => uni.value.radar[indicator.name] || 0),
      color: '#1d4ed8',
    },
  ]
})

const scoreRows = computed(() => data.scoresOf(props.id))
const scoreYears = computed(() => scoreRows.value.map((row) => `${row.year}`))
const scoreValues = computed(() => scoreRows.value.map((row) => row.minScore))
const subjectLabel = computed(() => scoreRows.value[0]?.subject || '物理类')

onMounted(() => data.loadAll())
</script>

<style scoped>
.back-btn {
  border: none;
  background: none;
  color: var(--c-text-2);
  font-size: 12.5px;
  padding: 0 0 12px;
}

.back-btn:hover {
  color: var(--c-primary);
}

.hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 26px;
  margin-bottom: 16px;
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
  background:
    radial-gradient(circle at 92% 8%, rgba(13, 148, 136, 0.18), transparent 46%),
    linear-gradient(135deg, #12275c 0%, #1d4ed8 58%, #0d9488 130%);
  color: #fff;
  box-shadow: 0 18px 40px rgba(18, 39, 92, 0.24);
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.hero-tags .tag {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
}

.hero-title {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.35;
}

.hero-en {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.62);
  letter-spacing: 0.02em;
}

.hero-intro {
  margin-top: 12px;
  max-width: 640px;
  font-size: 13px;
  line-height: 1.85;
  color: rgba(255, 255, 255, 0.86);
}

.hero-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  flex: 0 0 auto;
}

.hero-side .btn {
  background: #fff;
  color: #12275c;
  border-color: transparent;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16);
}

.hero-code {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.62);
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
  align-items: start;
}

.left-col,
.right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.map-box {
  height: 318px;
  display: flex;
  overflow: hidden;
}

.map-foot {
  padding: 9px 16px;
  border-top: 1px solid var(--c-border);
  font-size: 11.5px;
  color: var(--c-muted);
}

.grade {
  font-size: 12.5px;
  font-weight: 700;
}

.base-info {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 18px;
  margin: 0;
}

.base-info dt {
  font-size: 11.5px;
  color: var(--c-muted);
  margin-bottom: 3px;
}

.base-info dd {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--c-text);
  word-break: break-all;
}

.nearby {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(148px, 1fr));
  gap: 10px;
}

.nearby-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  border-radius: 11px;
  border: 1px solid var(--c-border);
  background: #fafcff;
  transition: all 0.16s ease;
}

.nearby-card:hover {
  border-color: #b9cdf8;
  background: #f3f7ff;
  transform: translateY(-1px);
}

.nearby-card strong {
  font-size: 13px;
  line-height: 1.45;
}

.nearby-score {
  font-size: 11px;
  color: var(--c-muted);
}

@media (max-width: 1080px) {
  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero {
    flex-direction: column;
  }

  .hero-side {
    align-items: flex-start;
  }
}
</style>
