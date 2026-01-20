<template>
  <div class="store-simulation">
    <div class="page-title">F-02 販促物シミュレーション機能概要</div>
    
    <div class="content-grid">
      <!-- Left Column -->
      <div class="left-column">
        <!-- Simulation Setup -->
        <div class="panel simulation-panel">
          <h3 class="panel-title">販促物配置シミュレーション</h3>
          <p class="panel-subtitle">店舗レイアウトに販促物を配置し、効果をリアルタイムで確認できます。</p>
          
          <div class="promo-items">
            <div 
              v-for="item in promoItems" 
              :key="item.id"
              :class="['promo-item', { active: selectedPromo === item.id }]"
              @click="selectPromo(item.id)"
              draggable="true"
              @dragstart="onDragStart($event, item)"
            >
              <div class="promo-icon">{{ item.icon }}</div>
              <div class="promo-label">{{ item.label }}</div>
            </div>
          </div>
        </div>
        
        <!-- Store Layout -->
        <div class="panel layout-panel">
          <h3 class="panel-title">店舗レイアウト</h3>
          <div 
            class="store-canvas"
            @drop="onDrop"
            @dragover.prevent
            @dragenter.prevent
          >
            <div class="canvas-label">販促物をドラッグ&ドロップして配置してください<br/>（開発中・ランダム配置）</div>
            
            <!-- Placed Items -->
            <div 
              v-for="placed in placedItems" 
              :key="placed.id"
              class="placed-item"
              :style="{ left: placed.x + 'px', top: placed.y + 'px' }"
              @click="removePlacedItem(placed.id)"
            >
              <div class="placed-icon">{{ placed.icon }}</div>
            </div>
          </div>
          
          <div class="layout-actions">
            <button class="btn-secondary" @click="resetLayout">🔄 リセット</button>
            <button class="btn-primary" @click="runSimulation">配置完了</button>
          </div>
        </div>
      </div>
      
      <!-- Center Column -->
      <div class="center-column">
        <!-- Simulation Results -->
        <div class="panel results-panel">
          <h3 class="panel-title">シミュレーション結果</h3>
          
          <div class="metrics-row">
            <div class="metric-card">
              <div class="metric-label">総合店寄り率</div>
              <div class="metric-value">58.7%</div>
              <div class="metric-change positive">+6.4%</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">平均滞在時間</div>
              <div class="metric-value">27.2分</div>
              <div class="metric-change positive">+8.7%</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">購買起点率</div>
              <div class="metric-value">32.5%</div>
              <div class="metric-change positive">+7.8%</div>
            </div>
          </div>
        </div>
        
        <!-- Analysis Graph -->
        <div class="panel graph-panel">
          <h3 class="panel-title">効果分析グラフ</h3>
          
          <div class="graph-tabs">
            <button :class="['tab', { active: activeTab === 'daily' }]" @click="activeTab = 'daily'">日別</button>
            <button :class="['tab', { active: activeTab === 'weekly' }]" @click="activeTab = 'weekly'">週別</button>
            <button :class="['tab', { active: activeTab === 'monthly' }]" @click="activeTab = 'monthly'">月別</button>
          </div>
          
          <div class="bar-chart">
            <div v-for="(value, index) in chartData" :key="index" class="bar-container">
              <div class="bar" :style="{ height: value + '%' }"></div>
              <div class="bar-label">{{ ['月', '火', '水', '木', '金', '土', '日'][index] }}</div>
            </div>
          </div>
        </div>
        
        <!-- Demographics Results -->
        <div class="panel demo-results-panel">
          <h3 class="panel-title">デモグラ効果集</h3>
          
          <div class="demo-tabs">
            <button :class="['demo-tab', { active: selectedDemo === 'z' }]" @click="selectedDemo = 'z'">Z世代</button>
            <button :class="['demo-tab', { active: selectedDemo === 'young' }]" @click="selectedDemo = 'young'">ヤングファミリー</button>
            <button :class="['demo-tab', { active: selectedDemo === 'middle' }]" @click="selectedDemo = 'middle'">ミドルシニア</button>
          </div>
          
          <div class="demo-metrics">
            <div class="demo-metric">
              <div class="demo-metric-label">立ち寄り率</div>
              <div class="demo-progress">
                <div class="demo-progress-bar" style="width: 67.2%"></div>
              </div>
              <div class="demo-metric-value">67.2% <span class="change-positive">+18.7%</span></div>
            </div>
            <div class="demo-metric">
              <div class="demo-metric-label">平均滞在時間</div>
              <div class="demo-progress">
                <div class="demo-progress-bar" style="width: 62.4%"></div>
              </div>
              <div class="demo-metric-value">31.2分 <span class="change-positive">+11.2%</span></div>
            </div>
            <div class="demo-metric">
              <div class="demo-metric-label">購買転換率</div>
              <div class="demo-progress">
                <div class="demo-progress-bar" style="width: 38.5%"></div>
              </div>
              <div class="demo-metric-value">38.5% <span class="change-positive">+9.2%</span></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Right Column -->
      <div class="right-column">
        <!-- A/B Test -->
        <div class="panel ab-panel">
          <h3 class="panel-title">A/B比較分析</h3>
          <div class="ab-options">
            <button class="ab-option active">
              <div class="ab-icon">⭐</div>
              <div class="ab-label">Aパターン</div>
              <div class="ab-value">立ち寄り率<br/>54.3%</div>
            </button>
            <button class="ab-option">
              <div class="ab-icon">💎</div>
              <div class="ab-label">Bパターン</div>
              <div class="ab-value">立ち寄り率<br/>48.9%</div>
            </button>
          </div>
          <div class="ab-recommendation">
            Aパターンの方が+5.4%優位<br/>
            エンド陳列の方が訴求力が高い傾向
          </div>
        </div>
        
        <!-- Report -->
        <div class="panel report-panel">
          <button class="btn-report">📊 レポート保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StoreLayoutSimulation',
  data() {
    return {
      promoItems: [
        { id: 'endcap', icon: '⭐', label: 'エンド店頭' },
        { id: 'fridge', icon: '❄️', label: '冷蔵什器' },
        { id: 'freezer', icon: '🧊', label: '冷凍什器' },
        { id: 'wagon', icon: '🛒', label: 'ワゴン' },
        { id: 'pop', icon: '📢', label: 'POP' }
      ],
      selectedPromo: null,
      placedItems: [],
      activeTab: 'weekly',
      selectedDemo: 'z',
      chartData: [60, 65, 62, 68, 75, 78, 72]
    }
  },
  methods: {
    selectPromo(id) {
      this.selectedPromo = id
    },
    onDragStart(event, item) {
      event.dataTransfer.effectAllowed = 'copy'
      event.dataTransfer.setData('item', JSON.stringify(item))
    },
    onDrop(event) {
      event.preventDefault()
      const item = JSON.parse(event.dataTransfer.getData('item'))
      const rect = event.currentTarget.getBoundingClientRect()
      const x = event.clientX - rect.left - 20
      const y = event.clientY - rect.top - 20
      
      this.placedItems.push({
        id: Date.now(),
        icon: item.icon,
        label: item.label,
        x: Math.max(0, Math.min(x, rect.width - 40)),
        y: Math.max(0, Math.min(y, rect.height - 40))
      })
    },
    removePlacedItem(id) {
      this.placedItems = this.placedItems.filter(item => item.id !== id)
    },
    resetLayout() {
      this.placedItems = []
      this.selectedPromo = null
    },
    runSimulation() {
      alert('シミュレーションを実行しました！\n配置された販促物の効果を分析中...')
      // Simulate random changes in metrics
      this.chartData = this.chartData.map(() => Math.floor(Math.random() * 40) + 50)
    }
  }
}
</script>

