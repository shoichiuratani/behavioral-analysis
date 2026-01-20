<template>
  <div ref="reactRoot" class="w-full h-full"></div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { createRoot } from 'react-dom/client';
import React from 'react';
import RealFloorMapSimulation from '../components/react/RealFloorMapSimulation.jsx';

const reactRoot = ref(null);
let root = null;

onMounted(() => {
  if (reactRoot.value) {
    root = createRoot(reactRoot.value);
    root.render(React.createElement(RealFloorMapSimulation, {}));
  }
});

onBeforeUnmount(() => {
  if (root) {
    root.unmount();
  }
});
</script>

<style scoped>
/* Vueコンポーネントのスタイル */
</style>
