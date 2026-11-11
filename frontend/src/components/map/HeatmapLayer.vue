<template>
  <span class="heatmap-proxy" aria-hidden="true"></span>
</template>

<script setup>
import L from 'leaflet'
import 'leaflet.heat'
import { inject, onBeforeUnmount, watch } from 'vue'
import { toLeaflet } from '@/utils/geo'

const props = defineProps({
  points: { type: Array, default: () => [] },
  visible: { type: Boolean, default: true },
  radius: { type: Number, default: 34 },
  blur: { type: Number, default: 22 },
  max: { type: Number, default: 1 },
  minOpacity: { type: Number, default: 0.22 },
  convert: { type: Boolean, default: true },
})

const mapContext = inject('mapContext', null)

let layer = null

function removeLayer() {
  if (layer && mapContext?.map) {
    mapContext.map.removeLayer(layer)
  }
  layer = null
}

function render() {
  if (!mapContext?.map) return
  removeLayer()
  if (!props.visible || !props.points.length) return

  const latlngs = props.points
    .filter((p) => Number.isFinite(p.lng) && Number.isFinite(p.lat))
    .map((p) => {
      const [lat, lng] = toLeaflet(p.lng, p.lat, props.convert)
      return [lat, lng, p.weight ?? 0.8]
    })

  layer = L.heatLayer(latlngs, {
    radius: props.radius,
    blur: props.blur,
    max: props.max,
    minOpacity: props.minOpacity,
    maxZoom: 12,
    gradient: {
      0.2: '#4f46e5',
      0.45: '#1d4ed8',
      0.65: '#0d9488',
      0.82: '#f59e0b',
      1.0: '#dc2626',
    },
  })
  layer.addTo(mapContext.map)
}

watch(() => mapContext?.ready, (ready) => ready && render())
watch(
  () => [props.points, props.visible, props.radius, props.blur],
  render,
  { deep: true },
)

onBeforeUnmount(removeLayer)
</script>

<style scoped>
.heatmap-proxy {
  display: none;
}
</style>