<style scoped>
.store-simulation {
  padding: 20px;
  background: #0f1419;
  min-height: 100vh;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #1e2837 0%, #1a1f2e 100%);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.content-grid {
  display: grid;
  grid-template-columns: 380px 1fr 300px;
  gap: 16px;
}

.panel {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
}

.panel-subtitle {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 16px;
  line-height: 1.5;
}

/* Promo Items */
.promo-items {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.promo-item {
  flex: 1;
  min-width: 60px;
  background: #252d3d;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px 8px;
  text-align: center;
  cursor: move;
  transition: all 0.2s;
}

.promo-item:hover {
  border-color: #ff0048;
  transform: scale(1.05);
}

.promo-item.active {
  border-color: #ff0048;
  background: rgba(255, 0, 72, 0.2);
}

.promo-icon {
  font-size: 28px;
  margin-bottom: 6px;
}

.promo-label {
  font-size: 10px;
  color: #9ca3af;
  font-weight: 500;
}

/* Store Canvas */
.store-canvas {
  position: relative;
  width: 100%;
  height: 280px;
  background: #252d3d;
  border: 2px dashed rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  margin-bottom: 16px;
  overflow: hidden;
}

.canvas-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 12px;
  color: #6b7280;
  text-align: center;
  line-height: 1.6;
  pointer-events: none;
}

