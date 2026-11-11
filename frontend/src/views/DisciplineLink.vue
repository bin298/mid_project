<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">学科联通</h1>
        <p class="page-sub">以学科为纽带，串联「学科 — 高校 — 城市」三层关联，识别优势学科的空间集聚</p>
      </div>
      <div class="segmented">
        <button
          type="button"
          :class="{ 'is-active': !category }"
          @click="category = ''"
        >
          全部门类
        </button>
        <button
          v-for="item in categories"
          :key="item"
          type="button"
          :class="{ 'is-active': category === item }"
          @click="category = item"
        >
          {{ item }}
        </button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card is-accent">
        <span class="stat-label">收录学科</span>
        <strong class="stat-value">{{ shownDisciplines.length }}</strong>
        <span class="stat-hint">A+ 学科覆盖 {{ aPlusCount }} 个</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">关联高校</span>
        <strong class="stat-value">{{ linkedUniversities.length }}</strong>
        <span class="stat-hint">分布在 {{ linkedCities }} 个城市</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">学科门类</span>
        <strong class="stat-value">{{ categories.length }}</strong>
        <span class="stat-hint">{{ categories.join(' / ') }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">校均优势学科</span>
        <strong class="stat-value">{{ avgDisciplines }}</strong>
        <span class="stat-hint">每个高校平均 A+ 学科数</span>
      </div>
    </div>

    <div class="three-col" style="margin-top: 16px">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">学科列表</span>
          <span class="muted" style="font-size: 11.5px">{{ shownDisciplines.length }} 项</span>
        </div>
        <div class="panel-body">
          <div class="list">
            <button
              v-for="item in shownDisciplines"
              :key="item.id"
              type="button"
              class="list-row"
              :class="{ 'is-active': selectedId === item.id }"
              @click="selectedId = item.id"
            >
              <span class="row-main">
                <span class="row-title">{{ item.discipline }}</span>
                <span class="row-sub">{{ item.university }} · {{ item.category }}</span>
              </span>
              <span class="grade-badge" :style="{ color: gradeColor(item.grade) }">{{ item.grade }}</span>
            </button>
          </div>
          <p v-if="!shownDisciplines.length" class="note">该门类暂无收录数据</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">学科联通图谱</span>
          <span class="muted" style="font-size: 11.5px">节点可拖拽 · 滚轮缩放</span>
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

      <aside class="panel">
        <div class="panel-head">
          <span class="panel-title">学科档案</span>
        </div>
        <div v-if="selectedDiscipline" class="panel-body">
          <div class="archive-head">
            <h3>{{ selectedDiscipline.discipline }}</h3>
            <span class="grade-badge" :style="{ color: gradeColor(selectedDiscipline.grade) }">
              {{ selectedDiscipline.grade }}
            </span>
          </div>
          <dl class="archive-meta">
            <div>
              <dt>学科代码</dt>
              <dd class="mono">{{ selectedDiscipline.code }}</dd>
            </div>
            <div>
              <dt>所属门类</dt>
              <dd>{{ selectedDiscipline.category }}</dd>
            </div>
            <div>
              <dt>评估轮次</dt>
              <dd>{{ selectedDiscipline.round }}</dd>
            </div>
          </dl>

          <div class="archive-divider"></div>

          <div class="archive-title">承建高校</div>
          <router-link
            :to="`/university/${selectedDiscipline.universityId}`"
            class="list-row"
          >
            <span class="row-main">
              <span class="row-title">{{ selectedDiscipline.university }}</span>
              <span class="row-sub">{{ selectedDiscipline.city }} · 查看高校详情</span>
            </span>
            <span class="arrow">→</span>
          </router-link>

          <div class="archive-title" style="margin-top: 14px">同门类学科</div>
          <div class="list">
            <router-link
              v-for="item in sameCategory"
              :key="item.id"
              :to="`/university/${item.universityId}`"
              class="list-row"
            >
              <span class="row-main">
                <span class="row-title">{{ item.discipline }}</span>
                <span class="row-sub">{{ item.university }}</span>
              </span>
              <span class="grade-badge" :style="{ color: gradeColor(item.grade) }">{{ item.grade }}</span>
            </router-link>
          </div>
        </div>
        <div v-else class="panel-body">
          <p class="note">请在左侧选择一个学科</p>
        </div>
      </aside>
    </div>

    <p class="note" style="margin-top: 14px">
      注：学科评估结果以教育部学位与研究生教育发展中心公布为准，当前展示第四轮 A+ 学科集合。
    </p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useDataStore } from '@/store'
