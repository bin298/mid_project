<template>
  <div ref="el" class="chart" :style="{ height: `${height}px` }"></div>
</template>

<script setup>
import { useEChart } from '@/utils/useEChart'

const props = defineProps({
  // [{ name, max }]
  indicators: { type: Array, default: () => [] },
  // [{ name, data: number[], color }]
  values: { type: Array, default: () => [] },
  height: { type: Number, default: 280 },
  showLegend: { type: Boolean, default: true },
})

const PALETTE = ['#1d4ed8', '#0d9488', '#f59e0b', '#7c3aed', '#0891b2']

function hexToRgba(hex, alpha) {
  const value = hex.replace('#', '')
  const bigint = parseInt(value, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function buildOption() {
  return {
    color: PALETTE,
    tooltip: {
      backgroundColor: 'rgba(15,23,42,.92)',
      borderWidth: 0,
      textStyle: { color: '#fff', fontSize: 12 },
    },
    legend: props.showLegend
      ? {
          bottom: 0,
          icon: 'circle',
          itemWidth: 8,
          itemHeight: 8,
          itemGap: 14,
          textStyle: { color: '#64748b', fontSize: 11 },
        }
      : { show: false },
    radar: {
      indicator: props.indicators,
      radius: '62%',
      center: ['50%', props.showLegend ? '47%' : '52%'],
      splitNumber: 4,
      axisName: { color: '#64748b', fontSize: 11 },
      axisLine: { lineStyle: { color: '#e6ecf6' } },
      splitLine: { lineStyle: { color: '#e6ecf6' } },
      splitArea: {
        areaStyle: { color: ['rgba(248,250,255,.9)', 'rgba(255,255,255,0)'] },
      },
    },
    series: [
      {
        type: 'radar',
        symbolSize: 4,
        emphasis: { lineStyle: { width: 3 } },
        data: props.values.map((item, index) => {
          const color = item.color || PALETTE[index % PALETTE.length]
          return {
            name: item.name,
            value: item.data,
            lineStyle: { width: 2, color },
            itemStyle: { color },
            areaStyle: { color: hexToRgba(color, 0.14) },
          }
        }),
      },
    ],
  }
}

const { el } = useEChart(buildOption, [() => props.indicators, () => props.values])
</script>

<style scoped>
.chart {
  width: 100%;
}
</style>
