<template>
  <div ref="reactRoot" style="width: 100%; height: 100vh;"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import React from 'react';
import { createRoot } from 'react-dom/client';
import CustomerFlowSimulation from '../components/react/CustomerFlowSimulation.jsx';

const reactRoot = ref(null);
let root = null;

onMounted(() => {
  if (reactRoot.value) {
    root = createRoot(reactRoot.value);
    
    // Reactコンポーネントをレンダリング
    const ReactApp = React.createElement(CustomerFlowSimulation, {
      selectedDemo: '全体',
      isPlaying: true,
      setIsPlaying: (val) => console.log('Playing:', val)
    });
    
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
/* スタイルは不要（Reactコンポーネント内で定義済み） */
</style>
