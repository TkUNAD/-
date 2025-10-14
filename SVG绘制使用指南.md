# JavaScript SVG 动态绘制使用指南

## 🎯 当前状态
- ✅ 项目正在运行：http://localhost:5173
- ✅ 连接线已自动绘制
- ✅ 控制台有详细日志输出

## 📋 使用方法

### 方法1：查看现有效果
1. 打开浏览器访问 http://localhost:5173
2. 按 F12 打开开发者工具
3. 查看 Console 标签页的详细日志
4. 观察页面上的连接线和调试元素

### 方法2：修改现有连接线

#### 2.1 清除所有连接线
在 `createConnectionLines()` 函数中，只需要保留：
```javascript
const connectionLinesContainer = document.querySelector('.connection-lines');
connectionLinesContainer.innerHTML = '';
```

#### 2.2 添加自定义连接线
在 `createConnectionLines()` 函数中添加：

```javascript
// 创建 SVG 容器
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
svg.style.width = '100%';
svg.style.height = '100%';
svg.style.position = 'absolute';
svg.style.pointerEvents = 'none';

// 绘制函数
const drawLine = (x1, y1, x2, y2, color = '#ccc', strokeWidth = 1) => {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);
  line.setAttribute('stroke', color);
  line.setAttribute('stroke-width', strokeWidth);
  svg.appendChild(line);
};

// 获取元素位置
const getElementCenter = (selector) => {
  const element = document.querySelector(selector);
  if (!element) return null;
  
  const rect = element.getBoundingClientRect();
  const containerRect = document.querySelector('.connection-lines').getBoundingClientRect();
  
  return {
    x: rect.left + rect.width / 2 - containerRect.left,
    y: rect.top + rect.height / 2 - containerRect.top
  };
};

// 绘制连接线
const center1 = getElementCenter('.your-selector-1');
const center2 = getElementCenter('.your-selector-2');

if (center1 && center2) {
  drawLine(center1.x, center1.y, center2.x, center2.y, '#ff0000', 2);
}

// 添加到容器
document.querySelector('.connection-lines').appendChild(svg);
```

### 方法3：调用现有函数

#### 3.1 在浏览器控制台中调用
```javascript
// 清除连接线
document.querySelector('.connection-lines').innerHTML = '';

// 重新绘制连接线
createConnectionLines();
```

#### 3.2 在代码中调用
```javascript
// 组件挂载时自动调用
onMounted(() => {
  createConnectionLines();
});

// 窗口大小改变时重新绘制
window.addEventListener('resize', createConnectionLines);
```

## 🎨 绘制函数详解

### 1. 绘制直线
```javascript
drawLine(x1, y1, x2, y2, color, strokeWidth)
// 示例：从 (100, 100) 到 (200, 200) 画红色直线
drawLine(100, 100, 200, 200, '#ff0000', 2);
```

### 2. 绘制曲线
```javascript
drawCurvedLine(x1, y1, x2, y2, color)
// 示例：从 (100, 100) 到 (200, 200) 画橙色曲线
drawCurvedLine(100, 100, 200, 200, '#f59e0b');
```

### 3. 绘制带箭头的线
```javascript
drawArrowLine(x1, y1, x2, y2, color)
// 示例：从 (100, 100) 到 (200, 200) 画红色带箭头线
drawArrowLine(100, 100, 200, 200, '#dc2626');
```

### 4. 绘制圆形（调试用）
```javascript
drawCircle(cx, cy, radius, color)
// 示例：在 (150, 150) 画半径为3的蓝色圆
drawCircle(150, 150, 3, '#3b82f6');
```

## 🎯 元素选择器参考

