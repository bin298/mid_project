<template>
  <header class="app-header">
    <router-link to="/" class="brand">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
          <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" stroke="currentColor" stroke-width="1.6" />
          <path d="M4 7l8 4 8-4M12 11v10" stroke="currentColor" stroke-width="1.6" />
        </svg>
      </span>
      <span class="brand-text">
        <strong>湖北省高校地理信息服务平台</strong>
        <small>Hubei Campus Geo-Intelligence</small>
      </span>
    </router-link>

    <nav class="nav">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ 'is-active': isActive(item.path) }"
      >
        {{ item.label }}
      </router-link>
    </nav>

    <div class="header-right">
      <span class="status-dot" title="演示数据"></span>
      <span class="header-note">课程演示数据</span>
    </div>
  </header>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { path: '/', label: '地图总览' },
  { path: '/discipline', label: '学科联通' },
  { path: '/knowledge-graph', label: '知识图谱' },
  { path: '/recommendation', label: '志愿辅助' },
  { path: '/spatial-analysis', label: '均衡性分析' },
  { path: '/cooperation', label: '合作网络' },
]

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<style scoped>
.app-header {
  height: var(--header-h);
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 0 22px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--c-border);
  z-index: 1200;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 268px;
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(140deg, #1d4ed8, #0d9488);
  box-shadow: 0 6px 16px rgba(29, 78, 216, 0.28);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.brand-text strong {
  font-size: 14.5px;
  letter-spacing: -0.01em;
}

.brand-text small {
  font-size: 10.5px;
  color: var(--c-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.nav {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  overflow-x: auto;
}

.nav-item {
  padding: 7px 13px;
  border-radius: 9px;
  font-size: 13px;
  color: var(--c-text-2);
  white-space: nowrap;
  transition: all 0.16s ease;
}

.nav-item:hover {
  background: #f2f5fb;
  color: var(--c-text);
}

.nav-item.is-active {
  background: var(--c-primary-soft);
  color: var(--c-primary);
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: var(--c-muted);
  white-space: nowrap;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16);
}

@media (max-width: 1080px) {
  .brand-text small {
    display: none;
  }

  .brand {
    min-width: auto;
  }

  .header-right {
    display: none;
  }
}
</style>
