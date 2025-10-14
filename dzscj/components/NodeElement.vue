<template>
  <div 
    class="node-element"
    :class="[`node-type-${node.type}`, { 'has-winner': node.matchData && node.matchData.winnerId }]"
    :style="{
      width: `${node.width}px`,
      height: `${node.height}px`,
      left: `${node.left}px`,
      top: `${node.top}px`,
    }"
    @click="$emit('click')"
  >
    <div v-if="node.label" class="node-label">
      <template v-if="node.type === 'vertical'">
        <div v-for="(line, index) in labelLines" :key="index" class="label-line">{{ line }}</div>
      </template>
      <template v-else>
        {{ node.label }}
      </template>
    </div>
    
    <!-- 如果有比赛数据，显示更多详情 -->
    <div v-if="node.matchData" class="match-info">
      <div v-if="node.matchData.score1 !== undefined && node.matchData.score2 !== undefined" class="match-score">
        {{ node.matchData.score1 }}-{{ node.matchData.score2 }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NodeElement',
  props: {
    node: {
      type: Object,
      required: true,
      validator: (node) => {
        return node.left !== undefined && 
               node.top !== undefined && 
               node.width !== undefined && 
               node.height !== undefined;
      }
    }
  },
  computed: {
    labelLines() {
      if (!this.node.label) return [];
      return this.node.label.split('\n');
    }
  }
};
</script>

<style scoped>
.node-element {
  position: absolute;
  background-color: #D9D9D9;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease;
  user-select: none;
  box-sizing: border-box;
  border: 1px solid #c0c0c0;
  border-radius: 3px;
  overflow: hidden;
  padding: 2px;
}

.node-element:hover {
  background-color: #c0c0c0;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.2);
}

.node-element.active {
  background-color: #a0a0a0;
}

.node-type-vertical {
  flex-direction: column;
  justify-content: space-around;
}

.node-type-horizontal {
  flex-direction: row;
  justify-content: center;
}

.node-label {
  font-size: 12px;
  font-weight: bold;
  color: #333;
  text-align: center;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.label-line {
  margin: 2px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.match-info {
  position: absolute;
  bottom: 2px;
  right: 2px;
  font-size: 10px;
  color: #666;
}

.match-score {
  background-color: rgba(255, 255, 255, 0.7);
  padding: 1px 3px;
  border-radius: 2px;
}

.has-winner {
  border: 2px solid #67c23a;
}
</style> 