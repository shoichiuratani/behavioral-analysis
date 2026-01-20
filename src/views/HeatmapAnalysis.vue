<template>
  <div class="heatmap-analysis">
    <div class="top-bar">
      <div class="page-title-section">
        <h2 class="page-title">店内ヒートマップ分析</h2>
      </div>
      <div class="controls">
        <select class="control-select">
          <option>デモグラフィック: Z世代</option>
          <option>デモグラフィック: ヤングファミリー</option>
          <option>デモグラフィック: ミドルシニア</option>
          <option>デモグラフィック: 全体</option>
        </select>
        <div class="comparison-toggle">
          <span>比較対象:</span>
          <button class="toggle-btn active">なし</button>
          <button class="toggle-btn">前回比較</button>
        </div>
        <button class="btn-output">📄 レポート出力</button>
      </div>
    </div>
    
    <div class="main-layout">
      <aside class="analysis-sidebar">
        <nav class="analysis-nav">
          <div class="nav-title">ナビゲーション</div>
          <button class="nav-btn">🏠 ダッシュボード</button>
          <button class="nav-btn">🎯 選択シミュレーション</button>
          <button class="nav-btn active">🔥 ヒートマップ分析</button>
          <button class="nav-btn">📊 販促物効果分析</button>
          <button class="nav-btn">📍 売場配置分析</button>
          <button class="nav-btn">⚙️ 設定</button>
        </nav>
        
        <div class="recent-analysis">
          <div class="nav-title">最近の分析</div>
          <div class="analysis-item">
            <span>📅</span>
            <div>
              <div class="analysis-date">8月2日世代購買行動分析</div>
              <div class="analysis-detail">新商品導入効果測定</div>
              <div class="analysis-detail">季節商品比較レポート</div>
            </div>
          </div>
        </div>
      </aside>
      
      <main class="content-area">
        <div class="view-tabs">
          <button :class="['view-tab', { active: activeView === 'heatmap' }]" @click="activeView = 'heatmap'">
            🔥 ヒートマップ
          </button>
          <button :class="['view-tab', { active: activeView === 'plot' }]" @click="activeView = 'plot'">
            📊 プロット
          </button>
          <button :class="['view-tab', { active: activeView === '3d' }]" @click="activeView = '3d'">
            🎨 3Dビュー
          </button>
          <div class="zoom-control">
            <button class="zoom-btn">➖</button>
            <span class="zoom-level">100%</span>
            <button class="zoom-btn">➕</button>
          </div>
        </div>
        
        <div class="heatmap-container">
          <div class="heatmap-canvas" @mousemove="updateHover" @mouseleave="hoverData = null">
            <div class="store-entrance">入口</div>
            
            <!-- Heatmap visualization -->
            <div class="heat-zones">
              <div v-for="(zone, index) in heatZones" :key="index" 
                   class="heat-zone"
                   :style="getZoneStyle(zone)"
                   @mouseenter="showZoneInfo(zone)">
                <div class="zone-label">{{ zone.label }}</div>
              </div>
            </div>
            
            <!-- Hover tooltip -->
            <div v-if="hoverData" class="heat-tooltip" :style="tooltipStyle">
              <div class="tooltip-title">{{ hoverData.name }}</div>
              <div class="tooltip-stat">立ち寄り率: {{ hoverData.rate }}%</div>
              <div class="tooltip-stat">平均滞在: {{ hoverData.time }}秒</div>
            </div>
          </div>
          
          <div class="legend">
            <div class="legend-title">立ち寄り率</div>
            <div class="legend-gradient">
              <div class="legend-bar"></div>
              <div class="legend-labels">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="metrics-bottom">
          <div class="metric-section">
            <h4>菓子売場（正規エリア詳細）</h4>
            <div class="metrics-grid">
              <div class="metric-item">
                <div class="metric-label">立ち寄り率</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 78.3%"></div>
                </div>
                <div class="metric-value">78.3% <span class="metric-change">+12.5%</span></div>
              </div>
              <div class="metric-item">
                <div class="metric-label">平均滞在時間</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 65%"></div>
                </div>
                <div class="metric-value">45秒 <span class="metric-change">+18秒</span></div>
              </div>
              <div class="metric-item">
                <div class="metric-label">購買率</div>
                <div class="metric-bar">
                  <div class="metric-fill red" style="width: 34%"></div>
                </div>
                <div class="metric-value">34.2% <span class="metric-change negative">-3.2%</span></div>
              </div>
              <div class="metric-item">
                <div class="metric-label">平均購買額</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 56.8%"></div>
                </div>
                <div class="metric-value">¥1,245 <span class="metric-change">+¥168</span></div>
              </div>
              <div class="metric-item">
                <div class="metric-label">同時訪問率</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: 56.8%"></div>
                </div>
                <div class="metric-value">56.8% <span class="metric-change">±0%</span></div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <aside class="info-sidebar">
        <div class="info-panel">
          <div class="info-header">
            <span class="view-icon">👁️</span>
            <span>表示</span>
          </div>
          <div class="info-content">
            <div class="info-label">店舗レイアウト</div>
            <div class="info-label">ヒートマップ</div>
            <div class="info-label">導線プロット</div>
            <div class="info-label">POIデータ</div>
          </div>
        </div>
        
        <div class="info-panel">
          <div class="info-header">
            <span class="view-icon">📊</span>
            <span>販促物配置</span>
          </div>
          <div class="info-content">
            <button class="info-btn">前回比較</button>
          </div>
        </div>
        
        <div class="info-panel">
          <div class="info-header">
            <span class="view-icon">🔧</span>
            <span>度調整</span>
          </div>
          <div class="slider-control">
            <input type="range" min="0" max="100" v-model="intensity" class="slider">
            <div class="slider-value">{{ intensity }}%</div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HeatmapAnalysis',
  data() {
    return {
      activeView: 'heatmap',
      hoverData: null,
      tooltipStyle: {},
      intensity: 75,
      heatZones: [
        { label: '鮮魚', rate: 78.3, time: 45, x: 5, y: 5, intensity: 85, products: ['鮮魚', '冷凍魚', '加工魚'] },
        { label: '冷凍食品', rate: 65.2, time: 38, x: 30, y: 5, intensity: 70, products: ['冷凍惣菜', '冷凍野菜', '冷凍魚'] },
        { label: '惣菜', rate: 82.1, time: 52, x: 55, y: 5, intensity: 90, products: ['惣菜', '揚げ物', '弁当類'] },
        { label: '調味料', rate: 45.3, time: 28, x: 75, y: 5, intensity: 50, products: ['調味料', '砂糖類', '調理油'] },
        
        { label: '野菜', rate: 88.5, time: 68, x: 5, y: 30, intensity: 95, products: ['野菜', '果物', '漬物類'] },
        { label: '冷蔵惣菜', rate: 72.8, time: 42, x: 30, y: 30, intensity: 75, products: ['加工魚', '練物類', '刺身類'] },
        { label: '加工工品', rate: 58.9, time: 35, x: 55, y: 30, intensity: 60, products: ['近工魚', '魚子魚', '加工惣菜'] },
        { label: 'コーヒー豆菓', rate: 48.2, time: 30, x: 75, y: 30, intensity: 52, products: ['豆類', '豆干', 'コーヒー豆菓'] },
        
        { label: '雑貨', rate: 38.7, time: 25, x: 5, y: 55, intensity: 42, products: ['雑貨', '生活用品', '調理器具'] },
        { label: '飲料', rate: 68.3, time: 40, x: 30, y: 55, intensity: 72, products: ['飲料', '有料', 'アイス'] },
        { label: '日用品', rate: 52.4, time: 32, x: 55, y: 55, intensity: 56, products: ['日用品', '日用商品', '日雑類'] },
        { label: '日用雑貨', rate: 42.1, time: 27, x: 75, y: 55, intensity: 46, products: ['日用日', '雑貨類', '備品類'] },
        
        { label: 'カレメ', rate: 35.2, time: 22, x: 5, y: 75, intensity: 38, products: ['主食', '土鍋', 'カレメ'] },
        { label: '飲料', rate: 62.5, time: 36, x: 30, y: 75, intensity: 66, products: ['飲料', 'チューゴー類', 'サッカー類'] },
        { label: '日用パッドトイリート', rate: 48.7, time: 30, x: 55, y: 75, intensity: 52, products: ['パット', 'トイール', '日用品'] },
        { label: '乳味', rate: 55.3, time: 34, x: 75, y: 75, intensity: 58, products: ['乳', '調理', '乳味類'] }
      ]
    }
  },
  methods: {
    getZoneStyle(zone) {
      const intensity = zone.intensity
      let backgroundColor
      
      if (intensity >= 80) {
        backgroundColor = `rgba(255, 0, 72, ${0.6 + intensity / 200})`
      } else if (intensity >= 60) {
        backgroundColor = `rgba(255, 100, 0, ${0.4 + intensity / 250})`
      } else if (intensity >= 40) {
        backgroundColor = `rgba(255, 200, 0, ${0.3 + intensity / 300})`
      } else {
        backgroundColor = `rgba(100, 150, 255, ${0.2 + intensity / 400})`
      }
      
      return {
        left: zone.x + '%',
        top: zone.y + '%',
        backgroundColor,
        width: '20%',
        height: '20%'
      }
    },
    showZoneInfo(zone) {
      this.hoverData = {
        name: zone.label,
        rate: zone.rate,
        time: zone.time
      }
    },
    updateHover(event) {
      if (this.hoverData) {
        this.tooltipStyle = {
          left: event.offsetX + 20 + 'px',
          top: event.offsetY + 20 + 'px'
        }
      }
    }
  }
}
</script>

