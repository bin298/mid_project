import * as echarts from 'echarts'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * ECharts 组合式封装：负责初始化、响应式更新与容器自适应
 *
 * @param {Function} buildOption 返回 option 的函数
 * @param {Array} deps watch 依赖源
 */
export function useEChart(buildOption, deps = []) {
  const el = ref(null)
  let chart = null
  let observer = null

  function render() {
    if (!chart) return
    chart.setOption(buildOption() || {}, true)
  }

  onMounted(() => {
    if (!el.value) return
    chart = echarts.init(el.value, null, { renderer: 'canvas' })
    render()
    observer = new ResizeObserver(() => chart && chart.resize())
    observer.observe(el.value)
  })

  watch(deps, render, { deep: true })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
    chart?.dispose()
    chart = null
  })

  return { el, getChart: () => chart }
}
