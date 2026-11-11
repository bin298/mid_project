<template>
  <div ref="el" class="chart" :style="{ height: `${height}px` }"></div>
</template>

<script setup>
import * as echarts from 'echarts'
import { useEChart } from '@/utils/useEChart'

const props = defineProps({
  categories: { type: Array, default: () => [] },
  // [{ name, data: number[], color, area }]
  series: { type: Array, default: () => [] },
  height: { type: Number, default: 280 },
  unit: { type: String, default: '' },
  smooth: { type: Boolean, default: true },
})

const PALETTE = ['#1d4ed8', '#0d9488', '#f59e0b', '#7c3aed']

function gradient(color) {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: `${color}33` },
    { offset: 1, color: `${color}00` },
  ])
}

function buildOption() {
  const multi = props.series.length > 1

  return {
    color: PALETTE,
    grid: { left: 8, right: 16, top: multi ? 34 : 18, bottom: 6, containLabel: true },
    tooltip: {
      trigger: 'axis',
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
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: props.categories,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#8894a8', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#eef2f8' } },
      axisLabel: { color: '#8894a8', fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: props.series.map((item, index) => {
      const color = item.color || PALETTE[index % PALETTE.length]
      return {
        name: item.name,
        type: 'line',
        smooth: props.smooth,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: props.categories.length <= 12,
        data: item.data,
        lineStyle: { width: 2.4, color },
        itemStyle: { color, borderColor: '#fff', borderWidth: 1.5 },
        areaStyle: item.area === false ? undefined : { color: gradient(color) },
        emphasis: { focus: 'series' },
      }
    }),
  }
}

const { el } = useEChart(buildOption, [
  () => props.categories,
  () => props.series,
])
</script>

<style scoped>
.chart {
  width: 100%;
}
</style>
