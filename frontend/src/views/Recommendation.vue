<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">志愿辅助</h1>
        <p class="page-sub">基于往年参考线与位次，按「冲 — 稳 — 保」三档生成院校建议，并对比综合实力</p>
      </div>
      <div class="segmented">
        <button
          v-for="item in subjects"
          :key="item"
          type="button"
          :class="{ 'is-active': subject === item }"
          @click="subject = item"
        >
          {{ item }}
        </button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card is-accent">
        <span class="stat-label">匹配院校</span>
        <strong class="stat-value">{{ recommendations.length }}</strong>
        <span class="stat-hint">{{ score }} 分 · {{ subject }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">冲刺</span>
        <strong class="stat-value">{{ buckets.rush.length }}</strong>
        <span class="stat-hint">线差 -20 ~ 0 分</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">稳妥</span>
        <strong class="stat-value">{{ buckets.stable.length }}</strong>
        <span class="stat-hint">线差 0 ~ 25 分</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">保底</span>
        <strong class="stat-value">{{ buckets.safe.length }}</strong>
        <span class="stat-hint">线差 25 分以上</span>
      </div>
    </div>

    <div class="two-col" style="margin-top: 16px">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">志愿参数</span>
        </div>
        <div class="panel-body">
          <div class="field">
            <label for="score">高考分数</label>
            <div class="score-row">
              <input id="score" v-model.number="score" type="number" min="400" max="720" />
              <span class="muted">/ 750</span>
            </div>
            <input v-model.number="score" class="range" type="range" min="450" max="700" step="1" />
            <div class="range-scale mono"><span>450</span><span>575</span><span>700</span></div>
          </div>

          <div class="field">
            <label>意向城市</label>
            <select v-model="cityWish" class="select">
              <option value="">不限城市</option>
              <option v-for="item in data.cityOptions" :key="item" :value="item">{{ item }}</option>
            </select>
          </div>

          <div class="field">
            <label>院校层次</label>
            <div class="chips">
              <button
                type="button"
                class="chip"
                :class="{ 'is-active': !levelWish }"
                @click="levelWish = ''"
              >
                不限
              </button>
              <button
                v-for="item in data.levelOptions"
                :key="item.value"
                type="button"
                class="chip"
                :class="{ 'is-active': levelWish === item.value }"
                @click="levelWish = item.value"
              >
                {{ item.label }}
              </button>
            </div>
          </div>

          <div class="field">
            <label>偏好排序</label>
            <div class="segmented" style="width: 100%">
              <button type="button" :class="{ 'is-active': sortBy === 'diff' }" @click="sortBy = 'diff'">
                录取把握
              </button>
              <button type="button" :class="{ 'is-active': sortBy === 'level' }" @click="sortBy = 'level'">
                院校层次
              </button>
            </div>
          </div>

          <p class="note">
            说明：参考线取 2024 年物理类数据；历史类按演示换算系数处理，仅用于功能演示，实际填报请以省考试院数据为准。
          </p>
        </div>
      </section>

      <div class="result-col">
        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">推荐结果</span>
            <div class="segmented">
              <button
                v-for="tab in tierTabs"
                :key="tab.key"
                type="button"
                :class="{ 'is-active': activeTier === tab.key }"
                @click="activeTier = tab.key"
              >
                {{ tab.label }} {{ buckets[tab.key].length }}
              </button>
            </div>
          </div>
          <div class="panel-body">
            <div class="list">
              <router-link
                v-for="item in tierList"
                :key="item.id"
                :to="`/university/${item.id}`"
                class="list-row rec-row"
                :class="{ 'is-active': selectedId === item.id }"
                @click="selectedId = item.id"
              >
                <span class="row-main">
                  <span class="row-title">{{ item.name }}</span>
                  <span class="row-sub">
                    {{ item.city }} · {{ item.level }} · 参考线 {{ item.line }} 分
                  </span>
                </span>
                <span class="rec-right">
                  <span class="tag" :class="tierClass(item.tier)">{{ item.tier }}</span>
                  <span class="mono diff" :class="{ 'is-plus': item.diff >= 0 }">
                    {{ item.diff >= 0 ? '+' : '' }}{{ item.diff }} 分
                  </span>
                </span>
              </router-link>
              <p v-if="!tierList.length" class="note">该档位暂无符合条件的院校，可调整分数或筛选条件</p>
            </div>
          </div>
        </section>

        <div class="chart-grid">
          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">线差对比</span>
              <span class="muted" style="font-size: 11.5px">分差越大录取把握越高</span>
            </div>
            <div class="panel-body">
              <BarChart
                :categories="chartCategories"
                :series="[{ name: '线差', data: chartDiffs }]"
                horizontal
                unit=" 分"
                :height="300"
                :max-bar-width="16"
              />
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">综合实力对比</span>
              <span class="muted" style="font-size: 11.5px">{{ selected?.name || '未选择' }}</span>
            </div>
            <div class="panel-body">
              <RadarChart
                :indicators="radarIndicators"
                :values="radarValues"
                :height="300"
                :show-legend="true"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useDataStore } from '@/store'
