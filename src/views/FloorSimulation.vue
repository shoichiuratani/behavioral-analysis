<template>
  <div class="floor-simulation">
    <div class="page-title">F-03 売場配置シミュレーション機能概要</div>
    
    <div class="content-layout">
      <div class="description-panel">
        <h3>大画面でのレイアウト編集と効果測定</h3>
        <p>PCの大画面を活かした売場レイアウト編集と効果測定が可能です。マウス操作で直感的に編集でき、リアルタイムでのシミュレーション結果表示・視覚の分析データを一目で把握できるダッシュボードを実現しました。</p>
        
        <div class="features">
          <div class="feature-item">
            <div class="feature-icon">🖥️</div>
            <div>
              <h4>大画面レイアウト編集</h4>
              <p>高精度な店舗図面表示とマルチウィンドウ操作で効率的編集が可能</p>
            </div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">🎮</div>
            <div>
              <h4>マウス操作の直観化</h4>
              <p>ドラッグ&ドロップとクリック操作でほぼ直観性を実現</p>
            </div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">📊</div>
            <div>
              <h4>マルチパネル分析ビュー</h4>
              <p>複数の分析指標を同時表示。レイアウト・グラフ・データテーブルの連動表示</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mockup-panel">
        <div class="mockup-image">
          <div class="mockup-placeholder">
            <div class="mockup-header">
              <div class="header-section">
                <span class="logo">LOTTE Analytics</span>
              </div>
              <div class="header-center">
                <span>売場配置シミュレーション</span>
              </div>
              <div class="header-right">
                <button class="btn-icon">▶️ 実行</button>
                <button class="btn-icon">🔍 検索</button>
              </div>
            </div>
            
            <div class="mockup-content">
              <div class="sidebar-mini">
                <div class="menu-mini">📊</div>
                <div class="menu-mini active">🎯</div>
                <div class="menu-mini">📈</div>
                <div class="menu-mini">⚙️</div>
              </div>
              
              <div class="main-area">
                <div class="canvas-area">
                  <div class="canvas-grid">
                    <div class="zone" v-for="n in 12" :key="n"></div>
                  </div>
                  <div class="canvas-info">
                    入口 ← クリック & ドラッグで移動<br/>
                    菓子売場：+7.5%<br/>
                    ペット売場：-3.2%
                  </div>
                </div>
                
                <div class="analytics-sidebar">
                  <div class="stat-box">
                    <span class="stat-label">立ち寄り率予測</span>
                    <span class="stat-value green">⬆️ +7.5%</span>
                  </div>
                  <div class="stat-box">
                    <span class="stat-label">菓子売場</span>
                    <span class="stat-value green">+7.5%</span>
                  </div>
                  <div class="stat-box">
                    <span class="stat-label">ペット売場</span>
                    <span class="stat-value red">-3.2%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="note">
          ⚠️ データ連携用APIの提供は、社内システムやBI ツールと一般的な実装可能
        </div>
      </div>
    </div>
    
    <div class="demo-link">
      <button @click="$router.push('/heatmap')" class="btn-demo">
        🔥 ヒートマップ分析デモを見る
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FloorSimulation'
}
</script>

<style scoped>
.floor-simulation {
  padding: 32px;
  background: #0f1419;
  min-height: 100vh;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 32px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #1e2837 0%, #1a1f2e 100%);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.content-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-bottom: 32px;
}

.description-panel {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 32px;
}

.description-panel h3 {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
}

.description-panel p {
  font-size: 14px;
  color: #9ca3af;
  line-height: 1.8;
  margin-bottom: 32px;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.feature-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.feature-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.feature-item h4 {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
}

.feature-item p {
  font-size: 13px;
  color: #9ca3af;
  line-height: 1.6;
  margin: 0;
}

.mockup-panel {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 24px;
}

.mockup-image {
  margin-bottom: 16px;
}

.mockup-placeholder {
  background: #0f1419;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.mockup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #1a1f2e;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  font-size: 14px;
  font-weight: 700;
  color: #ff0048;
}

.header-center {
  font-size: 13px;
  color: #fff;
  font-weight: 500;
}

.header-right {
  display: flex;
  gap: 8px;
}

.btn-icon {
  padding: 6px 12px;
  background: #252d3d;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: #9ca3af;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-icon:hover {
  border-color: #ff0048;
  color: #fff;
}

.mockup-content {
  display: flex;
  height: 400px;
}

.sidebar-mini {
  width: 60px;
  background: #1a1f2e;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 8px;
}

.menu-mini {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  border-radius: 8px;
  background: #252d3d;
  cursor: pointer;
  transition: all 0.2s;
}

.menu-mini:hover {
  background: rgba(255, 0, 72, 0.2);
}

.menu-mini.active {
  background: rgba(255, 0, 72, 0.3);
  border: 2px solid #ff0048;
}

.main-area {
  flex: 1;
  display: flex;
}

.canvas-area {
  flex: 1;
  position: relative;
  background: #0a0e13;
  padding: 20px;
}

.canvas-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 8px;
  height: 280px;
}

.zone {
  background: linear-gradient(135deg, #1a1f2e 0%, #252d3d 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.zone:hover {
  border-color: #ff0048;
  transform: scale(1.02);
}

.canvas-info {
  position: absolute;
  bottom: 20px;
  left: 20px;
  font-size: 11px;
  color: #6b7280;
  line-height: 1.6;
  background: rgba(0, 0, 0, 0.6);
  padding: 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.analytics-sidebar {
  width: 180px;
  background: #1a1f2e;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-box {
  background: #252d3d;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-label {
  display: block;
  font-size: 10px;
  color: #9ca3af;
  margin-bottom: 6px;
}

.stat-value {
  display: block;
  font-size: 14px;
  font-weight: 700;
}

.stat-value.green {
  color: #10b981;
}

.stat-value.red {
  color: #ef4444;
}

.note {
  font-size: 12px;
  color: #9ca3af;
  padding: 12px;
  background: rgba(255, 152, 0, 0.1);
  border: 1px solid rgba(255, 152, 0, 0.3);
  border-radius: 6px;
  line-height: 1.6;
}

.demo-link {
  text-align: center;
}

.btn-demo {
  padding: 16px 40px;
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 16px rgba(255, 0, 72, 0.3);
}

.btn-demo:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 0, 72, 0.5);
}

@media (max-width: 1200px) {
  .content-layout {
    grid-template-columns: 1fr;
  }
}
</style>
