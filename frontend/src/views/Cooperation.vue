<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">合作网络</h1>
        <p class="page-sub">以论文合作刻画高校的国际学术联系，展示「高校 — 国家 — 机构」的关系强度</p>
      </div>
      <div class="head-tools">
        <select v-model="selectedCountry" class="select">
          <option value="">全部国家/地区</option>
          <option v-for="item in countryRank" :key="item.country" :value="item.country">
            {{ item.country }}
          </option>
        </select>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card is-accent">
        <span class="stat-label">合作论文</span>
        <strong class="stat-value">{{ formatNumber(totalPapers) }}</strong>
        <span class="stat-hint">2022 — 2024 年累计（演示）</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">合作国家 / 地区</span>
        <strong class="stat-value">{{ countryRank.length }}</strong>
        <span class="stat-hint">涉及 {{ institutionCount }} 个海外机构</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">参与高校</span>
        <strong class="stat-value">{{ activeUniversities.length }}</strong>
        <span class="stat-hint">湖北省内高校</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">校均合作论文</span>
        <strong class="stat-value">{{ avgPapers }}</strong>
        <span class="stat-hint">篇 / 校</span>
      </div>
    </div>

    <div class="coop-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">高校 — 国家 — 机构 网络</span>
          <span class="muted" style="font-size: 11.5px">连线粗细表示合作论文数</span>
        </div>
        <div class="panel-body">
          <NetworkGraph
            :nodes="graphNodes"
            :links="graphLinks"
            :categories="graphCategories"
            :height="520"
            :repulsion="420"
          />
        </div>
      </section>

      <div class="side-col">
        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">合作趋势</span>
            <span class="muted" style="font-size: 11.5px">论文数 / 国家数</span>
          </div>
          <div class="panel-body">
            <TimelineChart
              :categories="trendCategories"
              :series="trendSeries"
              :height="228"
            />
          </div>
        </section>

        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">国家/地区排行</span>
            <span class="muted" style="font-size: 11.5px">按论文数</span>
          </div>
          <div class="panel-body">
            <div class="list">
              <button
                v-for="(item, index) in countryRank"
                :key="item.country"
                type="button"
                class="list-row"
                :class="{ 'is-active': selectedCountry === item.country }"
                @click="selectedCountry = selectedCountry === item.country ? '' : item.country"
              >
                <span class="rank mono">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="row-main">
                  <span class="row-title">{{ item.country }}</span>
                  <span class="row-sub">{{ item.institutions }} 个机构</span>
                </span>
                <span class="mono papers">{{ item.papers }} 篇</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>

    <section class="panel" style="margin-top: 16px">
      <div class="panel-head">
        <span class="panel-title">高校合作强度</span>
        <span class="muted" style="font-size: 11.5px">{{ selectedCountry || '全部国家' }}</span>
      </div>
      <div class="panel-body">
        <BarChart
          :categories="barCategories"
          :series="[{ name: '合作论文数', data: barValues }]"
          horizontal
          :show-label="true"
          unit=" 篇"
          :height="330"
          :max-bar-width="14"
        />
      </div>
    </section>

    <p class="note" style="margin-top: 14px">
      注：中国知网、万方等数据库禁止批量抓取，平台论文合作数据来自 OpenAlex 公开学术图谱与学校公开年报整理，当前为演示值。
    </p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/store'
import { formatNumber } from '@/utils/format'
import NetworkGraph from '@/components/chart/NetworkGraph.vue'
import TimelineChart from '@/components/chart/TimelineChart.vue'
import BarChart from '@/components/chart/BarChart.vue'

const data = useDataStore()

const selectedCountry = ref('')

const graphCategories = [
  { name: '高校', color: '#1d4ed8' },
  { name: '国家', color: '#f59e0b' },
  { name: '机构', color: '#0d9488' },
]

const rows = computed(() =>
  selectedCountry.value
    ? data.cooperation.filter((row) => row.country === selectedCountry.value)
    : data.cooperation,
)

