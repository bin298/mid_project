<template>
  <span class="isochrone-proxy" aria-hidden="true"></span>
</template>

<script setup>
import L from 'leaflet'
import { inject, onBeforeUnmount, watch } from 'vue'
import { toLeaflet } from '@/utils/geo'

const props = defineProps({
  // { lng, lat } 或 [lng, lat]
  center: { type: [Object, Array], default: null },
  times: { type: Array, default: () => [5, 10, 15] },
  // 平均车速 km/h，用于估算等时圈半径
  speed: { type: Number, default: 30 },
  convert: { type: Boolean, default: true },
})

const mapContext = inject('mapContext', null)

const COLORS = ['#f59e0b', '#0d9488', '#1d4ed8']

let layers = []

function clear() {
  layers.forEach((layer) => mapContext?.map?.removeLayer(layer))
  layers = []
}

function centerOf() {
  if (!props.center) return null
  const lng = Array.isArray(props.center) ? props.center[0] : props.center.lng
  const lat = Array.isArray(props.center) ? props.center[1] : props.center.lat
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null
  return { lng, lat }
}

function render() {
  if (!mapContext?.map) return
  clear()

  const center = centerOf()
  if (!center) return

  const latlng = toLeaflet(center.lng, center.lat, props.convert)
  const times = [...props.times].sort((a, b) => b - a)

  times.forEach((minutes, index) => {
    const radius = (props.speed * minutes) / 60 * 1000
    const color = COLORS[index % COLORS.length]
    const circle = L.circle(latlng, {
      radius,
      color,
      weight: 1.6,
      opacity: 0.9,
      fillColor: color,
      fillOpacity: 0.1,
      dashArray: index === 0 ? '6 6' : '4 5',
      interactive: false,
    }).addTo(mapContext.map)
    layers.push(circle)
  })

  const [lat, lng] = latlng
  const ring = L.circleMarker([lat, lng], {
    radius: 6,
    color: '#ffffff',
    weight: 2.5,
    fillColor: '#1d4ed8',
    fillOpacity: 1,
    interactive: false,
  }).addTo(mapContext.map)
  layers.push(ring)
}

watch(() => mapContext?.ready, (ready) => ready && render())
watch(() => [props.center, props.times, props.speed], render, { deep: true })

onBeforeUnmount(clear)
</script>

<style scoped>
.isochrone-proxy {
  display: none;
}
</style>