### 胜者组选手框
```css
/* 第一轮32名选手 */
.battle-tree ul:first-child li:nth-child(1) .member  /* 第1个选手 */
.battle-tree ul:first-child li:nth-child(2) .member  /* 第2个选手 */
...
.battle-tree ul:first-child li:nth-child(32) .member /* 第32个选手 */

/* 第二轮16名选手 */
.battle-tree ul:nth-child(2) li:nth-child(1) .member  /* 第1个选手 */
.battle-tree ul:nth-child(2) li:nth-child(2) .member  /* 第2个选手 */
...
.battle-tree ul:nth-child(2) li:nth-child(16) .member /* 第16个选手 */
```

### 败者组选手框
```css
/* 败者组第一轮16名选手 */
.loser-round-1 li:nth-child(1) .member  /* 第1个败者 */
.loser-round-1 li:nth-child(2) .member  /* 第2个败者 */
...
.loser-round-1 li:nth-child(16) .member /* 第16个败者 */

/* 败者组第二轮8名选手 */
.loser-round-2 li:nth-child(1) .member  /* 第1个败者 */
.loser-round-2 li:nth-child(2) .member  /* 第2个败者 */
...
.loser-round-2 li:nth-child(8) .member  /* 第8个败者 */
```

### 特殊选手框
```css
/* 胜者组中的败者框（橙色框） */
.loser-from-winner.winner-overlay        /* 胜者10 */
.loser-from-winner.round3-winner-overlay /* 胜者9 */
.loser-from-winner.round4-winner-overlay /* 胜者11, 胜者5 */
```

## 🔧 实际使用示例

### 示例1：连接两个选手框
```javascript
// 获取第一个和第二个选手的位置
const player1 = getElementCenter('.battle-tree ul:first-child li:nth-child(1) .member');
const player2 = getElementCenter('.battle-tree ul:first-child li:nth-child(2) .member');

// 绘制连接线
if (player1 && player2) {
  drawLine(player1.x, player1.y, player2.x, player2.y, '#ff0000', 3);
  // 添加调试圆形
  drawCircle(player1.x, player1.y, 4, '#ff0000');
  drawCircle(player2.x, player2.y, 4, '#ff0000');
}
```

### 示例2：连接胜者组到败者组
```javascript
// 连接第一个胜者到第一个败者
const winner = getElementCenter('.battle-tree ul:first-child li:nth-child(1) .member');
const loser = getElementCenter('.loser-round-1 li:nth-child(1) .member');

if (winner && loser) {
  drawCurvedLine(winner.x, winner.y, loser.x, loser.y, '#f59e0b');
}
```

### 示例3：批量绘制连接线
```javascript
// 绘制前8个选手到前4个败者的连接线
for (let i = 1; i <= 8; i++) {
  const winner = getElementCenter(`.battle-tree ul:first-child li:nth-child(${i}) .member`);
  const loserIndex = Math.ceil(i / 2);
  const loser = getElementCenter(`.loser-round-1 li:nth-child(${loserIndex}) .member`);
  
  if (winner && loser) {
    drawLine(winner.x, winner.y, loser.x, loser.y, '#3b82f6', 2);
  }
}
```

## 🚨 注意事项

1. **元素必须存在**：确保选择器指向的元素在页面中存在
2. **坐标系统**：所有坐标都是相对于连接线容器的
3. **性能考虑**：大量连接线可能影响性能，建议分批绘制
4. **响应式**：窗口大小改变时需要重新绘制连接线

## 🎯 快速开始

1. 打开浏览器访问 http://localhost:5173
2. 按 F12 打开开发者工具
3. 在 Console 中输入以下代码测试：

```javascript
// 测试绘制一条连接线
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
svg.style.width = '100%';
svg.style.height = '100%';
svg.style.position = 'absolute';
svg.style.pointerEvents = 'none';

const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
line.setAttribute('x1', '100');
line.setAttribute('y1', '100');
line.setAttribute('x2', '200');
line.setAttribute('y2', '200');
line.setAttribute('stroke', '#ff0000');
line.setAttribute('stroke-width', '3');

svg.appendChild(line);
document.querySelector('.connection-lines').appendChild(svg);
```

这样您就可以在页面上看到一条红色的连接线了！


