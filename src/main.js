import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Dashboard from './views/Dashboard.vue'
import StoreLayoutSimulation from './views/StoreLayoutSimulation.vue'
import FloorSimulation from './views/FloorSimulation.vue'
import HeatmapAnalysis from './views/HeatmapAnalysis.vue'
import AgentSimulation from './views/AgentSimulation.vue'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', component: Dashboard },
  { path: '/store-simulation', component: StoreLayoutSimulation },
  { path: '/floor-simulation', component: FloorSimulation },
  { path: '/heatmap', component: HeatmapAnalysis },
  { path: '/agent-simulation', component: AgentSimulation }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')
