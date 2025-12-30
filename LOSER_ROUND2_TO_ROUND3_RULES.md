# 败者组第二轮进入第三轮规则逻辑

## 一、败者组第二轮选手框位置信息（共16个选手框）

败者组第二轮共有8个比赛位置，每个位置有2个选手框（一个败者框和一个胜者框），总共16个选手框。

### 位置1（loser-round-2-item-1）
- **败者框1**：`data-source="loser-round2-1"` - 默认显示"败者1"
  - 来源：败者组第一轮中 `data-source="1-2"` 和 `data-source="3-4"` 的胜利者
- **胜者框1**：`data-source="winner-1"` - 默认显示"胜者10"
  - 来源：胜者组第一轮中 `winner-9-10` 的失败者

### 位置2（loser-round-2-item-2）
- **败者框2**：`data-source="loser-round2-2"` - 默认显示"败者3"
  - 来源：败者组第一轮中 `data-source="5-6"` 和 `data-source="7-8"` 的胜利者
- **胜者框2**：`data-source="winner-2"` - 默认显示"胜者12"
  - 来源：胜者组第一轮中 `winner-11-12` 的失败者

### 位置3（loser-round-2-item-3）
- **败者框3**：`data-source="loser-round2-3"` - 默认显示"败者5"
  - 来源：败者组第一轮中 `data-source="9-10"` 和 `data-source="11-12"` 的胜利者
- **胜者框3**：`data-source="winner-3"` - 默认显示"胜者14"
  - 来源：胜者组第一轮中 `winner-13-14` 的失败者

### 位置4（loser-round-2-item-4）
- **败者框4**：`data-source="loser-round2-4"` - 默认显示"败者7"
  - 来源：败者组第一轮中 `data-source="13-14"` 和 `data-source="15-16"` 的胜利者
- **胜者框4**：`data-source="winner-4"` - 默认显示"胜者16"
  - 来源：胜者组第一轮中 `winner-15-16` 的失败者

### 位置5（loser-round-2-item-5）
- **败者框5**：`data-source="loser-round2-5"` - 默认显示"败者9"
  - 来源：败者组第一轮中 `data-source="17-18"` 和 `data-source="19-20"` 的胜利者
- **胜者框5**：`data-source="winner-5"` - 默认显示"胜者2"
  - 来源：胜者组第一轮中 `winner-1-2` 的失败者

### 位置6（loser-round-2-item-6）
- **败者框6**：`data-source="loser-round2-6"` - 默认显示"败者11"
  - 来源：败者组第一轮中 `data-source="21-22"` 和 `data-source="23-24"` 的胜利者
- **胜者框6**：`data-source="winner-6"` - 默认显示"胜者4"
  - 来源：胜者组第一轮中 `winner-3-4` 的失败者

### 位置7（loser-round-2-item-7）
- **败者框7**：`data-source="loser-round2-7"` - 默认显示"败者13"
  - 来源：败者组第一轮中 `data-source="25-26"` 和 `data-source="27-28"` 的胜利者
- **胜者框7**：`data-source="winner-7"` - 默认显示"胜者6"
  - 来源：胜者组第一轮中 `winner-5-6` 的失败者

### 位置8（loser-round-2-item-8）
- **败者框8**：`data-source="loser-round2-8"` - 默认显示"败者15"
  - 来源：败者组第一轮中 `data-source="29-30"` 和 `data-source="31-32"` 的胜利者
- **胜者框8**：`data-source="winner-8"` - 默认显示"胜者8"
  - 来源：胜者组第一轮中 `winner-7-8` 的失败者

---

## 二、败者组第三轮选手框位置信息（共8个选手框）

败者组第三轮共有4个比赛位置，每个位置有2个选手框（一个败者框和一个胜者框），总共8个选手框。

### 位置1（loser-round-3-item-1）
- **败者框1**：`data-source="loser-round3-1"` - 默认显示"败者1"
  - 来源：败者组第二轮中位置1和位置2的胜利者
- **胜者框1**：`data-source="winner-round3-1"` - 默认显示"胜者9"
  - 来源：胜者组第三轮中 `winner-round3-1` 的失败者

### 位置2（loser-round-3-item-2）
- **败者框2**：`data-source="loser-round3-2"` - 默认显示"败者5"
  - 来源：败者组第二轮中位置3和位置4的胜利者
- **胜者框2**：`data-source="winner-round3-2"` - 默认显示"胜者13"
  - 来源：胜者组第三轮中 `winner-round3-2` 的失败者

### 位置3（loser-round-3-item-3）
- **败者框3**：`data-source="loser-round3-3"` - 默认显示"败者9"
  - 来源：败者组第二轮中位置5和位置6的胜利者
- **胜者框3**：`data-source="winner-round3-3"` - 默认显示"胜者3"
  - 来源：胜者组第三轮中 `winner-round3-3` 的失败者