const countryRank = computed(() => {
  const map = new Map()
  data.cooperation.forEach((row) => {
    if (!map.has(row.country)) {
      map.set(row.country, { country: row.country, papers: 0, institutions: new Set() })
    }
    const item = map.get(row.country)
    item.papers += row.papers
    item.institutions.add(row.partner)
  })
  return [...map.values()]
    .map((item) => ({ ...item, institutions: item.institutions.size }))
    .sort((a, b) => b.papers - a.papers)
})

const totalPapers = computed(() => data.cooperation.reduce((sum, row) => sum + row.papers, 0))

const institutionCount = computed(() => new Set(data.cooperation.map((row) => row.partner)).size)

const activeUniversities = computed(() => new Set(data.cooperation.map((row) => row.universityId)))

const avgPapers = computed(() =>
  activeUniversities.value.size ? Math.round(totalPapers.value / activeUniversities.value.size) : 0,
)

const graphNodes = computed(() => {
  const uniIds = [...new Set(rows.value.map((row) => row.universityId))]
  const universities = data.universities.filter((u) => uniIds.includes(u.id))
  const countries = [...new Set(rows.value.map((row) => row.country))]
  const partners = [...new Set(rows.value.map((row) => row.partner))]

  return [
    ...universities.map((u) => ({
      id: `u-${u.id}`,
      name: u.name,
      category: '高校',
      symbolSize: 20 + Math.min(12, u.aPlus * 3),
      value: u.aPlus,
    })),
    ...countries.map((country) => ({
      id: `n-${country}`,
      name: country,
      category: '国家',
      symbolSize: 24,
      value: 1,
    })),
    ...partners.map((partner) => ({
      id: `p-${partner}`,
      name: partner,
      category: '机构',
      symbolSize: 16,
      value: 1,
    })),
  ]
})

const graphLinks = computed(() => {
  const uniCountry = new Map()
  const countryPartner = new Map()

  rows.value.forEach((row) => {
    const uniKey = `u-${row.universityId}|n-${row.country}`
    uniCountry.set(uniKey, {
      source: `u-${row.universityId}`,
      target: `n-${row.country}`,
      value: (uniCountry.get(uniKey)?.value || 0) + row.papers,
    })

    const partnerKey = `n-${row.country}|p-${row.partner}`
    countryPartner.set(partnerKey, {
      source: `n-${row.country}`,
      target: `p-${row.partner}`,
      value: (countryPartner.get(partnerKey)?.value || 0) + row.papers,
    })
  })

  return [...uniCountry.values(), ...countryPartner.values()]
})

const trendCategories = computed(() => data.cooperationTrend.map((item) => `${item.year}`))
const trendSeries = computed(() => [
  { name: '合作论文数', data: data.cooperationTrend.map((item) => item.papers) },
  { name: '合作国家数', data: data.cooperationTrend.map((item) => item.countries), area: false },
])

const uniRank = computed(() => {
  const map = new Map()
  rows.value.forEach((row) => {
    map.set(row.university, (map.get(row.university) || 0) + row.papers)
  })
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
})

const barCategories = computed(() => uniRank.value.map(([name]) => name))
const barValues = computed(() => uniRank.value.map(([, value]) => value))

onMounted(() => data.loadAll())
</script>

<style scoped>
.head-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.select {
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--c-border);
  background: #fff;
  font-family: inherit;
  font-size: 12.5px;
  color: var(--c-text);
  outline: none;
  min-width: 168px;
}

.coop-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.side-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.rank {
  font-size: 11px;
  color: var(--c-muted);
  min-width: 18px;
}

.papers {
  font-size: 11.5px;
  color: var(--c-primary);
  font-weight: 600;
}

.list-row {
  width: 100%;
  text-align: left;
  font-family: inherit;
}

@media (max-width: 1080px) {
  .coop-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
