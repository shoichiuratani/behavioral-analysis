<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>ダッシュボード</h2>
      <p>システム概要と主要な分析結果を表示します</p>
    </div>
    
    <div class="cards-grid">
      <div class="card">
        <div class="card-icon">👥</div>
        <div class="card-content">
          <h3>顧客動線シミュレーション</h3>
          <p>20名のエージェントがリアルタイムで店内を移動</p>
          <button @click="$router.push('/agent-simulation')" class="card-button">開く</button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon">🏪</div>
        <div class="card-content">
          <h3>店内映像分析</h3>
          <p>店舗レイアウトと顧客動線を分析</p>
          <button @click="$router.push('/store-simulation')" class="card-button">開く</button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon">🎯</div>
        <div class="card-content">
          <h3>販促効果分析</h3>
          <p>販促物の配置と効果をシミュレーション</p>
          <button @click="$router.push('/floor-simulation')" class="card-button">開く</button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon">🔥</div>
        <div class="card-content">
          <h3>ヒートマップ分析</h3>
          <p>店内動線と購買行動のヒートマップ</p>
          <button @click="$router.push('/heatmap')" class="card-button">開く</button>
        </div>
      </div>
    </div>
    
    <div class="info-section">
      <h3>システムについて</h3>
      <p>このシステムは、認知心理学に基づく購買意思決定分析を提供します。</p>
      <ul>
        <li>System1（直観・生理的反応）とSystem2（熟考・理論的反応）のフレームワークを活用</li>
        <li>リアルタイムでの販促効果シミュレーション</li>
        <li>デモグラフィック別の効果分析</li>
        <li>A/Bテスト機能による最適化支援</li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Dashboard'
}
</script>

<style scoped>
.dashboard {
  padding: 32px;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h2 {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #fff;
}

.page-header p {
  font-size: 14px;
  color: #9ca3af;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.card {
  background: linear-gradient(135deg, #1e2837 0%, #1a1f2e 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  gap: 20px;
  align-items: flex-start;
  transition: all 0.3s;
}

.card:hover {
  border-color: rgba(255, 0, 72, 0.5);
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(255, 0, 72, 0.2);
}

.card-icon {
  font-size: 48px;
  flex-shrink: 0;
}

.card-content {
  flex: 1;
}

.card-content h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #fff;
}

.card-content p {
  font-size: 14px;
  color: #9ca3af;
  margin-bottom: 16px;
}

.card-button {
  background: linear-gradient(135deg, #ff0048 0%, #cc0038 100%);
  color: #fff;
  border: none;
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.card-button:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 0, 72, 0.4);
}

.info-section {
  background: #1a1f2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 24px;
}

.info-section h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #fff;
}

.info-section p {
  font-size: 14px;
  color: #9ca3af;
  margin-bottom: 16px;
  line-height: 1.6;
}

.info-section ul {
  list-style: none;
  padding: 0;
}

.info-section li {
  font-size: 14px;
  color: #9ca3af;
  padding: 8px 0;
  padding-left: 24px;
  position: relative;
  line-height: 1.6;
}

.info-section li::before {
  content: "✓";
  position: absolute;
  left: 0;
  color: #ff0048;
  font-weight: bold;
}
</style>
