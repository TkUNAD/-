<template>
  <div 
    class="connection-line"
    :class="[`connection-${connection.type}`]"
    :style="lineStyle"
  ></div>
</template>

<script>
export default {
  name: 'ConnectionLine',
  props: {
    connection: {
      type: Object,
      required: true,
      validator: (connection) => {
        return connection.left !== undefined && 
               connection.top !== undefined && 
               (connection.width !== undefined || connection.height !== undefined);
      }
    }
  },
  computed: {
    lineStyle() {
      const { type, left, top, width, height } = this.connection;
      
      if (type === 'horizontal') {
        return {
          left: `${left}px`,
          top: `${top}px`,
          width: `${width}px`,
          height: '2px'
        };
      } else if (type === 'vertical') {
        return {
          left: `${left}px`,
          top: `${top}px`,
          width: '2px',
          height: `${height}px`
        };
      }
      
      return {};
    }
  }
};
</script>

<style scoped>
.connection-line {
  position: absolute;
  background-color: #666;
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.2);
}

.connection-horizontal {
  border-radius: 1px;
}

.connection-vertical {
  border-radius: 1px;
}
</style> 