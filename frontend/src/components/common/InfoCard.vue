<template>
  <article class="info-card">
    <header class="card-head">
      <div class="head-main">
        <div class="head-meta">
          <span v-if="tag" :class="tagClass">{{ tag }}</span>
          <span v-if="subtitle" class="subtitle">{{ subtitle }}</span>
        </div>
        <h3 class="card-title">{{ title }}</h3>
      </div>

      <button v-if="closable" type="button" class="close-btn" aria-label="关闭" @click="$emit('close')">
        ×
      </button>
    </header>

    <dl v-if="items.length" class="card-items">
      <div v-for="item in items" :key="item.label" class="item">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value ?? '—' }}</dd>
      </div>
    </dl>

    <slot />

    <footer v-if="link || $slots.footer" class="card-foot">
      <slot name="footer">
        <router-link :to="link" class="btn is-primary is-sm">
          {{ linkText }}
        </router-link>
      </slot>
    </footer>
  </article>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  tag: { type: String, default: '' },
  tagClass: { type: String, default: 'tag' },
  items: { type: Array, default: () => [] },
  link: { type: [String, Object], default: '' },
  linkText: { type: String, default: '查看详情' },
  closable: { type: Boolean, default: false },
})

defineEmits(['close'])
</script>

<style scoped>
.info-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 16px 18px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.head-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.subtitle {
  font-size: 11.5px;
  color: var(--c-muted);
}

.card-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.4;
}

.close-btn {
  border: none;
  background: #f1f5f9;
  color: var(--c-text-2);
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 15px;
  line-height: 1;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}

.close-btn:hover {
  background: #e4eaf4;
}

.card-items {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
  margin: 0;
}

.item dt {
  font-size: 11.5px;
  color: var(--c-muted);
  margin-bottom: 2px;
}

.item dd {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--c-text);
  word-break: break-all;
}

.card-foot {
  display: flex;
  justify-content: flex-end;
  padding-top: 4px;
  border-top: 1px dashed var(--c-border);
  margin-top: 2px;
  padding-top: 12px;
}
</style>