.placed-item {
  position: absolute;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(255, 0, 72, 0.4);
}

.placed-item:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(255, 0, 72, 0.6);
}

.placed-icon {
  font-size: 20px;
}

.layout-actions {
  display: flex;
  gap: 12px;
}

.btn-secondary {
  flex: 1;
  padding: 10px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #9ca3af;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  border-color: #ff0048;
  color: #fff;
}

.btn-primary {
  flex: 2;
  padding: 10px;
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  border: none;
  border-radius: 6px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(255, 0, 72, 0.4);
}

/* Metrics */
.metrics-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.metric-card {
  background: #252d3d;
  padding: 16px;
  border-radius: 6px;
  text-align: center;
}

.metric-label {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}

.metric-change {
  font-size: 12px;
  font-weight: 600;
}

.metric-change.positive {
  color: #10b981;
}

/* Graph */
.graph-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.tab {
  flex: 1;
  padding: 8px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: #9ca3af;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.tab:hover {
  border-color: #ff0048;
  color: #fff;
}

.tab.active {
  background: #ff0048;
  border-color: #ff0048;
  color: #fff;
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 150px;
  gap: 8px;
  padding: 12px;
  background: #252d3d;
  border-radius: 6px;
}

.bar-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.bar {
  width: 100%;
  background: linear-gradient(to top, #ff0048, #ff4080);
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
  margin-top: auto;
}

.bar-label {
  margin-top: 8px;
  font-size: 10px;
  color: #9ca3af;
}

/* Demographics */
.demo-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.demo-tab {
  flex: 1;
  padding: 8px 12px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: #9ca3af;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s;
}

.demo-tab:hover {
  border-color: #ff0048;
  color: #fff;
}

.demo-tab.active {
  background: rgba(255, 0, 72, 0.2);
  border-color: #ff0048;
  color: #fff;
}

.demo-metrics {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.demo-metric {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.demo-metric-label {
  font-size: 12px;
  color: #9ca3af;
}

.demo-progress {
  width: 100%;
  height: 8px;
  background: #252d3d;
  border-radius: 4px;
  overflow: hidden;
}

.demo-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff0048, #ff4080);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.demo-metric-value {
  font-size: 13px;
  color: #fff;
  font-weight: 600;
}

.change-positive {
  color: #10b981;
  font-size: 11px;
  margin-left: 8px;
}

/* A/B Test */
.ab-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.ab-option {
  background: #252d3d;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: 16px 12px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
}

.ab-option:hover {
  border-color: #ff0048;
}

.ab-option.active {
  border-color: #ff0048;
  background: rgba(255, 0, 72, 0.2);
}

.ab-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.ab-label {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 8px;
}

.ab-value {
  font-size: 11px;
  color: #fff;
  font-weight: 600;
  line-height: 1.4;
}

.ab-recommendation {
  padding: 12px;
  background: rgba(255, 0, 72, 0.1);
  border: 1px solid rgba(255, 0, 72, 0.3);
  border-radius: 6px;
  font-size: 11px;
  color: #ff4080;
  line-height: 1.5;
  text-align: center;
}

.btn-report {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  border: none;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-report:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(255, 0, 72, 0.4);
}

@media (max-width: 1400px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
