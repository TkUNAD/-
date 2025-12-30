# 败者组第二轮选手框位置信息

## 一、概述

败者组第二轮是**16进8**的比赛，共有 **8个比赛位置**，每个位置有 **2个选手框**（一个败者框和一个胜者框），总共 **16个选手框**。

### 标签位置
- **标签文本**：败者组第二轮（16进8）
- **CSS类名**：`loser-round-label loser-round-2`
- **CSS定位**：`top: 195px;`（从175px增加到195px，向下移动20px）

---

## 二、详细位置列表

### 位置1：`loser-round-2-item-1`

**DOM结构：**
```html
<li class="loser-round-2-item-1">
  <div class="member" data-source="loser-round2-1">败者1</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-1">胜者10</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="1-2">败者1</div>
    </li>
    <li>
      <div class="member loser-match" data-source="3-4">败者2</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-1"` - 默认显示"败者1"
  - 来源：败者组第一轮中 `data-source="1-2"` 和 `data-source="3-4"` 的胜利者
- **胜者框标识**：`data-source="winner-1"` - 默认显示"胜者10"
  - 来源：胜者组第一轮中 `winner-9-10` 的失败者
- **配对关系**：败者1 vs 胜者10
- **CSS类名**：`loser-round-2-item-1` - `position: relative;`

---

### 位置2：`loser-round-2-item-2`

**DOM结构：**
```html
<li class="loser-round-2-item-2">
  <div class="member" data-source="loser-round2-2">败者3</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-2">胜者12</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="5-6">败者3</div>
    </li>
    <li>
      <div class="member loser-match" data-source="7-8">败者4</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-2"` - 默认显示"败者3"
  - 来源：败者组第一轮中 `data-source="5-6"` 和 `data-source="7-8"` 的胜利者
- **胜者框标识**：`data-source="winner-2"` - 默认显示"胜者12"
  - 来源：胜者组第一轮中 `winner-11-12` 的失败者
- **配对关系**：败者3 vs 胜者12
- **CSS类名**：`loser-round-2-item-2` - `position: relative;`

---

### 位置3：`loser-round-2-item-3`

**DOM结构：**
```html
<li class="loser-round-2-item-3">
  <div class="member" data-source="loser-round2-3">败者5</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-3">胜者14</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="9-10">败者5</div>
    </li>
    <li>
      <div class="member loser-match" data-source="11-12">败者6</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-3"` - 默认显示"败者5"
  - 来源：败者组第一轮中 `data-source="9-10"` 和 `data-source="11-12"` 的胜利者
- **胜者框标识**：`data-source="winner-3"` - 默认显示"胜者14"
  - 来源：胜者组第一轮中 `winner-13-14` 的失败者
- **配对关系**：败者5 vs 胜者14
- **CSS类名**：`loser-round-2-item-3` - `position: relative;`

---

### 位置4：`loser-round-2-item-4`

**DOM结构：**
```html
<li class="loser-round-2-item-4">
  <div class="member" data-source="loser-round2-4">败者7</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-4">胜者16</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="13-14">败者7</div>
    </li>
    <li>
      <div class="member loser-match" data-source="15-16">败者8</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-4"` - 默认显示"败者7"
  - 来源：败者组第一轮中 `data-source="13-14"` 和 `data-source="15-16"` 的胜利者
- **胜者框标识**：`data-source="winner-4"` - 默认显示"胜者16"
  - 来源：胜者组第一轮中 `winner-15-16` 的失败者
- **配对关系**：败者7 vs 胜者16
- **CSS类名**：`loser-round-2-item-4` - `position: relative;`

---

### 位置5：`loser-round-2-item-5`

**DOM结构：**
```html
<li class="loser-round-2-item-5">
  <div class="member" data-source="loser-round2-5">败者9</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-5">胜者2</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="17-18">败者9</div>
    </li>
    <li>
      <div class="member loser-match" data-source="19-20">败者10</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-5"` - 默认显示"败者9"
  - 来源：败者组第一轮中 `data-source="17-18"` 和 `data-source="19-20"` 的胜利者
- **胜者框标识**：`data-source="winner-5"` - 默认显示"胜者2"
  - 来源：胜者组第一轮中 `winner-1-2` 的失败者
- **配对关系**：败者9 vs 胜者2
- **CSS类名**：`loser-round-2-item-5` - `position: relative;`

---

### 位置6：`loser-round-2-item-6`

**DOM结构：**
```html
<li class="loser-round-2-item-6">
  <div class="member" data-source="loser-round2-6">败者11</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-6">胜者4</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="21-22">败者11</div>
    </li>
    <li>
      <div class="member loser-match" data-source="23-24">败者12</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-6"` - 默认显示"败者11"
  - 来源：败者组第一轮中 `data-source="21-22"` 和 `data-source="23-24"` 的胜利者
- **胜者框标识**：`data-source="winner-6"` - 默认显示"胜者4"
  - 来源：胜者组第一轮中 `winner-3-4` 的失败者
