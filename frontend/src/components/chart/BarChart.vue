<template>
  <div ref="el" class="chart" :style="{ height: `${height}px` }"></div>
</template>

<script setup>
import { useEChart } from '@/utils/useEChart'

const props = defineProps({
  categories: { type: Array, default: () => [] },
  // [{ name, data: number[], color }]
  series: { type: Array, default: () => [] },
  height: { type: Number, default: 280 },
  horizontal: { type: Boolean, default: false },
  showLabel: { type: Boolean, default: false },
  unit: { type: String, default: '' },
  maxBarWidth: { type: Number, default: 22 },
})

const PALETTE = ['#1d4ed8', '#0d9488', '#f59e0b', '#7c3aed', '#0891b2']

function buildOption() {
  const multi = props.series.length > 1
  const categoryAxis = {
    type: 'category',
    data: props.categories,
    axisLine: { lineStyle: { color: '#e2e8f0' } },
    axisTick: { show: false },
    axisLabel: { color: '#8894a8', fontSize: 11, interval: 0, hideOverlap: true },
  }
  const valueAxis = {
    type: 'value',
    splitLine: { lineStyle: { color: '#eef2f8' } },
    axisLabel: { color: '#8894a8', fontSize: 11 },
    axisLine: { show: false },
    axisTick: { show: false },
  }

  return {
    color: PALETTE,
    grid: {
      left: 8,
      right: 14,
      top: multi ? 34 : 16,
      bottom: 4,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(15,23,42,.92)',
      borderWidth: 0,
      padding: [8, 12],
      textStyle: { color: '#fff', fontSize: 12 },
      valueFormatter: (value) => `${value}${props.unit}`,
    },
    legend: multi
      ? {
          top: 0,
          right: 0,
          icon: 'roundRect',
          itemWidth: 9,
          itemHeight: 9,
          itemGap: 12,
          textStyle: { color: '#64748b', fontSize: 11 },
        }
      : { show: false },
    xAxis: props.horizontal ? { ...valueAxis, splitLine: { show: false } } : categoryAxis,
    yAxis: props.horizontal ? categoryAxis : valueAxis,
    series: props.series.map((item, index) => ({
      name: item.name,
      type: 'bar',
      data: item.data,
      barMaxWidth: props.maxBarWidth,
      itemStyle: {
        color: item.color || PALETTE[index % PALETTE.length],
        borderRadius: props.horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0],
      },
      label: props.showLabel
        ? {
            show: true,
            position: props.horizontal ? 'right' : 'top',
            fontSize: 10.5,
            color: '#475569',
            formatter: ({ value }) => `${value}${props.unit}`,
          }
        : { show: false },
    })),
  }
}

const { el } = useEChart(buildOption, [
  () => props.categories,
  () => props.series,
  () => props.horizontal,
])
</script>

<style scoped>
.chart {
  width: 100%;
}
</style>
