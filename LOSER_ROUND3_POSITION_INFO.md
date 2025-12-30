# 败者组第三轮选手位置信息

## 一、概述

败者组第三轮（1/4决赛）共有 **4个比赛位置**，每个位置有 **2个选手框**（一个败者框和一个胜者框），总共 **8个选手框**。

---

## 二、详细位置信息

### 位置1（loser-round-3-item-1）

**DOM结构：**
```html
<li class="loser-round-3-item-1">
  <div class="member loser-round-3-box" data-source="loser-round3-1">败者1</div>
  <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-1">胜者9</div>
</li>
```

**选手框信息：**

| 选手框类型 | data-source | 默认显示文本 | 来源说明 |
|----------|------------|------------|---------|
| **败者框1** | `loser-round3-1` | 败者1 | 败者组第二轮中位置1和位置2的胜利者 |
| **胜者框1** | `winner-round3-1` | 胜者9 | 胜者组第三轮中 `winner-round3-1` 的失败者 |

**详细来源：**
- **败者框1** (`loser-round3-1`)：
  - 接收败者组第二轮位置1的胜利者（`loser-round2-1` 或 `winner-1` 的胜利者）
  - 接收败者组第二轮位置2的胜利者（`loser-round2-2` 或 `winner-2` 的胜利者）
  - 这两个胜利者互为对手，胜利者进入败者组第四轮

- **胜者框1** (`winner-round3-1`)：
  - 接收胜者组第三轮位置1的失败者（`winner-round3-1` 的失败者）
  - 与败者框1的胜利者配对，进行败者组第三轮位置1的比赛

---

### 位置2（loser-round-3-item-2）

**DOM结构：**
```html
<li class="loser-round-3-item-2">
  <div class="member loser-round-3-box" data-source="loser-round3-2">败者5</div>
  <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-2">胜者13</div>
  <div class="member loser-from-winner round3-winner-overlay-right-2" data-source="winner-round3-right-2">胜者24</div>
</li>
```

**选手框信息：**

| 选手框类型 | data-source | 默认显示文本 | 来源说明 |
|----------|------------|------------|---------|
| **败者框2** | `loser-round3-2` | 败者5 | 败者组第二轮中位置3和位置4的胜利者 |
| **胜者框2** | `winner-round3-2` | 胜者13 | 胜者组第三轮中 `winner-round3-2` 的失败者 |
| **额外胜者框** | `winner-round3-right-2` | 胜者24 | （备用位置，可能用于特殊规则） |

**详细来源：**
- **败者框2** (`loser-round3-2`)：
  - 接收败者组第二轮位置3的胜利者（`loser-round2-3` 或 `winner-3` 的胜利者）
  - 接收败者组第二轮位置4的胜利者（`loser-round2-4` 或 `winner-4` 的胜利者）
  - 这两个胜利者互为对手，胜利者进入败者组第四轮

- **胜者框2** (`winner-round3-2`)：
  - 接收胜者组第三轮位置2的失败者（`winner-round3-2` 的失败者）
  - 与败者框2的胜利者配对，进行败者组第三轮位置2的比赛

---

### 位置3（loser-round-3-item-3）

**DOM结构：**
```html
<li class="loser-round-3-item-3">
  <div class="member loser-round-3-box" data-source="loser-round3-3">败者9</div>
  <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-3">胜者3</div>
</li>
```

**选手框信息：**

| 选手框类型 | data-source | 默认显示文本 | 来源说明 |
|----------|------------|------------|---------|
| **败者框3** | `loser-round3-3` | 败者9 | 败者组第二轮中位置5和位置6的胜利者 |
| **胜者框3** | `winner-round3-3` | 胜者3 | 胜者组第三轮中 `winner-round3-3` 的失败者 |

**详细来源：**
- **败者框3** (`loser-round3-3`)：
  - 接收败者组第二轮位置5的胜利者（`loser-round2-5` 或 `winner-5` 的胜利者）
  - 接收败者组第二轮位置6的胜利者（`loser-round2-6` 或 `winner-6` 的胜利者）
  - 这两个胜利者互为对手，胜利者进入败者组第四轮

- **胜者框3** (`winner-round3-3`)：
  - 接收胜者组第三轮位置3的失败者（`winner-round3-3` 的失败者）
  - 与败者框3的胜利者配对，进行败者组第三轮位置3的比赛

---

### 位置4（loser-round-3-item-4）

**DOM结构：**
```html
<li class="loser-round-3-item-4">
  <div class="member loser-round-3-box" data-source="loser-round3-4">败者13</div>
  <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-4">胜者7</div>
  <div class="member loser-from-winner round3-winner-overlay-right-4" data-source="winner-round3-right-4">胜者25</div>
</li>
```

**选手框信息：**