- **配对关系**：败者11 vs 胜者4
- **CSS类名**：`loser-round-2-item-6` - `position: relative;`

---

### 位置7：`loser-round-2-item-7`

**DOM结构：**
```html
<li class="loser-round-2-item-7">
  <div class="member" data-source="loser-round2-7">败者13</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-7">胜者6</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="25-26">败者13</div>
    </li>
    <li>
      <div class="member loser-match" data-source="27-28">败者14</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-7"` - 默认显示"败者13"
  - 来源：败者组第一轮中 `data-source="25-26"` 和 `data-source="27-28"` 的胜利者
- **胜者框标识**：`data-source="winner-7"` - 默认显示"胜者6"
  - 来源：胜者组第一轮中 `winner-5-6` 的失败者
- **配对关系**：败者13 vs 胜者6
- **CSS类名**：`loser-round-2-item-7` - `position: relative;`

---

### 位置8：`loser-round-2-item-8`

**DOM结构：**
```html
<li class="loser-round-2-item-8">
  <div class="member" data-source="loser-round2-8">败者15</div>
  <div class="member loser-from-winner winner-overlay" data-source="winner-8">胜者8</div>
  <ul>
    <li>
      <div class="member loser-match" data-source="29-30">败者15</div>
    </li>
    <li>
      <div class="member loser-match" data-source="31-32">败者16</div>
    </li>
  </ul>
</li>
```

**关键信息：**
- **败者框标识**：`data-source="loser-round2-8"` - 默认显示"败者15"
  - 来源：败者组第一轮中 `data-source="29-30"` 和 `data-source="31-32"` 的胜利者
- **胜者框标识**：`data-source="winner-8"` - 默认显示"胜者8"
  - 来源：胜者组第一轮中 `winner-7-8` 的失败者
- **配对关系**：败者15 vs 胜者8
- **CSS类名**：`loser-round-2-item-8` - `position: relative;`

---

## 三、完整映射表

| 位置 | DOM类名 | 败者框标识 | 胜者框标识 | 显示文本 | 败者框来源 | 胜者框来源 | 配对关系 |
|------|---------|-----------|-----------|---------|-----------|-----------|---------|
| 位置1 | `loser-round-2-item-1` | `loser-round2-1` | `winner-1` | 胜者10 | 败者组第一轮 `1-2` 和 `3-4` 的胜利者 | 胜者组第一轮 `winner-9-10` 的失败者 | 败者1 vs 胜者10 |
| 位置2 | `loser-round-2-item-2` | `loser-round2-2` | `winner-2` | 胜者12 | 败者组第一轮 `5-6` 和 `7-8` 的胜利者 | 胜者组第一轮 `winner-11-12` 的失败者 | 败者3 vs 胜者12 |
| 位置3 | `loser-round-2-item-3` | `loser-round2-3` | `winner-3` | 胜者14 | 败者组第一轮 `9-10` 和 `11-12` 的胜利者 | 胜者组第一轮 `winner-13-14` 的失败者 | 败者5 vs 胜者14 |
| 位置4 | `loser-round-2-item-4` | `loser-round2-4` | `winner-4` | 胜者16 | 败者组第一轮 `13-14` 和 `15-16` 的胜利者 | 胜者组第一轮 `winner-15-16` 的失败者 | 败者7 vs 胜者16 |
| 位置5 | `loser-round-2-item-5` | `loser-round2-5` | `winner-5` | 胜者2 | 败者组第一轮 `17-18` 和 `19-20` 的胜利者 | 胜者组第一轮 `winner-1-2` 的失败者 | 败者9 vs 胜者2 |
| 位置6 | `loser-round-2-item-6` | `loser-round2-6` | `winner-6` | 胜者4 | 败者组第一轮 `21-22` 和 `23-24` 的胜利者 | 胜者组第一轮 `winner-3-4` 的失败者 | 败者11 vs 胜者4 |
| 位置7 | `loser-round-2-item-7` | `loser-round2-7` | `winner-7` | 胜者6 | 败者组第一轮 `25-26` 和 `27-28` 的胜利者 | 胜者组第一轮 `winner-5-6` 的失败者 | 败者13 vs 胜者6 |
| 位置8 | `loser-round-2-item-8` | `loser-round2-8` | `winner-8` | 胜者8 | 败者组第一轮 `29-30` 和 `31-32` 的胜利者 | 胜者组第一轮 `winner-7-8` 的失败者 | 败者15 vs 胜者8 |

---

## 四、CSS样式信息

### 容器样式

```css
.loser-round-2-item-1,
.loser-round-2-item-2,
.loser-round-2-item-3,
.loser-round-2-item-4,
.loser-round-2-item-5,
.loser-round-2-item-6,
.loser-round-2-item-7,
.loser-round-2-item-8 {
  position: relative;
}
```

### 胜者框样式（绝对定位）

