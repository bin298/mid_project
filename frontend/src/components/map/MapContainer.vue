<template>
  <div class="map-container">
    <div ref="container" class="map-body"></div>

    <div v-if="$slots.overlayTop" class="overlay overlay-top">
      <slot name="overlayTop" />
    </div>

    <div v-if="$slots.overlayBottom" class="overlay overlay-bottom">
      <slot name="overlayBottom" />
    </div>

    <slot />
  </div>
</template>

<script setup>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'

const props = defineProps({
  center: { type: Array, default: () => [30.59, 114.28] },
  zoom: { type: Number, default: 8 },
  minZoom: { type: Number, default: 4 },
  maxZoom: { type: Number, default: 18 },
  // amap 中文底图（GCJ-02）；osm 为 WGS-84
  tileStyle: { type: String, default: 'amap' },
  zoomPosition: { type: String, default: 'bottomright' },
})

const emit = defineEmits(['ready', 'moveend', 'zoomend'])

const container = ref(null)
const mapContext = reactive({ map: null, ready: false })

provide('mapContext', mapContext)

let map = null
let tileLayer = null
let resizeObserver = null

const TILES = {
  amap: {
    url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
    options: { subdomains: ['1', '2', '3', '4'], maxZoom: 18, attribution: '© 高德地图' },
  },
  amapSatellite: {
    url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
    options: { subdomains: ['1', '2', '3', '4'], maxZoom: 18, attribution: '© 高德地图' },
  },
  osm: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: { maxZoom: 19, attribution: '© OpenStreetMap contributors' },
  },
}

function applyTile() {
  if (!map) return
  if (tileLayer) map.removeLayer(tileLayer)
  const config = TILES[props.tileStyle] || TILES.amap
  tileLayer = L.tileLayer(config.url, config.options).addTo(map)
}

onMounted(() => {
  map = L.map(container.value, {
    center: props.center,
    zoom: props.zoom,
    minZoom: props.minZoom,
    maxZoom: props.maxZoom,
    zoomControl: false,
    attributionControl: true,
    preferCanvas: true,
  })

  applyTile()
  L.control.zoom({ position: props.zoomPosition }).addTo(map)

  map.on('moveend', () => emit('moveend', map))
  map.on('zoomend', () => emit('zoomend', map))

  mapContext.map = map
  mapContext.ready = true
  emit('ready', map)

  resizeObserver = new ResizeObserver(() => map && map.invalidateSize())
  resizeObserver.observe(container.value)
  window.setTimeout(() => map && map.invalidateSize(), 240)
})

watch(() => props.tileStyle, applyTile)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  map?.remove()
  map = null
})
</script>

<style scoped>
.map-container {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: #e8eef7;
}

.map-body {
  position: absolute;
  inset: 0;
}

.overlay {
  position: absolute;
  z-index: 800;
  pointer-events: none;
}

.overlay > * {
  pointer-events: auto;
}

.overlay-top {
  top: 16px;
  left: 16px;
  right: 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
}

.overlay-bottom {
  bottom: 18px;
  left: 16px;
  max-width: calc(100% - 32px);
}

.overlay-bottom {
  z-index: 700;
}
</style>

<style>
/* 动态创建的 marker/cluster 需要全局样式 */
.uni-marker {
  background: transparent;
  border: none;
}

.uni-dot {
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border: 2px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.28);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.uni-marker:hover .uni-dot {
  transform: scale(1.18);
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.34);
}

.uni-dot.is-active {
  box-shadow: 0 0 0 6px rgba(29, 78, 216, 0.22), 0 6px 16px rgba(15, 23, 42, 0.3);
}

.uni-cluster-wrap {
  background: transparent;
  border: none;
}

.uni-cluster {
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  background: rgba(29, 78, 216, 0.86);
  border: 2.5px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 6px 18px rgba(29, 78, 216, 0.32);
}

.uni-tooltip {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 7px;
  border: none;
  box-shadow: var(--shadow);
}

.uni-tooltip::before {
  display: none;
}
</style>
