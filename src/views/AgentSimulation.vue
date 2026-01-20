<template>
  <div class="agent-simulation">
    <div class="simulation-header">
      <h2>リアルタイム顧客動線シミュレーション</h2>
      <div class="controls">
        <button @click="toggleSimulation" :class="['btn-control', { active: isRunning }]">
          {{ isRunning ? '⏸️ 一時停止' : '▶️ 開始' }}
        </button>
        <button @click="resetSimulation" class="btn-control">🔄 リセット</button>
        <div class="speed-control">
          <label>速度:</label>
          <input type="range" min="1" max="10" v-model="simulationSpeed" class="speed-slider">
          <span>{{ simulationSpeed }}x</span>
        </div>
        <div class="agent-count">
          <label>エージェント数:</label>
          <span>{{ agents.length }}名</span>
        </div>
      </div>
    </div>

    <div class="simulation-content">
      <div class="floor-map-container">
        <svg class="floor-map" viewBox="0 0 1000 700" ref="floorMap">
          <!-- Background -->
          <rect x="0" y="0" width="1000" height="700" fill="#f5f5f5"/>
          
          <!-- Store boundaries -->
          <rect x="50" y="50" width="900" height="600" fill="white" stroke="#333" stroke-width="3"/>
          
          <!-- Entrance (bottom center) -->
          <rect x="450" y="640" width="100" height="20" fill="#4ade80" stroke="#333" stroke-width="2"/>
          <text x="500" y="655" text-anchor="middle" font-size="14" fill="#333">入口</text>
          
          <!-- Refrigerated sections (top) -->
          <rect x="100" y="80" width="100" height="80" fill="#93c5fd" stroke="#333" stroke-width="1"/>
          <text x="150" y="125" text-anchor="middle" font-size="12">冷凍庫</text>
          
          <rect x="220" y="80" width="100" height="80" fill="#93c5fd" stroke="#333" stroke-width="1"/>
          <text x="270" y="125" text-anchor="middle" font-size="12">冷蔵庫</text>
          
          <rect x="340" y="80" width="100" height="80" fill="#93c5fd" stroke="#333" stroke-width="1"/>
          <text x="390" y="125" text-anchor="middle" font-size="12">冷凍庫</text>
          
          <rect x="460" y="80" width="100" height="80" fill="#93c5fd" stroke="#333" stroke-width="1"/>
          <text x="510" y="125" text-anchor="middle" font-size="12">冷蔵庫</text>
          
          <!-- Processing areas (left side) -->
          <rect x="80" y="200" width="80" height="100" fill="#fca5a5" stroke="#333" stroke-width="1"/>
          <text x="120" y="255" text-anchor="middle" font-size="11">加工肉</text>
          
          <rect x="80" y="320" width="80" height="100" fill="#fca5a5" stroke="#333" stroke-width="1"/>
          <text x="120" y="375" text-anchor="middle" font-size="11">精肉</text>
          
          <rect x="80" y="440" width="80" height="100" fill="#86efac" stroke="#333" stroke-width="1"/>
          <text x="120" y="495" text-anchor="middle" font-size="11">鮮魚</text>
          
          <!-- Main product aisles -->
          <g v-for="(aisle, index) in aisles" :key="'aisle-' + index">
            <rect 
              :x="aisle.x" 
              :y="aisle.y" 
              :width="aisle.width" 
              :height="aisle.height" 
              :fill="aisle.color" 
              stroke="#333" 
              stroke-width="1"
            />
            <text 
              :x="aisle.x + aisle.width/2" 
              :y="aisle.y + aisle.height/2 + 5" 
              text-anchor="middle" 
              font-size="11"
              fill="#333"
            >
              {{ aisle.label }}
            </text>
          </g>
          
          <!-- Agent trails -->
          <path 
            v-for="agent in agents" 
            :key="'trail-' + agent.id"
            :d="getTrailPath(agent)"
            :stroke="agent.color"
            stroke-width="2"
            fill="none"
            opacity="0.3"
          />
          
          <!-- Agents -->
          <g v-for="agent in agents" :key="agent.id">
            <circle 
              :cx="agent.x" 
              :cy="agent.y" 
              :r="agent.radius"
              :fill="agent.color"
              :stroke="agent.isAtDestination ? '#fbbf24' : '#333'"
              :stroke-width="agent.isAtDestination ? 3 : 1"
              class="agent-marker"
            />
            <text 
              :x="agent.x" 
              :y="agent.y - 15" 
              text-anchor="middle" 
              font-size="10"
              fill="#333"
              class="agent-label"
            >
              {{ agent.name }}
            </text>
          </g>
          
          <!-- Heat zones overlay -->
          <g v-if="showHeatmap" opacity="0.4">
            <rect 
              v-for="(zone, index) in heatZones" 
              :key="'heat-' + index"
              :x="zone.x" 
              :y="zone.y" 
              :width="zone.width" 
              :height="zone.height"
              :fill="getHeatColor(zone.intensity)"
              pointer-events="none"
            />
          </g>
        </svg>
        
        <div class="map-legend">
          <div class="legend-item">
            <div class="legend-color" style="background: #93c5fd"></div>
            <span>冷蔵・冷凍エリア</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background: #fca5a5"></div>
            <span>精肉・加工エリア</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background: #fef08a"></div>
            <span>日配・惣菜</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background: #d4d4d4"></div>
            <span>一般食品・飲料</span>
          </div>
        </div>
        
        <div class="simulation-controls">
          <label class="checkbox-label">
            <input type="checkbox" v-model="showTrails">
            <span>軌跡表示</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="showHeatmap">
            <span>ヒートマップ</span>
          </label>
        </div>
      </div>
      
      <div class="agent-panel">
        <h3>エージェント一覧</h3>
        <div class="persona-stats">
          <div class="stat-card">
            <div class="stat-icon">👨‍👩‍👧‍👦</div>
            <div class="stat-info">
              <div class="stat-label">ファミリー層</div>
              <div class="stat-value">{{ getPersonaCount('family') }}名</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👤</div>
            <div class="stat-info">
              <div class="stat-label">単身者</div>
              <div class="stat-value">{{ getPersonaCount('single') }}名</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👵</div>
            <div class="stat-info">
              <div class="stat-label">シニア</div>
              <div class="stat-value">{{ getPersonaCount('senior') }}名</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🎓</div>
            <div class="stat-info">
              <div class="stat-label">学生</div>
              <div class="stat-value">{{ getPersonaCount('student') }}名</div>
            </div>
          </div>
        </div>
        
        <div class="agent-list">
          <div 
            v-for="agent in agents" 
            :key="agent.id"
            :class="['agent-item', { selected: selectedAgent === agent.id }]"
            @click="selectAgent(agent.id)"
          >
            <div class="agent-color" :style="{ background: agent.color }"></div>
            <div class="agent-info">
              <div class="agent-name">{{ agent.name }} ({{ agent.age }}歳)</div>
              <div class="agent-persona">{{ agent.personaLabel }}</div>
              <div class="agent-status">
                {{ agent.currentAction }}
                <span v-if="agent.basket.length > 0" class="basket-count">
                  🛒 {{ agent.basket.length }}点
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="analytics-panel">
      <div class="metric-card">
        <div class="metric-label">平均滞在時間</div>
        <div class="metric-value">{{ averageStayTime }}分</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">平均購入点数</div>
        <div class="metric-value">{{ averageBasketSize }}点</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">最も人気のエリア</div>
        <div class="metric-value">{{ mostPopularArea }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">総移動距離</div>
        <div class="metric-value">{{ totalDistance }}m</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AgentSimulation',
  data() {
    return {
      isRunning: true,
      simulationSpeed: 5,
      showTrails: true,
      showHeatmap: false,
      selectedAgent: null,
      animationFrame: null,
      
      aisles: [
        { x: 200, y: 200, width: 150, height: 60, color: '#fef08a', label: '日配・惣菜' },
        { x: 200, y: 280, width: 150, height: 60, color: '#fef08a', label: '冷凍食品' },
        { x: 200, y: 360, width: 150, height: 60, color: '#fef08a', label: '日配・飲料' },
        { x: 200, y: 440, width: 150, height: 60, color: '#fef08a', label: '惣菜' },
        { x: 200, y: 520, width: 150, height: 60, color: '#fef08a', label: '塩干' },
        
        { x: 380, y: 200, width: 280, height: 50, color: '#d4d4d4', label: 'アイスクリーム' },
        { x: 380, y: 270, width: 280, height: 50, color: '#d4d4d4', label: '飲料・酒類' },
        { x: 380, y: 340, width: 280, height: 50, color: '#d4d4d4', label: '菓子・スナック' },
        { x: 380, y: 410, width: 280, height: 50, color: '#d4d4d4', label: 'カップ麺・インスタント' },
        { x: 380, y: 480, width: 280, height: 50, color: '#d4d4d4', label: '調味料・油' },
        { x: 380, y: 550, width: 280, height: 50, color: '#fef08a', label: '青果・野菜' },
        
        { x: 690, y: 200, width: 150, height: 60, color: '#d4d4d4', label: '飲料コーナー' },
        { x: 690, y: 280, width: 150, height: 60, color: '#d4d4d4', label: '酒類' },
        { x: 690, y: 360, width: 150, height: 60, color: '#fef08a', label: '青果' },
        { x: 690, y: 440, width: 150, height: 60, color: '#d4d4d4', label: '日用品' },
        { x: 690, y: 520, width: 150, height: 60, color: '#fef08a', label: 'ベーカリー' },
      ],
      
      agents: [],
      heatZones: [],
      
      personas: [
        { type: 'family', label: 'ファミリー層', color: '#3b82f6', speed: 1.2, interests: ['日配・惣菜', '青果・野菜', '飲料・酒類', 'アイスクリーム'] },
        { type: 'single', label: '単身者', color: '#10b981', speed: 1.8, interests: ['冷凍食品', 'カップ麺・インスタント', '飲料コーナー', '惣菜'] },
        { type: 'senior', label: 'シニア', color: '#f59e0b', speed: 0.8, interests: ['青果', '日配・飲料', '塩干', '青果・野菜'] },
        { type: 'student', label: '学生', color: '#8b5cf6', speed: 2.0, interests: ['菓子・スナック', 'カップ麺・インスタント', '飲料コーナー', 'アイスクリーム'] }
      ],
      
      firstNames: ['田中', '佐藤', '鈴木', '高橋', '伊藤', '渡辺', '山本', '中村', '小林', '加藤'],
      lastNames: ['太郎', '花子', '次郎', '美咲', '健太', '由美', '翔太', '愛', '大輔', '優子']
    }
  },
  
  computed: {
    averageStayTime() {
      if (this.agents.length === 0) return 0
      const avg = this.agents.reduce((sum, a) => sum + a.stayTime, 0) / this.agents.length
      return Math.round(avg / 60)
    },
    
    averageBasketSize() {
      if (this.agents.length === 0) return 0
      const avg = this.agents.reduce((sum, a) => sum + a.basket.length, 0) / this.agents.length
      return avg.toFixed(1)
    },
    
    mostPopularArea() {
      const areaCounts = {}
      this.agents.forEach(agent => {
        if (agent.currentArea) {
          areaCounts[agent.currentArea] = (areaCounts[agent.currentArea] || 0) + 1
        }
      })
      
      let maxArea = '入口付近'
      let maxCount = 0
      Object.entries(areaCounts).forEach(([area, count]) => {
        if (count > maxCount) {
          maxArea = area
          maxCount = count
        }
      })
      return maxArea
    },
    
    totalDistance() {
      const total = this.agents.reduce((sum, a) => sum + a.totalDistance, 0)
      return Math.round(total / 10)
    }
  },
  
  mounted() {
    this.initializeAgents()
    this.initializeHeatZones()
    this.startSimulation()
  },
  
  beforeUnmount() {
    this.stopSimulation()
  },
  
  methods: {
    initializeAgents() {
      const agentCount = 20
      this.agents = []
      
      for (let i = 0; i < agentCount; i++) {
        const persona = this.personas[Math.floor(Math.random() * this.personas.length)]
        const firstName = this.firstNames[Math.floor(Math.random() * this.firstNames.length)]
        const lastName = this.lastNames[Math.floor(Math.random() * this.lastNames.length)]
        
        let age
        if (persona.type === 'family') age = 30 + Math.floor(Math.random() * 20)
        else if (persona.type === 'senior') age = 60 + Math.floor(Math.random() * 20)
        else if (persona.type === 'student') age = 18 + Math.floor(Math.random() * 7)
        else age = 25 + Math.floor(Math.random() * 30)
        
        const agent = {
          id: i,
          name: firstName + lastName,
          age: age,
          persona: persona.type,
          personaLabel: persona.label,
          color: persona.color,
          speed: persona.speed,
          interests: persona.interests,
          x: 500,
          y: 630,
          targetX: 500,
          targetY: 630,
          radius: 8,
          trail: [{ x: 500, y: 630 }],
          maxTrailLength: 100,
          currentAction: '入店中...',
          currentArea: '入口',
          basket: [],
          stayTime: 0,
          totalDistance: 0,
          visitedAreas: [],
          isAtDestination: false,
          thinkingTime: Math.random() * 100
        }
        
        this.agents.push(agent)
        this.setNextDestination(agent)
      }
    },
    
    initializeHeatZones() {
      const gridSize = 50
      for (let x = 0; x < 1000; x += gridSize) {
        for (let y = 0; y < 700; y += gridSize) {
          this.heatZones.push({
            x, y,
            width: gridSize,
            height: gridSize,
            intensity: 0
          })
        }
      }
    },
    
    setNextDestination(agent) {
      // Choose a random aisle from interests
      const interestedAisles = this.aisles.filter(a => 
        agent.interests.some(interest => a.label.includes(interest))
      )
      
      const targetAisle = interestedAisles.length > 0 
        ? interestedAisles[Math.floor(Math.random() * interestedAisles.length)]
        : this.aisles[Math.floor(Math.random() * this.aisles.length)]
      
      agent.targetX = targetAisle.x + targetAisle.width / 2 + (Math.random() - 0.5) * 50
      agent.targetY = targetAisle.y + targetAisle.height / 2 + (Math.random() - 0.5) * 30
      agent.currentArea = targetAisle.label
      agent.isAtDestination = false
      agent.thinkingTime = (Math.random() * 60 + 30) * (2 / agent.speed)
    },
    
    updateAgents() {
      this.agents.forEach(agent => {
        const dx = agent.targetX - agent.x
        const dy = agent.targetY - agent.y
        const distance = Math.sqrt(dx * dx + dy * dy)
        
        if (distance < 5) {
          agent.isAtDestination = true
          agent.thinkingTime--
          
          if (agent.thinkingTime <= 0) {
            // Add item to basket
            if (Math.random() > 0.3 && agent.basket.length < 15) {
              agent.basket.push({
                area: agent.currentArea,
                time: agent.stayTime
              })
              agent.currentAction = `${agent.currentArea}で商品選択中`
            }
            
            // Choose next destination or exit
            if (agent.basket.length >= 5 && Math.random() > 0.7) {
              agent.targetX = 500
              agent.targetY = 630
              agent.currentAction = '会計へ向かっています'
              agent.isAtDestination = false
            } else {
              this.setNextDestination(agent)
              agent.currentAction = `${agent.currentArea}へ移動中`
            }
          }
        } else {
          const speed = agent.speed * this.simulationSpeed * 0.5
          const moveX = (dx / distance) * speed
          const moveY = (dy / distance) * speed
          
          agent.x += moveX
          agent.y += moveY
          agent.totalDistance += Math.sqrt(moveX * moveX + moveY * moveY)
          
          // Add to trail
          const lastPoint = agent.trail[agent.trail.length - 1]
          if (Math.abs(lastPoint.x - agent.x) > 5 || Math.abs(lastPoint.y - agent.y) > 5) {
            agent.trail.push({ x: agent.x, y: agent.y })
            if (agent.trail.length > agent.maxTrailLength) {
              agent.trail.shift()
            }
          }
          
          agent.currentAction = `${agent.currentArea}へ移動中`
        }
        
        agent.stayTime++
        
        // Update heat zones
        const zoneX = Math.floor(agent.x / 50) * 50
        const zoneY = Math.floor(agent.y / 50) * 50
        const zone = this.heatZones.find(z => z.x === zoneX && z.y === zoneY)
        if (zone) {
          zone.intensity = Math.min(100, zone.intensity + 0.5)
        }
      })
      
      // Decay heat zones
      this.heatZones.forEach(zone => {
        zone.intensity = Math.max(0, zone.intensity - 0.1)
      })
    },
    
    startSimulation() {
      const animate = () => {
        if (this.isRunning) {
          this.updateAgents()
        }
        this.animationFrame = requestAnimationFrame(animate)
      }
      animate()
    },
    
    stopSimulation() {
      if (this.animationFrame) {
        cancelAnimationFrame(this.animationFrame)
      }
    },
    
    toggleSimulation() {
      this.isRunning = !this.isRunning
    },
    
    resetSimulation() {
      this.agents.forEach(agent => {
        agent.x = 500
        agent.y = 630
        agent.targetX = 500
        agent.targetY = 630
        agent.trail = [{ x: 500, y: 630 }]
        agent.basket = []
        agent.stayTime = 0
        agent.totalDistance = 0
        agent.visitedAreas = []
        this.setNextDestination(agent)
      })
      
      this.heatZones.forEach(zone => {
        zone.intensity = 0
      })
    },
    
    getTrailPath(agent) {
      if (!this.showTrails || agent.trail.length < 2) return ''
      
      let path = `M ${agent.trail[0].x} ${agent.trail[0].y}`
      for (let i = 1; i < agent.trail.length; i++) {
        path += ` L ${agent.trail[i].x} ${agent.trail[i].y}`
      }
      return path
    },
    
    getHeatColor(intensity) {
      if (intensity < 20) return `rgba(0, 0, 255, ${intensity / 100})`
      if (intensity < 40) return `rgba(0, 255, 0, ${intensity / 100})`
      if (intensity < 60) return `rgba(255, 255, 0, ${intensity / 100})`
      if (intensity < 80) return `rgba(255, 128, 0, ${intensity / 100})`
      return `rgba(255, 0, 0, ${intensity / 100})`
    },
    
    selectAgent(id) {
      this.selectedAgent = this.selectedAgent === id ? null : id
    },
    
    getPersonaCount(type) {
      return this.agents.filter(a => a.persona === type).length
    }
  }
}
</script>

