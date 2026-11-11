<template>
  <div class="filter-panel">
    <div v-for="group in groups" :key="group.key" class="filter-group">
      <div class="group-title">
        <span>{{ group.label }}</span>
        <button
          v-if="modelValue[group.key]"
          type="button"
          class="group-reset"
          @click="update(group.key, '')"
        >
          清除
        </button>
      </div>

      <div class="chips">
        <button
          type="button"
          class="chip"
          :class="{ 'is-active': !modelValue[group.key] }"
          @click="update(group.key, '')"
        >
          全部
        </button>
        <button
          v-for="option in group.options"
          :key="valueOf(option)"
          type="button"
          class="chip"
          :class="{ 'is-active': modelValue[group.key] === valueOf(option) }"
          @click="update(group.key, valueOf(option))"
        >
          {{ labelOf(option) }}
        </button>
      </div>
    </div>

    <button v-if="hasActive" type="button" class="btn is-sm reset-all" @click="resetAll">
      重置全部筛选
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Object, default: () => ({}) },
  cities: { type: Array, default: () => [] },
  types: { type: Array, default: () => [] },
  levels: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue', 'change'])

const groups = computed(() => [
  { key: 'city', label: '城市', options: props.cities },
  { key: 'level', label: '层次', options: props.levels },
  { key: 'type', label: '类型', options: props.types },
])

const hasActive = computed(() =>
  ['city', 'level', 'type'].some((key) => Boolean(props.modelValue[key])),
)

function valueOf(option) {
  return typeof option === 'object' ? option.value : option
}

function labelOf(option) {
  return typeof option === 'object' ? option.label : option
}

function update(key, value) {
  const next = { ...props.modelValue, [key]: value }
  emit('update:modelValue', next)
  emit('change', next)
}

function resetAll() {
  const next = { city: '', level: '', type: '' }
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<style scoped>
.filter-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.group-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: var(--c-text-2);
  margin-bottom: 8px;
  letter-spacing: 0.02em;
}

.group-reset {
  border: none;
  background: none;
  color: var(--c-primary);
  font-size: 11.5px;
  padding: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid var(--c-border);
  background: #fff;
  color: var(--c-text-2);
  font-size: 12px;
  transition: all 0.14s ease;
}

.chip:hover {
  border-color: #c3d3f2;
  color: var(--c-primary);
}

.chip.is-active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #fff;
  box-shadow: 0 3px 10px rgba(29, 78, 216, 0.22);
}

.reset-all {
  align-self: flex-start;
  margin-top: 2px;
}
</style>
