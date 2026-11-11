<template>
  <div class="loading" :class="{ 'is-overlay': overlay }">
    <span class="spinner" :style="{ width: `${size}px`, height: `${size}px` }"></span>
    <p v-if="text" class="loading-text">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: { type: String, default: '数据加载中' },
  size: { type: Number, default: 26 },
  overlay: { type: Boolean, default: false },
})
</script>

<style scoped>
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 28px;
  color: var(--c-muted);
}

.loading.is-overlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(2px);
  z-index: 900;
}

.spinner {
  border: 2.5px solid #dbe4f5;
  border-top-color: var(--c-primary);
  border-radius: 50%;
  animation: spin 0.85s linear infinite;
}

.loading-text {
  font-size: 12.5px;
  letter-spacing: 0.02em;
}
</style>
