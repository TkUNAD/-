<template>
  <div id="app">
    <div class="controls">
      <button @click="zoomIn">放大</button>
      <button @click="zoomOut">缩小</button>
      <button @click="resetZoom">重置</button>
    </div>
    
    <div class="diagram-container">
      <network-diagram 
        :scale="scale"
        @node-click="handleNodeClick"
      />
    </div>
  </div>
</template>

<script>
import NetworkDiagram from './NetworkDiagram.vue';

export default {
  name: 'App',
  components: {
    NetworkDiagram
  },
  data() {
    return {
      scale: 1,
      selectedNode: null
    };
  },
  methods: {
    zoomIn() {
      this.scale = Math.min(this.scale + 0.1, 2);
    },
    
    zoomOut() {
      this.scale = Math.max(this.scale - 0.1, 0.5);
    },
    
    resetZoom() {
      this.scale = 1;
    },
    
    handleNodeClick({ node, index }) {
      this.selectedNode = node;
      console.log('选中节点:', node);
      
      // 这里可以添加更多交互逻辑
      // 例如显示节点详情、编辑节点等
    }
  }
};
</script>

<style>
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 20px;
}

.controls {
  margin-bottom: 10px;
}

.controls button {
  margin: 0 5px;
  padding: 5px 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.controls button:hover {
  background-color: #45a049;
}

.diagram-container {
  width: 100%;
  height: 80vh;
  border: 1px solid #ccc;
  overflow: auto;
}
</style> 