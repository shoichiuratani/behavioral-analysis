<template>
  <div ref="reactRoot" style="width: 100%; min-height: 100vh; overflow: auto;"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import React from 'react';
import { createRoot } from 'react-dom/client';
import LotteAnalytics from '../components/react/LotteAnalyticsV3.jsx';

const reactRoot = ref(null);
let root = null;

onMounted(() => {
  if (reactRoot.value) {
    root = createRoot(reactRoot.value);
    
    // Reactコンポーネントをレンダリング
    const ReactApp = React.createElement(LotteAnalytics, {});
    
    root.render(ReactApp);
  }
});

onUnmounted(() => {
  if (root) {
    root.unmount();
  }
});
</script>

<style scoped>
/* スタイルは不要（Reactコンポーネント内でTailwindを使用） */
</style>