<style scoped>
.heatmap-analysis {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #0f1419;
}

.top-bar {
  background: #1a1f2e;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

.control-select {
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  padding: 8px 16px;
  font-size: 13px;
  cursor: pointer;
}

.comparison-toggle {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 13px;
  color: #9ca3af;
}

.toggle-btn {
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: #9ca3af;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn:hover {
  border-color: #ff0048;
  color: #fff;
}

.toggle-btn.active {
  background: #ff0048;
  border-color: #ff0048;
  color: #fff;
}

.btn-output {
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  border: none;
  border-radius: 6px;
  color: #fff;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-output:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 0, 72, 0.4);
}

.main-layout {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.analysis-sidebar {
  width: 220px;
  background: #1a1f2e;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  padding: 20px 0;
  overflow-y: auto;
}

.nav-title {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 0 20px 12px;
  margin-top: 20px;
}

.analysis-nav .nav-title:first-child {
  margin-top: 0;
}

.nav-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: none;
  border: none;
  color: #9ca3af;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
}

.nav-btn.active {
  background: linear-gradient(90deg, rgba(255, 0, 72, 0.2) 0%, transparent 100%);
  color: #fff;
  border-left: 3px solid #ff0048;
  padding-left: 17px;
}

.recent-analysis {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.analysis-item {
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  font-size: 12px;
}

.analysis-date {
  color: #fff;
  margin-bottom: 4px;
}

.analysis-detail {
  color: #6b7280;
  font-size: 11px;
  margin-top: 2px;
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: #0f1419;
}

.view-tabs {
  display: flex;
  gap: 8px;
  padding: 16px 20px;
  background: #1a1f2e;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  align-items: center;
}

.view-tab {
  padding: 8px 16px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #9ca3af;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.view-tab:hover {
  border-color: #ff0048;
  color: #fff;
}

.view-tab.active {
  background: rgba(255, 0, 72, 0.2);
  border-color: #ff0048;
  color: #fff;
}

.zoom-control {
  margin-left: auto;
  display: flex;
  gap: 12px;
  align-items: center;
}

.zoom-btn {
  width: 32px;
  height: 32px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: #9ca3af;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.zoom-btn:hover {
  border-color: #ff0048;
  color: #fff;
}

.zoom-level {
  font-size: 13px;
  color: #fff;
  min-width: 50px;
  text-align: center;
}

.heatmap-container {
  padding: 20px;
}

.heatmap-canvas {
  position: relative;
  width: 100%;
  height: 500px;
  background: #1a1f2e;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  margin-bottom: 20px;
  overflow: hidden;
}

.store-entrance {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  background: #ff0048;
  color: #fff;
  padding: 8px 24px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px 8px 0 0;
  z-index: 10;
}

.heat-zones {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 20px;
}

.heat-zone {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.heat-zone:hover {
  border-color: #fff;
  border-width: 2px;
  transform: scale(1.05);
}

.zone-label {
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
}

.heat-tooltip {
  position: absolute;
  background: rgba(0, 0, 0, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  padding: 12px;
  z-index: 100;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.tooltip-title {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 6px;
}

.tooltip-stat {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.legend {
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
}

.legend-title {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
}

.legend-gradient {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-bar {
  height: 12px;
  background: linear-gradient(to right, 
    rgba(100, 150, 255, 0.5), 
    rgba(255, 200, 0, 0.6), 
    rgba(255, 100, 0, 0.7), 
    rgba(255, 0, 72, 0.9));
  border-radius: 6px;
}

.legend-labels {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #9ca3af;
}

.metrics-bottom {
  padding: 0 20px 20px;
}

.metric-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.metric-item {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 16px;
}

.metric-label {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 8px;
}

.metric-bar {
  width: 100%;
  height: 8px;
  background: #252d3d;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.metric-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff0048, #ff4080);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.metric-fill.red {
  background: linear-gradient(90deg, #ef4444, #f87171);
}

.metric-value {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.metric-change {
  font-size: 11px;
  color: #10b981;
  margin-left: 8px;
}

.metric-change.negative {
  color: #ef4444;
}

.info-sidebar {
  width: 200px;
  background: #1a1f2e;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  padding: 20px 16px;
  overflow-y: auto;
}

.info-panel {
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
}

.info-header {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
}

.view-icon {
  font-size: 16px;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-label {
  font-size: 12px;
  color: #9ca3af;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.info-btn {
  width: 100%;
  padding: 8px;
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: #9ca3af;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.info-btn:hover {
  border-color: #ff0048;
  color: #fff;
}

.slider-control {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #1a1f2e;
  outline: none;
  -webkit-appearance: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ff0048;
  cursor: pointer;
}

.slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ff0048;
  cursor: pointer;
  border: none;
}

.slider-value {
  font-size: 12px;
  color: #fff;
  text-align: center;
}
</style>
