<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">知识图谱</h1>
        <p class="page-sub">构建「高校 — 学科 — 城市 — 产业」四类实体的知识网络，支持实体检索与关系追踪</p>
      </div>
      <div class="head-tools">
        <SearchBar
          v-model="keyword"
          :suggestions="entitySuggestions"
          placeholder="检索实体（高校 / 学科 / 产业）"
          :max-suggestions="8"
          style="width: 300px"
          @select="onSearchSelect"
        />
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card is-accent">
        <span class="stat-label">实体总数</span>
        <strong class="stat-value">{{ nodes.length }}</strong>
        <span class="stat-hint">{{ activeTypes.length }} 类实体参与建模</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">关系数量</span>
        <strong class="stat-value">{{ links.length }}</strong>
        <span class="stat-hint">承建 / 坐落 / 产业关联</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">覆盖城市</span>
        <strong class="stat-value">{{ cityNodes.length }}</strong>
        <span class="stat-hint">湖北省内已收录高校的城市</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">产业节点</span>
        <strong class="stat-value">{{ industryNodes.length }}</strong>
        <span class="stat-hint">城市主导产业（演示数据）</span>
      </div>
    </div>

    <div class="three-col" style="margin-top: 16px">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">实体与类型</span>
        </div>
        <div class="panel-body">
          <div class="type-filter">
            <button
              v-for="type in typeOptions"
              :key="type.name"
              type="button"
              class="type-chip"
              :class="{ 'is-active': activeTypes.includes(type.name) }"
              :style="activeTypes.includes(type.name) ? { borderColor: type.color, color: type.color, background: `${type.color}14` } : {}"
              @click="toggleType(type.name)"
            >
              <i class="type-dot" :style="{ background: type.color }"></i>
              {{ type.name }}
            </button>
          </div>

          <div class="entity-list">
            <button
              v-for="node in visibleEntities"
              :key="node.id"
              type="button"
              class="list-row"
              :class="{ 'is-active': selectedNode?.id === node.id }"
              @click="selectNode(node)"
            >
              <span class="row-main">
                <span class="row-title">{{ node.name }}</span>
                <span class="row-sub">{{ node.category }}</span>
              </span>
              <span class="entity-degree mono">{{ degreeOf(node.id) }}</span>
            </button>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">关系网络</span>
          <span class="muted" style="font-size: 11.5px">点击节点查看关联实体</span>
        </div>
        <div class="panel-body">
          <NetworkGraph
            :nodes="graphNodes"
            :links="graphLinks"
            :categories="typeOptions"
            :height="540"
            :repulsion="360"
            @node-click="onNodeClick"
          />
        </div>
      </section>

      <aside class="panel">
        <div class="panel-head">
          <span class="panel-title">实体档案</span>
        </div>
        <div v-if="selectedNode" class="panel-body">
          <div class="entity-head">
            <span class="tag" :style="{ background: `${colorOf(selectedNode.category)}18`, color: colorOf(selectedNode.category) }">
              {{ selectedNode.category }}
            </span>
            <h3>{{ selectedNode.name }}</h3>
          </div>

          <dl class="entity-meta">
            <div>
              <dt>关联实体</dt>
              <dd class="mono">{{ neighbors.length }}</dd>
            </div>
            <div>
              <dt>关系强度</dt>
              <dd class="mono">{{ degreeOf(selectedNode.id) }}</dd>
            </div>
          </dl>

          <div class="archive-divider"></div>

          <div class="archive-title">关联关系</div>
          <div class="list">
            <div v-for="item in neighbors" :key="item.id" class="list-row neighbor-row">
              <span class="row-main">
                <span class="row-title">{{ item.name }}</span>
                <span class="row-sub">{{ item.relation }}</span>
              </span>
              <span class="tag is-ghost">{{ item.category }}</span>
            </div>
            <p v-if="!neighbors.length" class="note">该实体暂无关联</p>
          </div>

          <router-link
            v-if="selectedNode.category === '高校'"
            :to="`/university/${selectedNode.meta.refId}`"
            class="btn is-primary is-sm detail-btn"
          >
            查看高校详情
          </router-link>
        </div>
        <div v-else class="panel-body">
          <p class="note">点击图谱节点或左侧列表查看实体档案</p>
        </div>
      </aside>
    </div>

    <p class="note" style="margin-top: 14px">
      注：产业节点依据城市主导产业整理，仅用于演示实体关系模型；高校与学科数据来自第四轮学科评估 A+ 集合。
    </p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/store'
import SearchBar from '@/components/common/SearchBar.vue'
import NetworkGraph from '@/components/chart/NetworkGraph.vue'

const data = useDataStore()

const keyword = ref('')
const selectedNode = ref(null)
const activeTypes = ref(['高校', '学科', '城市', '产业'])

const typeOptions = [
  { name: '高校', color: '#1d4ed8' },
  { name: '学科', color: '#7c3aed' },
  { name: '城市', color: '#0d9488' },
  { name: '产业', color: '#f59e0b' },
]

const INDUSTRY = {
  武汉市: ['光电子信息', '汽车制造', '生物医药'],
  荆州市: ['石油装备', '农产品加工'],
  宜昌市: ['清洁能源', '精细化工'],
}

function colorOf(type) {
  return typeOptions.find((t) => t.name === type)?.color || '#64748b'
}

