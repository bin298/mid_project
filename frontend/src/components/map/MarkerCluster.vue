<template>
  <span class="marker-cluster-proxy" aria-hidden="true"></span>
</template>

<script setup>
import L from 'leaflet'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { inject, onBeforeUnmount, watch } from 'vue'
import { toLeaflet } from '@/utils/geo'

const props = defineProps({
  points: { type: Array, default: () => [] },
  activeId: { type: [String, Number], default: '' },
  // 是否把 WGS-84 坐标转换为 GCJ-02
  convert: { type: Boolean, default: true },
  clusterRadius: { type: Number, default: 52 },
})

const emit = defineEmits(['select'])

const mapContext = inject('mapContext', null)

const STYLE_MAP = {
  985: { size: 22, color: '#1d4ed8' },
  211: { size: 19, color: '#0d9488' },
  省重点: { size: 17, color: '#7c3aed' },
  省属: { size: 15, color: '#64748b' },
}

let group = null
const markers = new Map()

function styleOf(level = '') {
  if (level.includes('985')) return STYLE_MAP['985']
  if (level.includes('211')) return STYLE_MAP['211']
  if (level.includes('省重点')) return STYLE_MAP['省重点']
  return STYLE_MAP['省属']
}

function createIcon(point) {
  const preset = styleOf(point.level)
  const size = point.size ?? preset.size
  const color = point.color ?? preset.color
  return L.divIcon({
    className: 'uni-marker',
    html: `<span class="uni-dot" style="width:${size}px;height:${size}px;background:${color}"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function buildClusterIcon(cluster) {
  const count = cluster.getChildCount()
  const size = count >= 10 ? 46 : count >= 5 ? 40 : 34
  return L.divIcon({
    className: 'uni-cluster-wrap',
    html: `<div class="uni-cluster" style="width:${size}px;height:${size}px">${count}</div>`,
    iconSize: [size, size],
  })
}

function build() {
  if (!mapContext?.map) return

  if (!group) {
    group = L.markerClusterGroup({
      maxClusterRadius: props.clusterRadius,
      iconCreateFunction: buildClusterIcon,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: 13,
    })
    mapContext.map.addLayer(group)
  }

  group.clearLayers()
  markers.clear()

  props.points.forEach((point) => {
    if (!Number.isFinite(point.lng) || !Number.isFinite(point.lat)) return
    const { size } = styleOf(point.level)
    const marker = L.marker(toLeaflet(point.lng, point.lat, props.convert), {
      icon: createIcon(point),
      title: point.name,
      riseOnHover: true,
      zIndexOffset: (point.level || '').includes('985') ? 400 : 200,
    })

    marker.bindTooltip(point.name, {
      direction: 'top',
      offset: [0, -size / 2 - 4],
      className: 'uni-tooltip',
    })

    marker.on('click', () => emit('select', point))
    markers.set(String(point.id), marker)
    group.addLayer(marker)
  })

  highlight(props.activeId)
}

function highlight(activeId) {
  markers.forEach((marker, id) => {
    const element = marker.getElement?.()
    if (!element) return
    const dot = element.querySelector('.uni-dot')
    if (!dot) return
    dot.classList.toggle('is-active', id === String(activeId))
  })
}

watch(() => mapContext?.ready, (ready) => ready && build())
watch(() => props.points, build, { deep: true })
watch(() => props.activeId, (id) => highlight(id))

onBeforeUnmount(() => {
  if (group && mapContext?.map) {
    mapContext.map.removeLayer(group)
  }
  group = null
  markers.clear()
})
</script>

<style scoped>
.marker-cluster-proxy {
  display: none;
}
</style>