### 位置4（loser-round-3-item-4）
- **败者框4**：`data-source="loser-round3-4"` - 默认显示"败者13"
  - 来源：败者组第二轮中位置7和位置8的胜利者
- **胜者框4**：`data-source="winner-round3-4"` - 默认显示"胜者7"
  - 来源：胜者组第三轮中 `winner-round3-4` 的失败者

---

## 三、败者组第二轮进入第三轮的规则逻辑

### 规则说明

败者组第二轮的胜利者按照以下规则进入败者组第三轮：

**规则：相邻两个位置的胜利者配对进入第三轮**

- **位置1和位置2的胜利者** → 进入败者组第三轮位置1（`loser-round3-1`）
- **位置3和位置4的胜利者** → 进入败者组第三轮位置2（`loser-round3-2`）
- **位置5和位置6的胜利者** → 进入败者组第三轮位置3（`loser-round3-3`）
- **位置7和位置8的胜利者** → 进入败者组第三轮位置4（`loser-round3-4`）

### 位置计算公式

```typescript
// 根据败者组第二轮的位置计算败者组第三轮位置
const getLoserRound3PositionFromDataSource = (dataSource: string | null): number => {
  if (!dataSource) return 1
  
  let position: number = 1
  
  // 处理 loser-round2-X 格式
  if (dataSource.startsWith('loser-round2-')) {
    const match = dataSource.match(/loser-round2-(\d+)/)
    if (match) {
      position = parseInt(match[1])
      return Math.ceil(position / 2) // 1-2 → 1, 3-4 → 2, 5-6 → 3, 7-8 → 4
    }
  }
  // 处理 winner-X 格式（单数字，败者组第二轮的胜者框）
  else if (dataSource.startsWith('winner-') && !dataSource.includes('round') && !/winner-\d+-\d+/.test(dataSource)) {
    const match = dataSource.match(/winner-(\d+)/)
    if (match) {
      position = parseInt(match[1])
      return Math.ceil(position / 2) // 1-2 → 1, 3-4 → 2, 5-6 → 3, 7-8 → 4
    }
  }
  
  return 1
}
```

### 映射表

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

### 代码实现位置

在 `src/views/Tournament.vue` 文件中：

1. **`submitMatchResult` 函数**（约2364行）：
   - 当 `matchId.includes('loser-round2')` 时，调用败者组第二轮比赛结果处理逻辑
   - 查找胜利者在败者组第二轮中的 `data-source`
   - 调用 `getLoserRound3PositionFromDataSource` 计算目标位置
   - 调用 `moveToLoserGroupRound3` 移动胜利者到败者组第三轮

2. **`moveToLoserGroupRound3` 函数**（约3025行）：
   - 根据计算得到的位置，使用选择器 `[data-source="loser-round3-${position}"]` 查找目标元素
   - 更新元素文本和样式

---

## 四、示例流程

### 示例1：败者组第二轮位置1的胜利者

1. **比赛**：`loser-round2-1` vs `winner-1`
2. **假设胜利者**：`loser-round2-1` 位置的选手
3. **查找data-source**：`loser-round2-1`
4. **计算目标位置**：`Math.ceil(1 / 2) = 1`
5. **移动到**：`loser-round3-1`

### 示例2：败者组第二轮位置2的胜利者

1. **比赛**：`loser-round2-2` vs `winner-2`
2. **假设胜利者**：`winner-2` 位置的选手
3. **查找data-source**：`winner-2`
4. **计算目标位置**：`Math.ceil(2 / 2) = 1`
5. **移动到**：`loser-round3-1`（与位置1的胜利者配对）

### 示例3：败者组第二轮位置5的胜利者

1. **比赛**：`loser-round2-5` vs `winner-5`
2. **假设胜利者**：`loser-round2-5` 位置的选手
3. **查找data-source**：`loser-round2-5`
4. **计算目标位置**：`Math.ceil(5 / 2) = 3`
5. **移动到**：`loser-round3-3`

---

## 五、注意事项

1. **data-source格式识别**：
   - `loser-round2-X`：败者组第二轮的败者框
   - `winner-X`（单数字，不包含round和-）：败者组第二轮的胜者框
   - 需要排除 `winner-round3-X`、`winner-X-Y` 等其他格式

2. **位置计算**：
   - 使用 `Math.ceil(position / 2)` 确保相邻两个位置配对
   - 位置1和2 → 第三轮位置1
   - 位置3和4 → 第三轮位置2
   - 位置5和6 → 第三轮位置3
   - 位置7和8 → 第三轮位置4

3. **DOM元素查找**：
   - 使用 `document.querySelector('[data-source="loser-round3-${position}"]')` 查找目标元素
   - 如果找不到，会输出调试信息列出所有可用的败者组第三轮元素