const universityNodes = computed(() =>
  data.universities.map((u) => ({
    id: `u-${u.id}`,
    name: u.name,
    category: '高校',
    symbolSize: 22 + Math.min(10, u.aPlus * 3),
    value: u.aPlus,
    meta: { type: '高校', refId: u.id, city: u.city, level: u.level, aPlus: u.aPlus },
  })),
)

const disciplineNodes = computed(() =>
  data.disciplines.map((d) => ({
    id: `d-${d.id}`,
    name: d.discipline,
    category: '学科',
    symbolSize: 20,
    value: 1,
    meta: { type: '学科', refId: d.id, universityId: d.universityId, grade: d.grade, code: d.code },
  })),
)

const cityNodes = computed(() => {
  const names = [...new Set(data.universities.map((u) => u.city))]
  return names.map((name) => ({
    id: `c-${name}`,
    name,
    category: '城市',
    symbolSize: 32,
    value: 1,
    meta: { type: '城市', refId: name },
  }))
})

const industryNodes = computed(() =>
  Object.entries(INDUSTRY).flatMap(([city, industries]) =>
    industries.map((name) => ({
      id: `i-${city}-${name}`,
      name,
      category: '产业',
      symbolSize: 22,
      value: 1,
      meta: { type: '产业', refId: name, city },
    })),
  ),
)

const nodes = computed(() => [
  ...universityNodes.value,
  ...disciplineNodes.value,
  ...cityNodes.value,
  ...industryNodes.value,
])

const links = computed(() => {
  const result = []

  data.disciplines.forEach((d) => {
    result.push({ source: `d-${d.id}`, target: `u-${d.universityId}`, value: 2, relation: '承建' })
  })

  data.universities.forEach((u) => {
    result.push({ source: `u-${u.id}`, target: `c-${u.city}`, value: 1, relation: '坐落于' })
  })

  Object.entries(INDUSTRY).forEach(([city, industries]) => {
    industries.forEach((name) => {
      result.push({ source: `c-${city}`, target: `i-${city}-${name}`, value: 1, relation: '主导产业' })
    })
  })

  return result
})

const graphNodes = computed(() => {
  const visible = nodes.value.filter((node) => activeTypes.value.includes(node.category))
  return visible.map((node) => ({
    ...node,
    symbolSize:
      selectedNode.value?.id === node.id
        ? node.symbolSize * 1.35
        : keyword.value && node.name.includes(keyword.value.trim())
          ? node.symbolSize * 1.25
          : node.symbolSize,
  }))
})

const graphLinks = computed(() => {
  const ids = new Set(graphNodes.value.map((n) => n.id))
  return links.value.filter((l) => ids.has(l.source) && ids.has(l.target))
})

const visibleEntities = computed(() =>
  nodes.value.filter((node) => activeTypes.value.includes(node.category)),
)

const entitySuggestions = computed(() =>
  nodes.value.map((node) => ({ id: node.id, label: node.name, sub: node.category })),
)

const neighbors = computed(() => {
  if (!selectedNode.value) return []
  const id = selectedNode.value.id
  const result = []

  links.value.forEach((link) => {
    if (link.source === id) {
      const target = nodes.value.find((n) => n.id === link.target)
      if (target) result.push({ ...target, relation: link.relation })
    } else if (link.target === id) {
      const source = nodes.value.find((n) => n.id === link.source)
      if (source) result.push({ ...source, relation: link.relation === '承建' ? '承建方' : link.relation })
    }
  })

  return result.slice(0, 12)
})

function degreeOf(id) {
  return links.value.filter((l) => l.source === id || l.target === id).length
}

function toggleType(type) {
  if (activeTypes.value.includes(type)) {
    if (activeTypes.value.length === 1) return
    activeTypes.value = activeTypes.value.filter((t) => t !== type)
  } else {
    activeTypes.value = [...activeTypes.value, type]
  }
}

function selectNode(node) {
  selectedNode.value = nodes.value.find((n) => n.id === node.id) || node
}

function onNodeClick(node) {
  selectNode(node)
}

function onSearchSelect(item) {
  if (!item?.id) return
  const node = nodes.value.find((n) => n.id === item.id)
  if (node) selectNode(node)
}

onMounted(async () => {
  await data.loadAll()
  selectedNode.value = universityNodes.value[0] || null
})
</script>

<style scoped>
.head-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.type-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.type-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--c-border);
  background: #fff;
  font-size: 11.5px;
  color: var(--c-text-2);
  transition: all 0.14s ease;
}

.type-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.entity-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 470px;
  overflow-y: auto;
  padding-right: 2px;
}

.entity-degree {
  font-size: 11px;
  color: var(--c-muted);
  background: #eef2f9;
  border-radius: 999px;
  padding: 1px 7px;
}

.entity-head {
  margin-bottom: 12px;
}

.entity-head h3 {
  font-size: 16px;
  font-weight: 700;
  margin-top: 8px;
  line-height: 1.4;
}

.entity-meta {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin: 0;
}

.entity-meta dt {
  font-size: 11px;
  color: var(--c-muted);
}

.entity-meta dd {
  margin: 2px 0 0;
  font-size: 15px;
  font-weight: 700;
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

.neighbor-row {
  cursor: default;
}

.detail-btn {
  margin-top: 14px;
  width: 100%;
}

.list-row {
  width: 100%;
  text-align: left;
  font-family: inherit;
}
</style>
