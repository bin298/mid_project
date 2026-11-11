<template>
  <div class="search-bar" :class="{ 'is-focus': focused }">
    <span class="search-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8" />
        <path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    </span>

    <input
      :value="modelValue"
      :placeholder="placeholder"
      type="search"
      autocomplete="off"
      @input="onInput"
      @focus="focused = true"
      @blur="onBlur"
      @keydown.enter="onEnter"
      @keydown.esc="close"
    />

    <button v-if="modelValue" class="clear-btn" type="button" aria-label="清空" @click="clear">
      ×
    </button>

    <transition name="drop">
      <ul v-if="focused && filtered.length" class="suggestions">
        <li
          v-for="item in filtered"
          :key="item.id ?? item.label"
          @mousedown.prevent="pick(item)"
        >
          <span class="sug-label">{{ item.label }}</span>
          <span v-if="item.sub" class="sug-sub">{{ item.sub }}</span>
        </li>
      </ul>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '搜索高校、城市或学科' },
  suggestions: { type: Array, default: () => [] },
  maxSuggestions: { type: Number, default: 6 },
})

const emit = defineEmits(['update:modelValue', 'select', 'submit'])

const focused = ref(false)

const filtered = computed(() => {
  const keyword = (props.modelValue || '').trim().toLowerCase()
  const pool = props.suggestions
  if (!keyword) return pool.slice(0, props.maxSuggestions)
  return pool
    .filter((item) => `${item.label}${item.sub || ''}`.toLowerCase().includes(keyword))
    .slice(0, props.maxSuggestions)
})

function onInput(event) {
  emit('update:modelValue', event.target.value)
}

function pick(item) {
  emit('update:modelValue', item.label)
  emit('select', item)
  focused.value = false
}

function onEnter() {
  emit('submit', props.modelValue)
  focused.value = false
}

function onBlur() {
  window.setTimeout(() => {
    focused.value = false
  }, 120)
}

function close() {
  focused.value = false
}

function clear() {
  emit('update:modelValue', '')
  emit('select', { label: '', id: null })
}
</script>

<style scoped>
.search-bar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 40px;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 10px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.search-bar.is-focus {
  border-color: #9db9f7;
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.1);
}

.search-icon {
  display: grid;
  place-items: center;
  color: var(--c-muted);
  flex: 0 0 auto;
}

input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--c-text);
}

input::placeholder {
  color: #a6b1c2;
}

input::-webkit-search-cancel-button {
  display: none;
}

.clear-btn {
  border: none;
  background: #eef2f9;
  color: var(--c-text-2);
  width: 18px;
  height: 18px;
  border-radius: 50%;
  line-height: 1;
  font-size: 13px;
  display: grid;
  place-items: center;
}

.suggestions {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 10px;
  box-shadow: var(--shadow);
  padding: 5px;
  z-index: 1000;
  max-height: 260px;
  overflow-y: auto;
}

.suggestions li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 7px;
  font-size: 13px;
  cursor: pointer;
}

.suggestions li:hover {
  background: var(--c-primary-soft);
}

.sug-sub {
  font-size: 11.5px;
  color: var(--c-muted);
}

.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
