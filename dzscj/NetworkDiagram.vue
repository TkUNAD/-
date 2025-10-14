<template>
  <div class="network-diagram-container">
    <div class="diagram-controls">
      <button @click="zoomIn" class="control-btn">+</button>
      <button @click="zoomOut" class="control-btn">-</button>
      <button @click="resetZoom" class="control-btn">重置</button>
      <span class="scale-info">缩放: {{ (scale * 100).toFixed(0) }}%</span>
    </div>
    
    <div 
      class="diagram-wrapper"
      @wheel="handleWheel"
      @mousedown="startDrag"
      @mousemove="onDrag"
      @mouseup="stopDrag"
      @mouseleave="stopDrag"
    >
      <div 
        id="container" 
        :style="{ 
          width: `${width}px`, 
          height: `${height}px`, 
          transform: `scale(${scale}) translate(${position.x}px, ${position.y}px)`,
          transformOrigin: '0 0'
        }"
      >
        <!-- 节点组件 -->
        <node-element 
          v-for="(node, index) in nodes" 
          :key="`node-${index}`"
          :node="node"
          @click="handleNodeClick(node, index)"
        />
        
        <!-- 连接线组件 -->
        <connection-line
          v-for="(connection, index) in connections"
          :key="`connection-${index}`"
          :connection="connection"
        />
      </div>
    </div>
    
    <div v-if="nodes.length === 0" class="no-data">
      <p>暂无对阵图数据</p>
    </div>
  </div>
</template>

<script>
import NodeElement from './components/NodeElement.vue';
import ConnectionLine from './components/ConnectionLine.vue';

export default {
  name: 'NetworkDiagram',
  components: {
    NodeElement,
    ConnectionLine
  },
  props: {
    width: {
      type: Number,
      default: 2307
    },
    height: {
      type: Number,
      default: 1239
    },
    scale: {
      type: Number,
      default: 1
    },
    // 可以从父组件传入节点和连接数据
    initialNodes: {
      type: Array,
      default: () => []
    },
    initialConnections: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      nodes: [],
      connections: [],
      internalScale: 1,
      position: { x: 0, y: 0 },
      isDragging: false,
      dragStart: { x: 0, y: 0 },
      lastPosition: { x: 0, y: 0 }
    };
  },
  created() {
    // 如果没有传入数据，则使用默认数据
    this.nodes = this.initialNodes.length ? this.initialNodes : this.getDefaultNodes();
    this.connections = this.initialConnections.length ? this.initialConnections : this.getDefaultConnections();
    this.internalScale = this.scale;
    console.log('NetworkDiagram created with nodes:', this.nodes);
    console.log('NetworkDiagram created with connections:', this.connections);
  },
  watch: {
    initialNodes: {
      handler(newNodes) {
        console.log('initialNodes changed:', newNodes);
        if (newNodes && newNodes.length > 0) {
          this.nodes = newNodes;
        }
      },
      deep: true
    },
    initialConnections: {
      handler(newConnections) {
        console.log('initialConnections changed:', newConnections);
        if (newConnections && newConnections.length > 0) {
          this.connections = newConnections;
        }
      },
      deep: true
    }
  },
  methods: {
    handleNodeClick(node, index) {
      console.log('Node clicked:', node);
      this.$emit('node-click', { node, index });
    },
    
    // 默认节点数据 - 从原HTML转换而来
    getDefaultNodes() {
      return [
        // 垂直节点 (40x90)
        { id: 'v1', type: 'vertical', left: 210, top: 500, width: 40, height: 90, label: '选手1\nvs\n选手2' },
        { id: 'v2', type: 'vertical', left: 264, top: 500, width: 40, height: 90, label: '选手3\nvs\n选手4' },
        { id: 'v3', type: 'vertical', left: 318, top: 500, width: 40, height: 90, label: '选手5\nvs\n选手6' },
        { id: 'v4', type: 'vertical', left: 372, top: 500, width: 40, height: 90, label: '选手7\nvs\n选手8' },
        
        // 水平节点 (94x38)
        { id: 'h1', type: 'horizontal', left: 209, top: 436, width: 94, height: 38, label: '选手1 vs 选手3' },
        { id: 'h2', type: 'horizontal', left: 264, top: 372, width: 94, height: 38, label: '选手1 vs 选手7' },
        { id: 'h3', type: 'horizontal', left: 210, top: 616, width: 94, height: 38, label: '决赛' },
      ];
    },
    
    // 默认连接数据 - 从原HTML转换而来
    getDefaultConnections() {
      return [
        // 垂直连接线
        { id: 'c1', type: 'vertical', left: 256, top: 603, height: 13 },
        { id: 'c2', type: 'vertical', left: 283, top: 590, height: 13 },
        { id: 'c3', type: 'vertical', left: 364, top: 603, height: 13 },
        { id: 'c4', type: 'vertical', left: 338, top: 590, height: 13 },
        { id: 'c5', type: 'vertical', left: 391, top: 590, height: 13 },
        
        // 水平连接线
        { id: 'c6', type: 'horizontal', left: 230, top: 602, width: 53 },
        { id: 'c7', type: 'horizontal', left: 338, top: 602, width: 53 },
        { id: 'c8', type: 'horizontal', left: 446, top: 602, width: 53 },
      ];
    },
    
    // 缩放和拖动功能
    zoomIn() {
      this.internalScale = Math.min(this.internalScale + 0.1, 2);
    },
    
    zoomOut() {
      this.internalScale = Math.max(this.internalScale - 0.1, 0.5);
    },
    
    resetZoom() {
      this.internalScale = 1;
      this.position = { x: 0, y: 0 };
    },
    
    handleWheel(e) {
      e.preventDefault();
      
      const delta = -Math.sign(e.deltaY) * 0.1;
      this.internalScale = Math.max(0.5, Math.min(2, this.internalScale + delta));
    },
    
    startDrag(e) {
      this.isDragging = true;
      this.dragStart.x = e.clientX;
      this.dragStart.y = e.clientY;
      this.lastPosition.x = this.position.x;
      this.lastPosition.y = this.position.y;
    },
    
    onDrag(e) {
      if (!this.isDragging) return;
      
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      
      this.position.x = this.lastPosition.x + dx / this.internalScale;
      this.position.y = this.lastPosition.y + dy / this.internalScale;
    },
    
    stopDrag() {
      this.isDragging = false;
    }
  },
  computed: {
    effectiveScale() {
      return this.internalScale;
    }
  }
};
</script>

<style scoped>
.network-diagram-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #ffffff;
}

.diagram-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
}

.diagram-wrapper:active {
  cursor: grabbing;
}

#container {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  display: block;
}

.diagram-controls {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;
  display: flex;
  gap: 5px;
  background-color: rgba(255, 255, 255, 0.8);
  padding: 5px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.control-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid #ccc;
  background-color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.control-btn:hover {
  background-color: #f0f0f0;
}

.scale-info {
  display: flex;
  align-items: center;
  margin-left: 5px;
  font-size: 12px;
  color: #666;
}

.no-data {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #999;
  font-size: 16px;
}
</style> 