import { gradeColor } from '@/utils/format'
import NetworkGraph from '@/components/chart/NetworkGraph.vue'

const data = useDataStore()

const category = ref('')
const selectedId = ref(null)

const categories = computed(() => [...new Set(data.disciplines.map((d) => d.category))])

const shownDisciplines = computed(() =>
  category.value
    ? data.disciplines.filter((d) => d.category === category.value)
    : data.disciplines,
)

const aPlusCount = computed(() => data.disciplines.filter((d) => d.grade === 'A+').length)

const linkedUniversities = computed(() => {
  const ids = [...new Set(shownDisciplines.value.map((d) => d.universityId))]
  return data.universities.filter((u) => ids.includes(u.id))
})

const linkedCities = computed(() => new Set(linkedUniversities.value.map((u) => u.city)).size)

const avgDisciplines = computed(() => {
  if (!linkedUniversities.value.length) return '0'
  return (shownDisciplines.value.length / linkedUniversities.value.length).toFixed(1)
})

const selectedDiscipline = computed(
  () => data.disciplines.find((d) => d.id === selectedId.value) || shownDisciplines.value[0] || null,
)

const sameCategory = computed(() => {
  if (!selectedDiscipline.value) return []
  return data.disciplines
    .filter(
      (d) =>
        d.category === selectedDiscipline.value.category &&
        d.id !== selectedDiscipline.value.id,
    )
    .slice(0, 5)
})

const graphCategories = [
  { name: '学科', color: '#7c3aed' },
  { name: '高校', color: '#1d4ed8' },
  { name: '城市', color: '#0d9488' },
]

const graphNodes = computed(() => {
  const disciplines = shownDisciplines.value
  const uniIds = [...new Set(disciplines.map((d) => d.universityId))]
  const unis = data.universities.filter((u) => uniIds.includes(u.id))
  const cityNames = [...new Set(unis.map((u) => u.city))]

  return [
    ...disciplines.map((d) => ({
      id: `d-${d.id}`,
      name: d.discipline,
      category: '学科',
      symbolSize: selectedDiscipline.value?.id === d.id ? 34 : 24,
      value: 1,
    })),
    ...unis.map((u) => ({
      id: `u-${u.id}`,
      name: u.name,
      category: '高校',
      symbolSize: 24 + Math.min(18, u.aPlus * 5),
      value: u.aPlus,
    })),
    ...cityNames.map((name) => ({
      id: `c-${name}`,
      name,
      category: '城市',
      symbolSize: 34,
      value: 1,
    })),
  ]
})

const graphLinks = computed(() => {
  const disciplines = shownDisciplines.value
  const uniIds = [...new Set(disciplines.map((d) => d.universityId))]
  const unis = data.universities.filter((u) => uniIds.includes(u.id))

  return [
    ...disciplines.map((d) => ({
      source: `d-${d.id}`,
      target: `u-${d.universityId}`,
      value: 2,
    })),
    ...unis.map((u) => ({
      source: `u-${u.id}`,
      target: `c-${u.city}`,
      value: 1,
    })),
  ]
})

watch(shownDisciplines, (list) => {
  if (!list.some((d) => d.id === selectedId.value)) {
    selectedId.value = list[0]?.id ?? null
  }
})

onMounted(async () => {
  await data.loadAll()
  selectedId.value = data.disciplines[0]?.id ?? null
})
</script>

<style scoped>
.grade-badge {
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.archive-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.archive-head h3 {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.5;
}

.archive-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
}

.archive-meta dt {
  font-size: 11px;
  color: var(--c-muted);
}

.archive-meta dd {
  margin: 2px 0 0;
  font-size: 12.5px;
  font-weight: 600;
}

.archive-divider {
  height: 1px;
  background: var(--c-border);
  margin: 14px 0;
}

.archive-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--c-text-2);
  margin-bottom: 8px;
}

.arrow {
  color: var(--c-primary);
  font-size: 13px;
}

.list-row {
  width: 100%;
  text-align: left;
  font-family: inherit;
  border: 1px solid transparent;
}

a.list-row {
  border-color: transparent;
}
</style>
