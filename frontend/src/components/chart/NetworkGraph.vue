<template>
  <div ref="el" class="chart" :style="{ height: `${height}px` }"></div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useEChart } from '@/utils/useEChart'

const emit = defineEmits(['node-click'])

const props = defineProps({
  // [{ id, name, category, value, symbolSize }]
  nodes: { type: Array, default: () => [] },
  // [{ source, target, value, label }]
  links: { type: Array, default: () => [] },
  // [{ name, color }]
  categories: { type: Array, default: () => [] },
  height: { type: Number, default: 460 },
  repulsion: { type: Number, default: 320 },
  edgeLength: { type: Number, default: 110 },
  layout: { type: String, default: 'force' },
  showLegend: { type: Boolean, default: true },
})

const PALETTE = ['#1d4ed8', '#0d9488', '#f59e0b', '#7c3aed', '#0891b2', '#dc2626']

function buildOption() {
  const categoryNames = props.categories.map((c) => c.name)
  const categoryColor = (index) =>
    props.categories[index]?.color || PALETTE[index % PALETTE.length]

  const nodes = props.nodes.map((node, index) => {
    const categoryIndex = categoryNames.indexOf(node.category) >= 0
      ? categoryNames.indexOf(node.category)
      : 0
    return {
      id: String(node.id),
      name: node.name,
      category: categoryIndex,
      value: node.value ?? 1,
      symbolSize: node.symbolSize ?? 26,
      itemStyle: {
        color: categoryColor(categoryIndex),
        borderColor: '#fff',
        borderWidth: 1.5,
        shadowBlur: 8,
        shadowColor: 'rgba(15,23,42,.14)',
      },
      label: { fontSize: node.symbolSize > 30 ? 12 : 10.5 },
      order: index,
    }
  })

  return {
    color: PALETTE,
    tooltip: {
      backgroundColor: 'rgba(15,23,42,.92)',
      borderWidth: 0,
      textStyle: { color: '#fff', fontSize: 12 },
      formatter: (params) => {
        if (params.dataType === 'edge') {
          return `${params.data.sourceName || ''} — ${params.data.targetName || ''}<br/>权重 ${params.data.value ?? ''}`
        }
        return `${params.name}<br/>类别：${categoryNames[params.data.category] || '—'}`
      },
    },
    legend: props.showLegend && categoryNames.length
      ? [
          {
            data: categoryNames,
            bottom: 0,
            icon: 'circle',
            itemWidth: 8,
            itemHeight: 8,
            itemGap: 14,
            textStyle: { color: '#64748b', fontSize: 11 },
          },
        ]
      : [{ show: false }],
    series: [
      {
        type: 'graph',
        layout: props.layout,
        roam: true,
        draggable: true,
        data: nodes,
        links: props.links.map((link) => ({
          ...link,
          source: String(link.source),
          target: String(link.target),
          lineStyle: { width: Math.min(4, 0.6 + (link.value || 1) / 40) },
        })),
        categories: categoryNames.map((name, index) => ({
          name,
          itemStyle: { color: categoryColor(index) },
        })),
        force: {
          repulsion: props.repulsion,
          edgeLength: [60, props.edgeLength * 1.6],
          gravity: 0.08,
          friction: 0.16,
        },
        circular: { rotateLabel: true },
        label: {
          show: true,
          position: 'right',
          color: '#334155',
          fontSize: 11,
        },
        labelLayout: { hideOverlap: true },
        lineStyle: {
          color: 'source',
          curveness: 0.12,
          opacity: 0.38,
        },
        emphasis: {
          focus: 'adjacency',
          lineStyle: { width: 2.6, opacity: 0.85 },
          label: { fontWeight: 'bold' },
        },
        edgeSymbol: ['none', 'none'],
      },
    ],
  }
}

const { el, getChart } = useEChart(buildOption, [
  () => props.nodes,
  () => props.links,
  () => props.categories,
  () => props.height,
])

onMounted(() => {
  getChart()?.on('click', (params) => {
    if (params?.dataType === 'node') emit('node-click', params.data)
  })
})
</script>

<style scoped>
.chart {
  width: 100%;
}
</style>