<style scoped>
.agent-simulation {
  padding: 20px;
  background: #0f1419;
  min-height: 100vh;
}

.simulation-header {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.simulation-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
}

.controls {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}

.btn-control {
  padding: 10px 20px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-control:hover {
  border-color: #ff0048;
  background: rgba(255, 0, 72, 0.1);
}

.btn-control.active {
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  border-color: #ff0048;
}

.speed-control, .agent-count {
  display: flex;
  gap: 8px;
  align-items: center;
  color: #9ca3af;
  font-size: 14px;
}

.speed-slider {
  width: 100px;
}

.simulation-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 20px;
  margin-bottom: 20px;
}

.floor-map-container {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  position: relative;
}

.floor-map {
  width: 100%;
  height: auto;
  border-radius: 8px;
  background: white;
}

.agent-marker {
  cursor: pointer;
  transition: all 0.2s;
}

.agent-marker:hover {
  r: 12;
  filter: drop-shadow(0 0 8px currentColor);
}

.agent-label {
  pointer-events: none;
  font-weight: 600;
}

.map-legend {
  display: flex;
  gap: 16px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: #9ca3af;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.simulation-controls {
  margin-top: 16px;
  display: flex;
  gap: 20px;
}

.checkbox-label {
  display: flex;
  gap: 8px;
  align-items: center;
  color: #9ca3af;
  font-size: 14px;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  cursor: pointer;
}

.agent-panel {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  max-height: 800px;
}

.agent-panel h3 {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
}

.persona-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  gap: 12px;
  align-items: center;
}

.stat-icon {
  font-size: 28px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}

.agent-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agent-item {
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: 12px;
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.agent-item:hover {
  border-color: #ff0048;
  transform: translateX(4px);
}

.agent-item.selected {
  border-color: #ff0048;
  background: rgba(255, 0, 72, 0.1);
}

.agent-color {
  width: 12px;
  height: 100%;
  border-radius: 3px;
  flex-shrink: 0;
}

.agent-info {
  flex: 1;
  min-width: 0;
}

.agent-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
}

.agent-persona {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 4px;
}

.agent-status {
  font-size: 11px;
  color: #6b7280;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.basket-count {
  color: #10b981;
  font-weight: 600;
}

.analytics-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.metric-card {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
}

.metric-label {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

@media (max-width: 1200px) {
  .simulation-content {
    grid-template-columns: 1fr;
  }
}
</style>
