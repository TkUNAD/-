# Vue 网络图表组件

这是一个基于Vue的网络图表组件，可用于展示各种网络结构、流程图或组织架构图。组件支持自定义节点和连接线，并提供交互功能。

## 功能特点

- 支持两种类型的节点：水平节点和垂直节点
- 自定义连接线：水平线和垂直线
- 支持缩放功能
- 支持节点点击事件
- 完全可定制的样式
- 响应式设计

## 安装

将组件文件复制到您的Vue项目中：

```
components/
  ├── NodeElement.vue
  └── ConnectionLine.vue
NetworkDiagram.vue
```

## 使用方法

### 基本用法

```vue
<template>
  <div class="container">
    <network-diagram 
      :scale="1"
      @node-click="handleNodeClick"
    />
  </div>
</template>

<script>
import NetworkDiagram from './path/to/NetworkDiagram.vue';

export default {
  components: {
    NetworkDiagram
  },
  methods: {
    handleNodeClick({ node, index }) {
      console.log('节点被点击:', node);
    }
  }
}
</script>
```

### 自定义节点和连接

```vue
<template>
  <network-diagram 
    :initialNodes="customNodes"
    :initialConnections="customConnections"
  />
</template>

<script>
export default {
  data() {
    return {
      customNodes: [
        { 
          id: 'node1', 
          type: 'horizontal', 
          left: 100, 
          top: 100, 
          width: 94, 
          height: 38, 
          label: '节点1' 
        },
        // 更多节点...
      ],
      customConnections: [
        { 
          id: 'conn1', 
          type: 'horizontal', 
          left: 100, 
          top: 150, 
          width: 100 
        },
        // 更多连接线...
      ]
    };
  }
}
</script>
```

## 组件属性

### NetworkDiagram.vue

| 属性 | 类型 | 默认值 | 描述 |
|------|------|-------|------|
| width | Number | 2307 | 图表宽度 |
| height | Number | 1239 | 图表高度 |
| scale | Number | 1 | 缩放比例 |
| initialNodes | Array | [] | 初始节点数据 |
| initialConnections | Array | [] | 初始连接线数据 |

### 节点对象属性

| 属性 | 类型 | 描述 |
|------|------|------|
| id | String | 节点唯一标识 |
| type | String | 节点类型，'horizontal' 或 'vertical' |
| left | Number | 左侧位置 |
| top | Number | 顶部位置 |
| width | Number | 宽度 |
| height | Number | 高度 |
| label | String | 节点标签文本 |

### 连接线对象属性

| 属性 | 类型 | 描述 |
|------|------|------|
| id | String | 连接线唯一标识 |
| type | String | 连接线类型，'horizontal' 或 'vertical' |
| left | Number | 左侧位置 |
| top | Number | 顶部位置 |
| width | Number | 宽度 (仅水平线) |
| height | Number | 高度 (仅垂直线) |

## 事件

| 事件名 | 参数 | 描述 |
|-------|------|------|
| node-click | { node, index } | 节点被点击时触发 |

## 自定义样式

您可以通过修改组件中的CSS来自定义节点和连接线的样式。

## 许可证

MIT 