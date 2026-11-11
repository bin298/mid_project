<template>
  <div class="cesium-wrap">
    <div ref="container" class="cesium-body"></div>

    <div v-if="status !== 'ready'" class="mask">
      <Loading v-if="status === 'loading'" text="正在初始化 3D 场景" />
      <p v-else class="error">
        {{ error }}
        <br />
        <small>执行 npm install 后重新启动即可加载 Cesium 场景。</small>
      </p>
    </div>

    <div class="hint">3D 场景 · CesiumJS · 地图数据 © OpenStreetMap contributors</div>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Loading from '@/components/common/Loading.vue'

const props = defineProps({
  // [{ name, lng, lat, level }]
  points: { type: Array, default: () => [] },
  // [lng, lat]
  center: { type: Array, default: () => [112.27, 30.98] },
  height: { type: Number, default: 900000 },
})

const container = ref(null)
const status = ref('loading')
const error = ref('')

let viewer = null
let Cesium = null
let entityList = []

const LEVEL_COLOR = {
  985: '#1d4ed8',
  211: '#0d9488',
  省重点: '#7c3aed',
  省属: '#64748b',
}

function colorOf(level = '') {
  if (level.includes('985')) return LEVEL_COLOR['985']
  if (level.includes('211')) return LEVEL_COLOR['211']
  if (level.includes('省重点')) return LEVEL_COLOR['省重点']
  return LEVEL_COLOR['省属']
}

function addEntities() {
  if (!viewer || !Cesium) return
  entityList.forEach((entity) => viewer.entities.remove(entity))
  entityList = []

  props.points.forEach((point) => {
    if (!Number.isFinite(point.lng) || !Number.isFinite(point.lat)) return
    const color = Cesium.Color.fromCssColorString(colorOf(point.level))

    const entity = viewer.entities.add({
      name: point.name,
      position: Cesium.Cartesian3.fromDegrees(point.lng, point.lat, 300),
      point: {
        pixelSize: 9,
        color,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
      label: {
        text: point.name,
        font: '12px "PingFang SC", "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.WHITE,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        outlineColor: Cesium.Color.fromCssColorString('#0f172a'),
        outlineWidth: 3,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -16),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1200000),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    })
    entityList.push(entity)
  })
}

function flyHome() {
  if (!viewer || !Cesium) return
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(props.center[0], props.center[1], props.height),
    duration: 1.8,
  })
}

async function init() {
  try {
    const module = await import('cesium')
    await import('cesium/Build/Cesium/Widgets/widgets.css')
    Cesium = module
    await nextTick()
    if (!container.value) return

    viewer = new Cesium.Viewer(container.value, {
      baseLayer: new Cesium.ImageryLayer(
        new Cesium.OpenStreetMapImageryProvider({ url: 'https://tile.openstreetmap.org/' }),
      ),
      terrainProvider: new Cesium.EllipsoidTerrainProvider(),
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      animation: false,
      timeline: false,
      fullscreenButton: false,
      infoBox: false,
      selectionIndicator: false,
    })

    // 隐藏 Cesium 自带版权条下方的空白区域
    viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#dfe7f3')
    addEntities()
    flyHome()

    status.value = 'ready'
  } catch (e) {
    status.value = 'error'
    error.value = `3D 场景加载失败：${e?.message || e}`
  }
}

watch(
  () => props.points,
  () => addEntities(),
  { deep: true },
)

onMounted(init)

onBeforeUnmount(() => {
  entityList = []
  if (viewer && !viewer.isDestroyed()) viewer.destroy()
  viewer = null
})
</script>

<style scoped>
.cesium-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: #dfe7f3;
}

.cesium-body {
  position: absolute;
  inset: 0;
}

.mask {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(244, 247, 252, 0.92);
  z-index: 5;
  padding: 20px;
}

.error {
  max-width: 420px;
  text-align: center;
  font-size: 13px;
  color: var(--c-danger);
  line-height: 1.9;
}

.hint {
  position: absolute;
  left: 14px;
  bottom: 12px;
  z-index: 6;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.62);
  color: #fff;
  font-size: 11px;
  backdrop-filter: blur(6px);
}
</style>
