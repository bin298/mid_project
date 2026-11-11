import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页 · 地图总览' },
  },
  {
    path: '/discipline',
    name: 'discipline-link',
    component: () => import('@/views/DisciplineLink.vue'),
    meta: { title: '学科联通' },
  },
  {
    path: '/knowledge-graph',
    name: 'knowledge-graph',
    component: () => import('@/views/KnowledgeGraph.vue'),
    meta: { title: '知识图谱' },
  },
  {
    path: '/recommendation',
    name: 'recommendation',
    component: () => import('@/views/Recommendation.vue'),
    meta: { title: '志愿辅助' },
  },
  {
    path: '/spatial-analysis',
    name: 'spatial-analysis',
    component: () => import('@/views/SpatialAnalysis.vue'),
    meta: { title: '均衡性分析' },
  },
  {
    path: '/cooperation',
    name: 'cooperation',
    component: () => import('@/views/Cooperation.vue'),
    meta: { title: '合作网络' },
  },
  {
    path: '/university/:id',
    name: 'university-detail',
    component: () => import('@/views/UniversityDetail.vue'),
    props: true,
    meta: { title: '高校详情' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = to.meta?.title
    ? `${to.meta.title} · 湖北省高校地理信息服务平台`
    : '湖北省高校地理信息服务平台'
})

export default router