| 选手框类型 | data-source | 默认显示文本 | 来源说明 |
|----------|------------|------------|---------|
| **败者框4** | `loser-round3-4` | 败者13 | 败者组第二轮中位置7和位置8的胜利者 |
| **胜者框4** | `winner-round3-4` | 胜者7 | 胜者组第三轮中 `winner-round3-4` 的失败者 |
| **额外胜者框** | `winner-round3-right-4` | 胜者25 | （备用位置，可能用于特殊规则） |

**详细来源：**
- **败者框4** (`loser-round3-4`)：
  - 接收败者组第二轮位置7的胜利者（`loser-round2-7` 或 `winner-7` 的胜利者）
  - 接收败者组第二轮位置8的胜利者（`loser-round2-8` 或 `winner-8` 的胜利者）
  - 这两个胜利者互为对手，胜利者进入败者组第四轮

- **胜者框4** (`winner-round3-4`)：
  - 接收胜者组第三轮位置4的失败者（`winner-round3-4` 的失败者）
  - 与败者框4的胜利者配对，进行败者组第三轮位置4的比赛

---

## 三、位置映射表

### 败者组第二轮 → 败者组第三轮映射

| 败者组第二轮位置 | data-source格式 | 败者组第三轮位置 | data-source格式 |
|----------------|----------------|----------------|----------------|
| 位置1 | `loser-round2-1` 或 `winner-1` | 位置1 | `loser-round3-1` |
| 位置2 | `loser-round2-2` 或 `winner-2` | 位置1 | `loser-round3-1` |
| 位置3 | `loser-round2-3` 或 `winner-3` | 位置2 | `loser-round3-2` |
| 位置4 | `loser-round2-4` 或 `winner-4` | 位置2 | `loser-round3-2` |
| 位置5 | `loser-round2-5` 或 `winner-5` | 位置3 | `loser-round3-3` |
| 位置6 | `loser-round2-6` 或 `winner-6` | 位置3 | `loser-round3-3` |
| 位置7 | `loser-round2-7` 或 `winner-7` | 位置4 | `loser-round3-4` |
| 位置8 | `loser-round2-8` 或 `winner-8` | 位置4 | `loser-round3-4` |

### 胜者组第三轮 → 败者组第三轮映射

| 胜者组第三轮位置 | data-source格式 | 败者组第三轮位置 | data-source格式 |
|----------------|----------------|----------------|----------------|
| 位置1 | `winner-round3-1` | 位置1 | `winner-round3-1` |
| 位置2 | `winner-round3-2` | 位置2 | `winner-round3-2` |
| 位置3 | `winner-round3-3` | 位置3 | `winner-round3-3` |
| 位置4 | `winner-round3-4` | 位置4 | `winner-round3-4` |

---

## 四、比赛配对规则

### 败者组第三轮配对

每个位置内部有两个选手框，它们互为对手：

1. **位置1**：
   - `loser-round3-1`（败者框） vs `winner-round3-1`（胜者框）
   - 胜利者进入败者组第四轮

2. **位置2**：
   - `loser-round3-2`（败者框） vs `winner-round3-2`（胜者框）
   - 胜利者进入败者组第四轮

3. **位置3**：
   - `loser-round3-3`（败者框） vs `winner-round3-3`（胜者框）
   - 胜利者进入败者组第四轮

4. **位置4**：
   - `loser-round3-4`（败者框） vs `winner-round3-4`（胜者框）
   - 胜利者进入败者组第四轮

---

## 五、CSS类名说明

### 主要类名

- `.loser-round-3-item-1`：位置1的容器
- `.loser-round-3-item-2`：位置2的容器
- `.loser-round-3-item-3`：位置3的容器
- `.loser-round-3-item-4`：位置4的容器
- `.loser-round-3-box`：败者框的样式类
- `.loser-from-winner`：来自胜者组的败者框样式类
- `.round3-winner-overlay`：胜者框的绝对定位样式类

---

## 六、代码选择器示例

### 查找所有败者组第三轮元素

```javascript
// 查找所有败者组第三轮的败者框
const loserRound3Boxes = document.querySelectorAll('[data-source^="loser-round3-"]')

// 查找所有败者组第三轮的胜者框
const winnerRound3Boxes = document.querySelectorAll('[data-source^="winner-round3-"]:not([data-source*="right"])')

// 查找特定位置的败者框
const loserRound3Position1 = document.querySelector('[data-source="loser-round3-1"]')
const loserRound3Position2 = document.querySelector('[data-source="loser-round3-2"]')
const loserRound3Position3 = document.querySelector('[data-source="loser-round3-3"]')
const loserRound3Position4 = document.querySelector('[data-source="loser-round3-4"]')
```

---

## 七、总结

败者组第三轮共有：
- **4个比赛位置**
- **8个选手框**（4个败者框 + 4个胜者框）
- **4场比赛**（每个位置1场比赛）
- **4个胜利者**进入败者组第四轮

每个位置的败者框接收来自败者组第二轮相邻两个位置的胜利者，胜者框接收来自胜者组第三轮对应位置的失败者。