```css
.loser-from-winner.winner-overlay {
  position: absolute;
  left: calc(80px + 10px + 50px); /* 败者框宽度80px + 原间距10px + 向右移动50px */
  top: 20px; /* -20px再向下移动40px = 20px */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}
```

### 标签样式

```css
.loser-round-2 {
  top: 195px; /* 败者第二轮（8名选手）- 从175px增加到195px，向下移动20px */
}
```

---

## 五、DOM结构层级

```
loser-round-2-item-X
├── 败者框 (data-source="loser-round2-X") - 正常布局，显示败者组第一轮的胜利者
├── 胜者框 (data-source="winner-X") - 绝对定位，接收胜者组第一轮的失败者
└── 败者组第一轮
    ├── 败者框1 (data-source="X-Y") - 接收正赛选手X-Y的败者
    └── 败者框2 (data-source="X+1-Y+1") - 接收正赛选手X+1-Y+1的败者
```

---

## 六、JavaScript选择器示例

```javascript
// 定位胜者框（用于接收胜者组第一轮的失败者）
const winner1 = document.querySelector('[data-source="winner-1"]')  // 胜者10
const winner2 = document.querySelector('[data-source="winner-2"]')  // 胜者12
const winner3 = document.querySelector('[data-source="winner-3"]')  // 胜者14
const winner4 = document.querySelector('[data-source="winner-4"]')  // 胜者16
const winner5 = document.querySelector('[data-source="winner-5"]')  // 胜者2
const winner6 = document.querySelector('[data-source="winner-6"]')  // 胜者4
const winner7 = document.querySelector('[data-source="winner-7"]')  // 胜者6
const winner8 = document.querySelector('[data-source="winner-8"]')  // 胜者8

// 定位败者框（用于显示败者组第一轮的胜利者）
const loser1 = document.querySelector('[data-source="loser-round2-1"]')
const loser2 = document.querySelector('[data-source="loser-round2-2"]')
const loser3 = document.querySelector('[data-source="loser-round2-3"]')
const loser4 = document.querySelector('[data-source="loser-round2-4"]')
const loser5 = document.querySelector('[data-source="loser-round2-5"]')
const loser6 = document.querySelector('[data-source="loser-round2-6"]')
const loser7 = document.querySelector('[data-source="loser-round2-7"]')
const loser8 = document.querySelector('[data-source="loser-round2-8"]')

// 定位容器
const container1 = document.querySelector('.loser-round-2-item-1')
const container2 = document.querySelector('.loser-round-2-item-2')
// ... 以此类推
```

---

## 七、进入败者组第三轮的规则

根据当前规则，败者组第二轮的胜利者按照以下规则进入败者组第三轮：

**规则：奇数位置进入败者框，偶数位置进入胜者框**

| 败者组第二轮位置 | data-source格式 | 败者组第三轮目标 | data-source格式 | 说明 |
|----------------|----------------|----------------|----------------|------|
| **位置1** | `loser-round2-1` 或 `winner-1` | 败者1 | `loser-round3-1` | 奇数位置 → 败者框 |
| **位置2** | `loser-round2-2` 或 `winner-2` | 胜者9 | `winner-round3-1` | 偶数位置 → 胜者框 |
| **位置3** | `loser-round2-3` 或 `winner-3` | 败者5 | `loser-round3-2` | 奇数位置 → 败者框 |
| **位置4** | `loser-round2-4` 或 `winner-4` | 胜者13 | `winner-round3-2` | 偶数位置 → 胜者框 |
| **位置5** | `loser-round2-5` 或 `winner-5` | 败者9 | `loser-round3-3` | 奇数位置 → 败者框 |
| **位置6** | `loser-round2-6` 或 `winner-6` | 胜者3 | `winner-round3-3` | 偶数位置 → 胜者框 |
| **位置7** | `loser-round2-7` 或 `winner-7` | 败者13 | `loser-round3-4` | 奇数位置 → 败者框 |
| **位置8** | `loser-round2-8` 或 `winner-8` | 胜者7 | `winner-round3-4` | 偶数位置 → 胜者框 |

---

## 八、注意事项

1. **胜者框**（`winner-X`）使用绝对定位（`loser-from-winner winner-overlay`），不影响布局
2. **败者框**（`loser-round2-X`）是正常布局元素
3. 每个位置都有两个败者组第一轮的选手框（`loser-match`），用于接收正赛选手的失败者
4. 胜者框用于接收从胜者组第一轮进入的失败者，根据映射规则自动填充
5. 所有容器（`loser-round-2-item-X`）都设置为 `position: relative;`，为绝对定位的胜者框提供定位上下文

---

## 九、相关文件位置

- **DOM结构**：`src/components/TournamentBracket.vue` 第322-483行
- **CSS样式**：`src/components/TournamentBracket.vue` 第2200-2208行（胜者框）、第2453-2462行（容器）
- **标签样式**：`src/components/TournamentBracket.vue` 第2497行
- **比赛逻辑**：`src/views/Tournament.vue` 中的 `handleLoserGroupRound1` 和 `handleWinnerGroupRound1` 函数