import BarChart from '@/components/chart/BarChart.vue'
import RadarChart from '@/components/chart/RadarChart.vue'

const data = useDataStore()

const subjects = ['物理类', '历史类']
const subject = ref('物理类')
const score = ref(600)
const cityWish = ref('')
const levelWish = ref('')
const sortBy = ref('diff')
const activeTier = ref('stable')
const selectedId = ref('')

const tierTabs = [
  { key: 'rush', label: '冲' },
  { key: 'stable', label: '稳' },
  { key: 'safe', label: '保' },
]

function lineOf(uni) {
  // 历史类参考线 = 物理类 - 18（演示换算）
  return subject.value === '历史类' ? uni.score2024 - 18 : uni.score2024
}

const recommendations = computed(() => {
  return data.universities
    .filter((u) => (cityWish.value ? u.city === cityWish.value : true))
    .filter((u) => (levelWish.value ? u.level.includes(levelWish.value) : true))
    .map((u) => {
      const line = lineOf(u)
      const diff = score.value - line
      let tier = ''
      if (diff >= 25) tier = '保'
      else if (diff >= 0) tier = '稳'
      else if (diff >= -20) tier = '冲'
      return { ...u, line, diff, tier }
    })
    .filter((u) => u.tier)
    .sort((a, b) =>
      sortBy.value === 'diff' ? b.diff - a.diff : b.aPlus - a.aPlus || b.diff - a.diff,
    )
})

const buckets = computed(() => ({
  rush: recommendations.value.filter((u) => u.tier === '冲'),
  stable: recommendations.value.filter((u) => u.tier === '稳'),
  safe: recommendations.value.filter((u) => u.tier === '保'),
}))

const tierList = computed(() => buckets.value[activeTier.value] || [])

const selected = computed(
  () =>
    recommendations.value.find((u) => u.id === selectedId.value) ||
    tierList.value[0] ||
    recommendations.value[0] ||
    null,
)

const chartCategories = computed(() => recommendations.value.slice(0, 10).map((u) => u.name))
const chartDiffs = computed(() => recommendations.value.slice(0, 10).map((u) => u.diff))

const radarIndicators = [
  { name: '学科实力', max: 100 },
  { name: '师资规模', max: 100 },
  { name: '科研产出', max: 100 },
  { name: '生源质量', max: 100 },
  { name: '就业质量', max: 100 },
]

const radarValues = computed(() => {
  const list = data.universities
  const avg = radarIndicators.map((indicator) =>
    Math.round(
      list.reduce((sum, u) => sum + (u.radar?.[indicator.name] || 0), 0) / (list.length || 1),
    ),
  )

  const values = [{ name: '省域平均', data: avg, color: '#94a3b8' }]
  if (selected.value?.radar) {
    values.unshift({
      name: selected.value.name,
      data: radarIndicators.map((indicator) => selected.value.radar[indicator.name] || 0),
      color: '#1d4ed8',
    })
  }
  return values
})

function tierClass(tier) {
  if (tier === '冲') return 'tag is-211'
  if (tier === '稳') return 'tag is-province'
  return 'tag is-985'
}

watch(recommendations, (list) => {
  if (!list.some((u) => u.id === selectedId.value)) {
    selectedId.value = list[0]?.id || ''
  }
})

onMounted(() => data.loadAll())
</script>

<style scoped>
.result-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.field {
  margin-bottom: 18px;
}

.field:last-of-type {
  margin-bottom: 10px;
}

.field label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--c-text-2);
  margin-bottom: 7px;
}

.score-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 8px;
}

.score-row input {
  width: 100%;
  border: 1px solid var(--c-border);
  border-radius: 9px;
  padding: 8px 11px;
  font-size: 18px;
  font-weight: 700;
  font-family: inherit;
  color: var(--c-primary);
  outline: none;
  font-variant-numeric: tabular-nums;
}

.score-row input:focus {
  border-color: #9db9f7;
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.1);
}

.range {
  width: 100%;
  accent-color: var(--c-primary);
}

.range-scale {
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--c-muted);
  margin-top: 2px;
}

.select {
  width: 100%;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--c-border);
  background: #fff;
  font-family: inherit;
  font-size: 12.5px;
  color: var(--c-text);
  outline: none;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid var(--c-border);
  background: #fff;
  color: var(--c-text-2);
  font-size: 12px;
}

.chip.is-active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #fff;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.rec-row {
  cursor: pointer;
}

.rec-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}

.diff {
  font-size: 12px;
  color: var(--c-warn);
  min-width: 52px;
  text-align: right;
}

.diff.is-plus {
  color: var(--c-accent);
}

@media (max-width: 1100px) {
  .chart-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
