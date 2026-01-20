<template>
  <div id="app">
    <header class="app-header">
      <div class="header-left">
        <div class="logo">LOTTE Analytics</div>
      </div>
      <div class="header-center">
        <h1>LOTTE様 顧客購買行動分析システム - アプリUI設計資料</h1>
      </div>
      <div class="header-right">
        <span class="user-icon">👤</span>
        <span class="user-name">山田 太郎</span>
      </div>
    </header>
    
    <div class="app-container">
      <aside class="sidebar">
        <nav class="main-menu">
          <div class="menu-title">メインメニュー</div>
          <router-link to="/dashboard" class="menu-item">
            <span class="icon">📊</span>
            <span>ダッシュボード</span>
          </router-link>
          <router-link to="/lotte-analytics" class="menu-item">
            <span class="icon">🍫</span>
            <span>LOTTE統合分析</span>
          </router-link>
          <router-link to="/agent-simulation" class="menu-item">
            <span class="icon">👥</span>
            <span>顧客動線シミュレーション</span>
          </router-link>
          <router-link to="/real-floor-map" class="menu-item">
            <span class="icon">🗺️</span>
            <span>実フロアマップ分析</span>
          </router-link>
          <router-link to="/react-customer-flow" class="menu-item">
            <span class="icon">🚶</span>
            <span>リアルタイム動線分析</span>
          </router-link>
          <router-link to="/store-simulation" class="menu-item">
            <span class="icon">🏪</span>
            <span>店内映像分析</span>
          </router-link>
          <router-link to="/floor-simulation" class="menu-item active">
            <span class="icon">🎯</span>
            <span>販促効果分析</span>
          </router-link>
          <router-link to="/heatmap" class="menu-item">
            <span class="icon">🔥</span>
            <span>売場配置最適化</span>
          </router-link>
          <div class="menu-item">
            <span class="icon">📋</span>
            <span>レポート</span>
          </div>
        </nav>
        
        <div class="analysis-menu">
          <div class="menu-title">過去の分析</div>
          <div class="menu-item">
            <span class="icon">📄</span>
            <span>新宿店・夏子売場</span>
          </div>
          <div class="menu-item">
            <span class="icon">📄</span>
            <span>池袋店・ドリンク売場</span>
          </div>
        </div>
        
        <div class="version">Version 2.5.0</div>
      </aside>
      
      <main class="main-content">
        <router-view></router-view>
      </main>
    </div>
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Noto Sans JP', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #0f1419;
  color: #fff;
  overflow-x: hidden;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #1a1f2e 0%, #0f1419 100%);
  padding: 12px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.header-left .logo {
  font-size: 18px;
  font-weight: 700;
  color: #ff0048;
  letter-spacing: 1px;
}

.header-center h1 {
  font-size: 16px;
  font-weight: 500;
  color: #fff;
  text-align: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-icon {
  font-size: 20px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

.app-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  background: #1a1f2e;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  padding: 20px 0;
  overflow-y: auto;
}

.menu-title {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 0 20px 12px;
  margin-top: 20px;
}

.main-menu .menu-title:first-child {
  margin-top: 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  color: #9ca3af;
  text-decoration: none;
  transition: all 0.2s;
  cursor: pointer;
  font-size: 14px;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
}

.menu-item.active,
.menu-item.router-link-active {
  background: linear-gradient(90deg, rgba(255, 0, 72, 0.2) 0%, transparent 100%);
  color: #fff;
  border-left: 3px solid #ff0048;
  padding-left: 17px;
}

.menu-item .icon {
  font-size: 18px;
  width: 24px;
  text-align: center;
}

.analysis-menu {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.version {
  padding: 20px;
  font-size: 12px;
  color: #6b7280;
  text-align: center;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  background: #0f1419;
}

/* Scrollbar styles */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #1a1f2e;
}

::-webkit-scrollbar-thumb {
  background: #374151;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4b5563;
}
</style>
