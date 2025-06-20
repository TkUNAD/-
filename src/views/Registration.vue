<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useTournamentStore } from '../stores/tournament'
import { UserFilled, Check, Delete, Search, Upload, Download, Edit, View, Plus, Filter, Cpu, Refresh, MagicStick, Trophy, RefreshRight } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import type { Player } from '../stores/player'
import * as XLSX from 'xlsx'
import { generateTestPlayers } from '../utils/generateTestData'

const tournamentStore = useTournamentStore()
const router = useRouter()

const currentTournament = computed(() => {
  if (!tournamentStore.currentTournamentId) return null
  return tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
})

// 如果没有当前比赛，提示用户
if (!currentTournament.value) {
  ElMessage.warning('请先创建或选择一个比赛')
}

const playerForm = ref({
  name: '',
  age: null as number | null,
  contact: ''
})

// 自动抽签相关
const autoDrawEnabled = ref(false)
const autoDraw = async () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (currentTournament.value.players.length === 0) {
    ElMessage.warning('没有选手可以抽签')
    return
  }
  
  tableLoading.value = true
  
  try {
    // 获取未抽签的选手
    const undrawnPlayers = currentTournament.value.players.filter(p => !p.hasDrawn)
    
    if (undrawnPlayers.length === 0) {
      ElMessage.info('所有选手已完成抽签')
      tableLoading.value = false
      return
    }
    
    // 处理所有未抽签的选手
    const playersToDraw = undrawnPlayers
    
    ElMessage.info(`正在为${playersToDraw.length}名选手进行自动抽签...`)
    
    // 获取已分配的扑克牌
    const existingCards = getAllAssignedCards()
    const suits = ['spade', 'heart', 'club', 'diamond']
    const values = getAvailableCardValues()
    
    // 检查是否需要多副牌
    const totalCards = suits.length * 13 // 一副牌有52张
    const usedCards = existingCards.length
    const remainingCards = totalCards - usedCards
    
    if (playersToDraw.length > remainingCards) {
      ElMessage.info(`选手数量超过一副牌的容量，系统将自动使用多副扑克牌`)
    }
    
    // 为每个未抽签的选手分配扑克牌
    for (const player of playersToDraw) {
      let isUnique = false
      let suit = ''
      let value = 0
      let attempts = 0
      const maxAttempts = 200 // 增加尝试次数，因为牌数可能会动态增加
      
      while (!isUnique && attempts < maxAttempts) {
        attempts++
        suit = suits[Math.floor(Math.random() * suits.length)]
        value = values[Math.floor(Math.random() * values.length)]
        
        // 检查是否重复
        isUnique = !existingCards.some(card => card.suit === suit && card.value === value)
      }
      
      if (isUnique) {
        // 分配扑克牌
        player.cardSuit = suit
        player.cardValue = value
        player.hasDrawn = true
        existingCards.push({ suit, value })
      } else {
        // 如果无法找到不重复的牌，提示错误
        ElMessage.error(`无法为选手 ${player.name} 找到不重复的牌，请联系系统管理员`)
        console.error(`无法为选手 ${player.name} 找到不重复的牌，可能需要增加牌值范围`)
      }
    }
    
    // 保存更改
    tournamentStore.saveToLocalStorage()
    
    ElMessage.success(`成功为${playersToDraw.length}名选手完成抽签`)
    
  } catch (error: any) {
    ElMessage.error(`自动抽签失败: ${error.message}`)
    console.error(error)
  } finally {
    tableLoading.value = false
  }
}

// 抽签重置
const resetAllDraws = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (currentTournament.value.players.length === 0) {
    ElMessage.warning('没有选手可以重置')
    return
  }
  
  // 确认是否重置
  ElMessageBox.confirm('确定要重置所有选手的抽签状态吗？这将清除所有选手的扑克牌信息。', '抽签重置', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 重置所有选手的抽签状态
    currentTournament.value?.players.forEach(player => {
      player.hasDrawn = false
      player.cardSuit = undefined
      player.cardValue = undefined
      player.group = undefined // 同时清除分组信息
    })
    
    // 保存更改
    tournamentStore.saveToLocalStorage()
    
    ElMessage.success('已重置所有选手的抽签状态')
  }).catch(() => {
    // 用户取消操作
  })
}

const tableLoading = ref(false)

// 搜索和筛选
const searchQuery = ref('')
const filterSuit = ref('')
const filterGroup = ref(null as number | null)

// 编辑相关
const isEditing = ref(false)
const editingPlayerId = ref<number | null>(null)
const editDialogVisible = ref(false)
const editForm = reactive({
  id: 0,
  name: '',
  age: null as number | null,
  contact: ''
})

// 抽签相关
const drawCardDialogVisible = ref(false)
const drawingPlayerId = ref<number | null>(null)
const drawingPlayerName = ref('')
const drawForm = reactive({
  cardSuit: '',
  cardValue: null as number | null,
  autoAssign: false
})

// 抽签动画相关
const isDrawingAnimation = ref(false)
const animationCard = reactive({
  suit: '',
  value: null as number | null,
  flipped: false,
  rotating: false
})
const showAnimationDialog = ref(false)

// 获取所有已分配的扑克牌
const getAllAssignedCards = () => {
  if (!currentTournament.value) return []
  return currentTournament.value.players
    .filter(p => p.hasDrawn && p.cardSuit && p.cardValue)
    .map(p => ({ 
      suit: p.cardSuit as string, 
      value: p.cardValue as number 
    }))
}

// 获取可用的牌值范围
const getAvailableCardValues = () => {
  if (!currentTournament.value) return Array.from({ length: 13 }, (_, i) => i + 1)
  
  // 根据选手数量计算需要的牌数
  const playerCount = currentTournament.value.players.length
  // 计算需要的扑克牌副数 (每副牌52张，即13张牌 × 4种花色)
  const totalCardsNeeded = playerCount
  const decksNeeded = Math.ceil(totalCardsNeeded / 52)
  
  // 如果需要多副牌，则扩展牌值范围
  // 例如：第一副牌的值为1-13，第二副牌的值为14-26，第三副牌的值为27-39，以此类推
  const maxCardValue = 13 * decksNeeded
  
  // 生成扩展后的牌值数组
  return Array.from({ length: maxCardValue }, (_, i) => i + 1)
}

// 批量导入相关
const importDialogVisible = ref(false)
const fileList = ref<any[]>([])
const uploadRef = ref()

const rules = {
  name: [
    { required: true, message: '请输入选手姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  age: [
    { required: true, message: '请输入年龄', trigger: 'change' },
    { type: 'number', message: '年龄必须为数字值', trigger: 'change' },
    { min: 1, max: 120, message: '年龄必须在1-120之间', trigger: 'change' }
  ],
  contact: [
    { required: true, message: '请输入联系方式', trigger: 'blur' },
    { min: 5, max: 30, message: '长度在 5 到 30 个字符', trigger: 'blur' }
  ]
}

const formRef = ref()

const cardSuits = [
  { value: 'spade', label: '黑桃 ♠' },
  { value: 'heart', label: '红桃 ♥' },
  { value: 'club', label: '梅花 ♣' },
  { value: 'diamond', label: '方块 ♦' }
]

// 动态计算可用的牌值
const cardValues = computed(() => {
  const values = getAvailableCardValues()
  return values.map(value => {
    // 将值映射到1-13范围内显示
    const normalizedValue = ((value - 1) % 13) + 1
    let label = normalizedValue.toString()
    
    if (normalizedValue === 1) label = 'A'
    if (normalizedValue === 11) label = 'J'
    if (normalizedValue === 12) label = 'Q'
    if (normalizedValue === 13) label = 'K'
    
    // 如果是多副牌，添加副数标识
    const deckNumber = Math.floor((value - 1) / 13) + 1
    if (deckNumber > 1) {
      label += `(${deckNumber})`
    }
    
    return { value, label }
  })
})

const submitForm = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  formRef.value.validate((valid: boolean) => {
    if (
      valid &&
      playerForm.value.age !== null &&
      currentTournament.value &&
      Array.isArray(currentTournament.value.players)
    ) {
      // 检查重复
      const exists = currentTournament.value.players.some(
        p => p.name === playerForm.value.name
      )
      if (exists) {
        ElMessage.warning('该选手姓名已被使用')
        return
      }
      
      // 添加到当前比赛
      currentTournament.value.players.push({
        id: Date.now(),
        name: playerForm.value.name,
        age: playerForm.value.age as number,
        contact: playerForm.value.contact,
        hasDrawn: false
      })
      
      // 重置表单
      playerForm.value.name = ''
      playerForm.value.age = null
      playerForm.value.contact = ''
      
      // 显示成功消息
      ElMessage({
        message: '选手信息添加成功',
        type: 'success'
      })
      
      // 保存更改到localStorage
      tournamentStore.saveToLocalStorage()
    }
  })
}

// 分组相关
const groupedPlayers = computed(() => {
  if (!currentTournament.value) return []
  
  // 根据group属性将选手分组
  const groups: {[key: number]: Player[]} = {}
  currentTournament.value.players.forEach(player => {
    if (player.group) {
      if (!groups[player.group]) {
        groups[player.group] = []
      }
      groups[player.group].push(player)
    }
  })
  
  // 对每个组内的选手按照牌值从小到大排序
  Object.values(groups).forEach(players => {
    players.sort((a, b) => {
      if (a.cardValue !== undefined && b.cardValue !== undefined) {
        // 将值映射到1-13范围内进行排序
        const normalizedValueA = ((a.cardValue - 1) % 13) + 1
        const normalizedValueB = ((b.cardValue - 1) % 13) + 1
        
        // 先按照牌值排序
        if (normalizedValueA !== normalizedValueB) {
          return normalizedValueA - normalizedValueB
        }
        
        // 牌值相同时，按照花色排序
        const suitOrder: Record<string, number> = {
          'spade': 1,
          'heart': 2,
          'club': 3,
          'diamond': 4
        }
        
        const suitValueA = a.cardSuit ? suitOrder[a.cardSuit] || 999 : 999
        const suitValueB = b.cardSuit ? suitOrder[b.cardSuit] || 999 : 999
        
        return suitValueA - suitValueB
      }
      return 0
    })
  })
  
  return Object.entries(groups).map(([groupId, players]) => ({
    groupId: Number(groupId),
    players
  }))
})

const hasGroups = computed(() => {
  return groupedPlayers.value.length > 0
})

// 筛选后的选手列表
const filteredPlayers = computed(() => {
  if (!currentTournament.value) return []
  
  const filtered = currentTournament.value.players.filter(player => {
    // 搜索条件
    const nameMatch = player.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    // 花色筛选
    const suitMatch = filterSuit.value ? player.cardSuit === filterSuit.value : true
    
    // 分组筛选
    const groupMatch = filterGroup.value !== null ? player.group === filterGroup.value : true
    
    return nameMatch && suitMatch && groupMatch
  })
  
  // 对选手进行排序：已抽签的选手按牌值从小到大排序，未抽签的选手保持原顺序
  return [...filtered].sort((a, b) => {
    // 如果两个选手都已抽签
    if (a.hasDrawn && b.hasDrawn && a.cardValue !== undefined && b.cardValue !== undefined) {
      // 将值映射到1-13范围内进行排序
      const normalizedValueA = ((a.cardValue - 1) % 13) + 1
      const normalizedValueB = ((b.cardValue - 1) % 13) + 1
      
      // 先按照牌值排序
      if (normalizedValueA !== normalizedValueB) {
        return normalizedValueA - normalizedValueB
      }
      
      // 牌值相同时，按照花色排序：黑桃、红桃、梅花、方块
      const suitOrder: Record<string, number> = {
        'spade': 1,
        'heart': 2,
        'club': 3,
        'diamond': 4
      }
      
      const suitValueA = a.cardSuit ? suitOrder[a.cardSuit] || 999 : 999
      const suitValueB = b.cardSuit ? suitOrder[b.cardSuit] || 999 : 999
      
      return suitValueA - suitValueB
    }
    
    // 已抽签的选手排在前面
    if (a.hasDrawn && !b.hasDrawn) return -1
    if (!a.hasDrawn && b.hasDrawn) return 1
    
    // 都未抽签时按ID排序
    return a.id - b.id
  })
})

// 未抽签选手数量
const undrawnPlayersCount = computed(() => {
  if (!currentTournament.value) return 0
  return currentTournament.value.players.filter(p => !p.hasDrawn).length
})

// 分组数量选择
const groupCountOptions = [
  { label: '2组', value: 2 },
  { label: '4组', value: 4 },
  { label: '8组', value: 8 }
]
const selectedGroupCount = ref(4) // 默认4组

const generateGroups = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (currentTournament.value.players.length < 8) {
    ElMessage({
      message: '选手数量不足，至少需要8名选手才能分组',
      type: 'warning'
    })
    return
  }
  
  // 检查是否所有选手都已抽签
  if (undrawnPlayersCount.value > 0) {
    ElMessage({
      message: `还有 ${undrawnPlayersCount.value} 名选手未抽签，请先完成抽签`,
      type: 'warning'
    })
    return
  }
  
  tableLoading.value = true
  
  // 使用setTimeout让UI有时间显示加载状态
  setTimeout(() => {
    try {
      // 获取当前比赛的选手
      const tournament = currentTournament.value
      if (!tournament) return
      
      // 清除之前的分组信息
      tournament.players.forEach(player => {
        player.group = undefined
      })
      
      // 获取已抽签的选手
      const drawnPlayers = tournament.players.filter(p => p.hasDrawn && p.cardSuit && p.cardValue !== undefined)
      
      if (drawnPlayers.length === 0) {
        ElMessage.warning('没有已抽签的选手可以分组')
        tableLoading.value = false
        return
      }
      
      // 根据选择的分组数量创建分组
      const groupCount = selectedGroupCount.value
      const groups: Record<number, Player[]> = {}
      
      // 初始化分组
      for (let i = 1; i <= groupCount; i++) {
        groups[i] = []
      }
      
      // 按照花色和点数分组
      if (groupCount === 2) {
        // 2组：黑桃和梅花为一组，红桃和方片为一组
        drawnPlayers.forEach(player => {
          if (!player.cardSuit) return
          
          if (player.cardSuit === 'spade' || player.cardSuit === 'club') {
            player.group = 1 // 黑桃和梅花
          } else if (player.cardSuit === 'heart' || player.cardSuit === 'diamond') {
            player.group = 2 // 红桃和方片
          }
          
          if (player.group && groups[player.group]) {
            groups[player.group].push(player)
          }
        })
      } else if (groupCount === 4) {
        // 4组：黑桃、红桃、梅花、方片各为一组
        const suitToGroup = {
          'spade': 1,   // 黑桃
          'heart': 2,   // 红桃
          'club': 3,    // 梅花
          'diamond': 4  // 方片
        }
        
        drawnPlayers.forEach(player => {
          if (!player.cardSuit) return
          
          const groupNumber = suitToGroup[player.cardSuit as keyof typeof suitToGroup]
          player.group = groupNumber
          
          if (groups[groupNumber]) {
            groups[groupNumber].push(player)
          }
        })
      } else if (groupCount === 8) {
        // 8组：每种花色分为2组（按点数分）
        const suitToGroups = {
          'spade': [1, 2],     // 黑桃分为两组
          'heart': [3, 4],     // 红桃分为两组
          'club': [5, 6],      // 梅花分为两组
          'diamond': [7, 8]    // 方片分为两组
        }
        
        drawnPlayers.forEach(player => {
          if (!player.cardSuit || player.cardValue === undefined) return
          
          const normalizedValue = ((player.cardValue - 1) % 13) + 1
          const groupOptions = suitToGroups[player.cardSuit as keyof typeof suitToGroups]
          
          if (groupOptions) {
            // 1-6点数为第一组，7-13点数为第二组
            const groupIndex = normalizedValue <= 6 ? 0 : 1
            const groupNumber = groupOptions[groupIndex]
            
            player.group = groupNumber
            if (groups[groupNumber]) {
              groups[groupNumber].push(player)
            }
          }
        })
      }
      
      // 对每个小组内的选手按点数排序（A-K）
      Object.values(groups).forEach(groupPlayers => {
        groupPlayers.sort((a, b) => {
          const normalizedValueA = ((a.cardValue || 0) - 1) % 13 + 1
          const normalizedValueB = ((b.cardValue || 0) - 1) % 13 + 1
          
          // 先按照牌值排序
          if (normalizedValueA !== normalizedValueB) {
            return normalizedValueA - normalizedValueB
          }
          
          // 牌值相同时，按照花色排序
          const suitOrder: Record<string, number> = {
            'spade': 1,
            'heart': 2,
            'club': 3,
            'diamond': 4
          }
          
          const suitValueA = a.cardSuit ? suitOrder[a.cardSuit] || 999 : 999
          const suitValueB = b.cardSuit ? suitOrder[b.cardSuit] || 999 : 999
          
          return suitValueA - suitValueB
        })
      })
      
      // 保存更改到localStorage
      tournamentStore.saveToLocalStorage()
      
      tableLoading.value = false
      
      // 计算每个组的人数
      const groupCounts = Object.entries(groups)
        .filter(([_, players]) => players.length > 0) // 过滤掉空组
        .map(([groupNum, players]) => 
          `${getGroupName(Number(groupNum))}组: ${players.length}人`
        ).join('，')
      
      ElMessage({
        message: `分组成功，${groupCounts}`,
        type: 'success'
      })
      
    } catch (error: any) {
      tableLoading.value = false
      ElMessage.error(`分组失败: ${error.message}`)
      console.error(error)
    }
  }, 100)
}

// 清除所有分组
const clearAllGroups = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (!hasGroups.value) {
    ElMessage.warning('当前没有分组数据')
    return
  }
  
  // 确认是否清除
  ElMessageBox.confirm('确定要清除所有选手的分组数据吗？', '清除分组', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 清除所有选手的分组信息
    currentTournament.value?.players.forEach(player => {
      player.group = undefined
    })
    
    // 保存更改到localStorage
    tournamentStore.saveToLocalStorage()
    
    ElMessage.success('已清除所有分组数据')
  }).catch(() => {
    // 用户取消操作
  })
}

// 获取组名称
const getGroupName = (groupNumber: number): string => {
  // 使用字母表示组名：A, B, C, D, E, F, G, H...
  if (groupNumber >= 1 && groupNumber <= 26) {
    return String.fromCharCode(64 + groupNumber) // ASCII: A=65, B=66, ...
  }
  return `${groupNumber}组`
}

const getSuitIcon = (suit: string | undefined) => {
  if (!suit) return ''
  switch(suit) {
    case 'spade': return '♠'
    case 'heart': return '♥'
    case 'club': return '♣'
    case 'diamond': return '♦'
    default: return ''
  }
}

const getSuitClass = (suit: string | undefined) => {
  if (!suit) return { 'text-black': true }
  return {
    'text-black': suit === 'spade' || suit === 'club',
    'text-red': suit === 'heart' || suit === 'diamond'
  }
}

const getCardValue = (value: number | undefined) => {
  if (value === undefined) return '未知'
  
  // 将值映射到1-13范围内
  const normalizedValue = ((value - 1) % 13) + 1
  
  if (normalizedValue === 1) return 'A'
  if (normalizedValue === 11) return 'J'
  if (normalizedValue === 12) return 'Q'
  if (normalizedValue === 13) return 'K'
  return normalizedValue.toString()
}

// 删除选手
const deletePlayer = (playerId: number) => {
  if (!currentTournament.value) return
  
  ElMessageBox.confirm('确定要删除该选手吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (!currentTournament.value) return
    const index = currentTournament.value.players.findIndex(p => p.id === playerId)
    if (index !== -1) {
      currentTournament.value.players.splice(index, 1)
      // 保存更改到localStorage
      tournamentStore.saveToLocalStorage()
      ElMessage.success('选手已删除')
    }
  }).catch(() => {})
}

// 编辑选手
const editPlayer = (player: Player) => {
  editForm.id = player.id
  editForm.name = player.name
  editForm.age = player.age
  editForm.contact = player.contact
  editDialogVisible.value = true
}

// 保存编辑
const saveEdit = () => {
  if (!currentTournament.value) return
  
  // 检查重复（除了自己）
  const exists = currentTournament.value.players.some(
    p => p.id !== editForm.id && p.name === editForm.name
  )
  
  if (exists) {
    ElMessage.warning('该选手姓名已被使用')
    return
  }
  
  // 更新选手信息
  const playerIndex = currentTournament.value.players.findIndex(p => p.id === editForm.id)
  if (playerIndex !== -1) {
    currentTournament.value.players[playerIndex].name = editForm.name
    currentTournament.value.players[playerIndex].age = editForm.age as number
    currentTournament.value.players[playerIndex].contact = editForm.contact
    
    // 保存更改到localStorage
    tournamentStore.saveToLocalStorage()
    
    // 关闭对话框
    editDialogVisible.value = false
    
    ElMessage.success('选手信息已更新')
  }
}

// 打开抽签对话框
const openDrawCardDialog = (player: Player) => {
  drawingPlayerId.value = player.id
  drawingPlayerName.value = player.name
  drawForm.cardSuit = player.cardSuit || ''
  drawForm.cardValue = player.cardValue || null
  drawForm.autoAssign = autoDrawEnabled.value
  drawCardDialogVisible.value = true
}

// 抽签
const drawCard = () => {
  if (!currentTournament.value || !drawingPlayerId.value) return
  
  // 关闭抽签对话框
  drawCardDialogVisible.value = false
  
  // 检查是否是重新抽签
  const player = currentTournament.value.players.find(p => p.id === drawingPlayerId.value)
  const isRedraw = player && player.hasDrawn
  
  if (drawForm.autoAssign) {
    // 自动抽签
    const existingCards = getAllAssignedCards()
    // 如果是重新抽签，从已分配的卡牌中移除当前选手的卡牌
    if (isRedraw && player && player.cardSuit && player.cardValue) {
      const index = existingCards.findIndex(
        card => card.suit === player.cardSuit && card.value === player.cardValue
      )
      if (index !== -1) {
        existingCards.splice(index, 1)
      }
    }
    
    const suits = ['spade', 'heart', 'club', 'diamond']
    const values = getAvailableCardValues()
    
    // 检查是否需要多副牌
    const totalCardsInOneDeck = suits.length * 13 // 一副牌有52张
    const usedCards = existingCards.length
    
    // 如果已使用的牌数接近一副牌的容量，提示使用多副牌
    if (usedCards >= totalCardsInOneDeck - 1) {
      ElMessage.info('已接近一副牌的容量上限，系统将自动使用多副扑克牌')
    }
    
    // 尝试生成不重复的牌
    let suit = suits[0]
    let value = values[0]
    let isUnique = false
    let attempts = 0
    const maxAttempts = 200 // 增加尝试次数，因为牌数可能会动态增加
    
    while (!isUnique && attempts < maxAttempts) {
      attempts++
      suit = suits[Math.floor(Math.random() * suits.length)]
      value = values[Math.floor(Math.random() * values.length)]
      
      // 检查是否重复
      isUnique = !existingCards.some(card => card.suit === suit && card.value === value)
    }
    
    if (!isUnique) {
      ElMessage.error('无法生成不重复的扑克牌，请手动选择或联系系统管理员')
      drawCardDialogVisible.value = true
      return
    }
    
    // 开始动画
    startDrawAnimation(suit, value)
  } else {
    // 手动抽签
    if (!drawForm.cardSuit || drawForm.cardValue === null) {
      ElMessage.warning('请选择花色和点数')
      drawCardDialogVisible.value = true
      return
    }
    
    // 检查是否已被使用（排除当前选手）
    const existingCards = getAllAssignedCards()
    // 如果是重新抽签，从已分配的卡牌中移除当前选手的卡牌
    if (isRedraw && player && player.cardSuit && player.cardValue) {
      const index = existingCards.findIndex(
        card => card.suit === player.cardSuit && card.value === player.cardValue
      )
      if (index !== -1) {
        existingCards.splice(index, 1)
      }
    }
    
    const isDuplicate = existingCards.some(
      card => card.suit === drawForm.cardSuit && card.value === drawForm.cardValue
    )
    
    if (isDuplicate) {
      ElMessage.warning('该扑克牌已被使用，请重新选择')
      drawCardDialogVisible.value = true
      return
    }
    
    // 开始动画
    startDrawAnimation(drawForm.cardSuit, drawForm.cardValue as number)
  }
}

// 开始抽签动画
const startDrawAnimation = (suit: string, value: number) => {
  // 设置动画卡牌
  animationCard.suit = suit
  animationCard.value = value
  animationCard.flipped = false
  animationCard.rotating = true
  
  // 显示动画对话框
  showAnimationDialog.value = true
  isDrawingAnimation.value = true
  
  // 提前分配扑克牌，但不显示结果
  if (drawingPlayerId.value) {
    // 在后台先完成数据操作
    assignCardToPlayer(drawingPlayerId.value, suit, value, false)
  }
  
  // 翻转卡牌动画
  setTimeout(() => {
    animationCard.flipped = true
    
    // 停止旋转
    setTimeout(() => {
      animationCard.rotating = false
      
      // 动画结束后关闭对话框
      setTimeout(() => {
        isDrawingAnimation.value = false
        showAnimationDialog.value = false
        
        // 显示成功消息
        if (drawingPlayerId.value && currentTournament.value) {
          const player = currentTournament.value.players.find(p => p.id === drawingPlayerId.value)
          if (player) {
            ElMessage.success(`选手 ${player.name} 成功抽取 ${getSuitName(suit)}${getCardValue(value)}`)
          }
        }
      }, 1000) // 缩短等待时间
    }, 500)
  }, 800) // 缩短等待时间
}

// 分配扑克牌给选手
const assignCardToPlayer = (playerId: number, cardSuit: string, cardValue: number, showMessage: boolean = true) => {
  if (!currentTournament.value) return
  
  const playerIndex = currentTournament.value.players.findIndex(p => p.id === playerId)
  if (playerIndex !== -1) {
    currentTournament.value.players[playerIndex].cardSuit = cardSuit
    currentTournament.value.players[playerIndex].cardValue = cardValue
    currentTournament.value.players[playerIndex].hasDrawn = true
    
    // 保存更改到localStorage
    tournamentStore.saveToLocalStorage()
    
    // 关闭对话框
    drawCardDialogVisible.value = false
    
    // 只在需要时显示消息
    if (showMessage) {
      ElMessage.success(`选手 ${currentTournament.value.players[playerIndex].name} 成功抽取 ${getSuitName(cardSuit)}${getCardValue(cardValue)}`)
    }
  }
}

// 批量导入选手
const handleImport = (file: File | undefined) => {
  if (!file || !currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛并上传文件')
    return false
  }
  
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = e.target?.result
      const workbook = XLSX.read(data, { type: 'binary' })
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]
      const json = XLSX.utils.sheet_to_json(worksheet)
      
      // 处理导入的数据
      const importedPlayers: any[] = []
      const invalidRows: number[] = []
      
      json.forEach((row: any, index: number) => {
        // 检查必要字段
        if (!row.name || !row.cardSuit || !row.cardValue) {
          invalidRows.push(index + 1)
          return
        }
        
        // 验证花色
        const validSuits = ['spade', 'heart', 'club', 'diamond']
        if (!validSuits.includes(row.cardSuit)) {
          invalidRows.push(index + 1)
          return
        }
        
        // 验证点数
        const cardValue = Number(row.cardValue)
        if (isNaN(cardValue) || cardValue < 1 || cardValue > 13) {
          invalidRows.push(index + 1)
          return
        }
        
        importedPlayers.push({
          id: Date.now() + index,
          name: row.name,
          cardSuit: row.cardSuit,
          cardValue: cardValue
        })
      })
      
      // 检查重复
      const duplicates = importedPlayers.filter(newPlayer => 
        currentTournament.value?.players.some(
          existingPlayer => 
            existingPlayer.name === newPlayer.name ||
            (existingPlayer.cardSuit === newPlayer.cardSuit && existingPlayer.cardValue === newPlayer.cardValue)
        )
      )
      
      // 添加不重复的选手
      const validPlayers = importedPlayers.filter(p => !duplicates.includes(p))
      if (validPlayers.length > 0 && currentTournament.value) {
        currentTournament.value.players.push(...validPlayers)
        tournamentStore.saveToLocalStorage()
        
        ElMessage.success(`成功导入 ${validPlayers.length} 名选手`)
      }
      
      // 显示错误信息
      if (invalidRows.length > 0 || duplicates.length > 0) {
        let message = ''
        if (invalidRows.length > 0) {
          message += `第 ${invalidRows.join(', ')} 行数据格式错误。`
        }
        if (duplicates.length > 0) {
          message += `${duplicates.length} 名选手重复。`
        }
        ElMessage.warning(message)
      }
      
      // 关闭对话框
      importDialogVisible.value = false
      fileList.value = []
      
    } catch (error) {
      ElMessage.error('导入失败，请检查文件格式')
    }
  }
  reader.readAsBinaryString(file)
  return false
}

// 导出选手名单
const exportPlayerList = () => {
  if (!currentTournament.value || currentTournament.value.players.length === 0) {
    ElMessage.warning('没有选手可导出')
    return
  }
  
  // 准备导出数据
  const exportData = currentTournament.value.players.map(player => {
    return {
      '姓名': player.name,
      '花色': getSuitName(player.cardSuit),
      '点数': getCardValue(player.cardValue),
      '分组': player.group || '未分组'
    }
  })
  
  // 创建工作表
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '选手名单')
  
  // 导出Excel文件
  XLSX.writeFile(workbook, `${currentTournament.value.name}-选手名单.xlsx`)
}

// 获取花色名称
const getSuitName = (suit: string | undefined) => {
  if (!suit) return '未知'
  switch(suit) {
    case 'spade': return '黑桃'
    case 'heart': return '红桃'
    case 'club': return '梅花'
    case 'diamond': return '方块'
    default: return suit
  }
}

// 测试数据相关
const testDataCount = ref(100)
const testDataDialogVisible = ref(false)
const testDataLoading = ref(false)
const testDataProgress = ref(0)

// 预赛相关
const preliminaryDialogVisible = ref(false)
const preliminaryMatches = ref<Array<{player1: Player, player2: Player}>>([])
const preliminaryLoading = ref(false)

// 抽签前分组相关
const preDrawGroupedPlayers = ref<Array<{groupId: number, players: Player[]}>>([])
const preDrawGroupCount = ref(4) // 默认分为4组

// 打开测试数据对话框
const openTestDataDialog = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  testDataDialogVisible.value = true
  testDataCount.value = 100
  testDataProgress.value = 0
}

// 添加测试选手 - 仅开发环境使用
const addTestPlayers = () => {
  testDataLoading.value = true
  testDataProgress.value = 0
  
  // 优化性能：使用批量处理方式
  setTimeout(() => {
    try {
      if (!currentTournament.value) {
        throw new Error('没有选择当前比赛')
      }
      
      const batchSize = 20 // 每批处理的选手数量
      const totalCount = testDataCount.value
      const totalBatches = Math.ceil(totalCount / batchSize)
      let processedCount = 0
      
      // 暂时禁用Vue的响应式更新
      const tournament = currentTournament.value
      const existingPlayers = tournament.players.length
      
      // 预先生成所有测试选手数据
      const allTestPlayers: Player[] = []
      
      // 批量处理函数
      const processBatch = (batchIndex: number) => {
        if (batchIndex >= totalBatches) {
          // 所有批次处理完成，一次性添加到数组
          tournament.players.push(...allTestPlayers)
          
          // 保存到localStorage
          tournamentStore.saveToLocalStorage()
          
          // 完成处理
          testDataLoading.value = false
          testDataDialogVisible.value = false
          ElMessage.success(`成功添加 ${allTestPlayers.length} 名测试选手`)
          return
        }
        
        // 处理当前批次
        const start = batchIndex * batchSize
        const end = Math.min(start + batchSize, totalCount)
        const batchCount = end - start
        
        // 生成当前批次的测试选手
        for (let i = 0; i < batchCount; i++) {
          const id = Date.now() + processedCount + i
          const randomName = `测试选手${existingPlayers + processedCount + i + 1}`
          const randomAge = Math.floor(Math.random() * 50) + 18 // 18-67岁
          const randomContact = `1${Math.floor(Math.random() * 9000000000) + 1000000000}` // 随机11位手机号
          
          allTestPlayers.push({
            id,
            name: randomName,
            age: randomAge,
            contact: randomContact,
            hasDrawn: false
          })
        }
        
        // 更新进度
        processedCount += batchCount
        testDataProgress.value = Math.floor((processedCount / totalCount) * 100)
        
        // 异步处理下一批
        setTimeout(() => processBatch(batchIndex + 1), 0)
      }
      
      // 开始批量处理
      processBatch(0)
    } catch (error: any) {
      testDataLoading.value = false
      ElMessage.error(`添加测试选手失败: ${error.message}`)
      console.error(error)
    }
  }, 100) // 给UI一点时间来显示加载状态
}

// 打开预赛对话框
const openPreliminaryDialog = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (undrawnPlayersCount.value > 0) {
    ElMessage.warning('还有选手未抽签，请先完成抽签')
    return
  }
  
  const groupedPlayersCount = currentTournament.value.players.filter(p => p.group !== undefined).length
  if (groupedPlayersCount === 0) {
    ElMessage.warning('请先进行分组')
    return
  }
  
  preliminaryLoading.value = true
  generatePreliminaryMatches()
  preliminaryDialogVisible.value = true
}

// 生成预赛配对
const generatePreliminaryMatches = () => {
  if (!currentTournament.value) return
  
  // 清空之前的匹配
  preliminaryMatches.value = []
  
  setTimeout(() => {
    try {
      if (!currentTournament.value) return
      
      const players = currentTournament.value.players.filter(p => p.hasDrawn && p.cardSuit && p.cardValue !== undefined)
      const matches: Array<{player1: Player, player2: Player}> = []
      
      // 1. 首先匹配相同花色和点数的选手
      const suitValueMap = new Map<string, Player[]>()
      
      // 构建花色-点数映射
      for (const player of players) {
        // 将牌值标准化到1-13范围
        const normalizedValue = ((player.cardValue as number) - 1) % 13 + 1
        const key = `${player.cardSuit}-${normalizedValue}`
        
        if (!suitValueMap.has(key)) {
          suitValueMap.set(key, [])
        }
        suitValueMap.get(key)?.push(player)
      }
      
      // 处理相同花色和点数的选手
      for (const [_, samePlayers] of suitValueMap.entries()) {
        // 如果有多个相同花色和点数的选手，两两配对
        for (let i = 0; i < samePlayers.length - 1; i += 2) {
          if (i + 1 < samePlayers.length) {
            matches.push({ 
              player1: samePlayers[i], 
              player2: samePlayers[i + 1] 
            })
          }
        }
      }
      
      // 2. 然后按组获取已分组但未配对的选手
      const groupedPlayersByGroup: Record<number, Player[]> = {}
      const usedPlayerIds = new Set<number>(
        matches.flatMap(match => [match.player1.id, match.player2.id])
      )
      
      currentTournament.value.players.forEach(player => {
        if (player.hasDrawn && player.group && !usedPlayerIds.has(player.id)) {
          if (!groupedPlayersByGroup[player.group]) {
            groupedPlayersByGroup[player.group] = []
          }
          groupedPlayersByGroup[player.group].push(player)
        }
      })
      
      // 处理每个组中剩余的选手
      Object.values(groupedPlayersByGroup).forEach(players => {
        // 确保每个组内的选手按照牌值排序（A-K）
        players.sort((a, b) => {
          const normalizedValueA = ((a.cardValue || 0) - 1) % 13 + 1
          const normalizedValueB = ((b.cardValue || 0) - 1) % 13 + 1
          
          // 先按照牌值排序
          if (normalizedValueA !== normalizedValueB) {
            return normalizedValueA - normalizedValueB
          }
          
          // 牌值相同时，按照花色排序
          const suitOrder: Record<string, number> = {
            'spade': 1,
            'heart': 2,
            'club': 3,
            'diamond': 4
          }
          
          const suitValueA = a.cardSuit ? suitOrder[a.cardSuit] || 999 : 999
          const suitValueB = b.cardSuit ? suitOrder[b.cardSuit] || 999 : 999
          
          return suitValueA - suitValueB
        })
        
        // 相邻选手互为对手
        for (let i = 0; i < players.length - 1; i += 2) {
          if (i + 1 < players.length) {
            matches.push({
              player1: players[i],
              player2: players[i + 1]
            })
          }
        }
      })
      
      // 3. 处理剩余的未配对选手（可能是因为组内有奇数人）
      const remainingPlayers = currentTournament.value.players.filter(
        p => p.hasDrawn && !usedPlayerIds.has(p.id) && 
        !matches.some(m => m.player1.id === p.id || m.player2.id === p.id)
      )
      
      // 如果有剩余选手，两两配对
      for (let i = 0; i < remainingPlayers.length - 1; i += 2) {
        if (i + 1 < remainingPlayers.length) {
          matches.push({
            player1: remainingPlayers[i],
            player2: remainingPlayers[i + 1]
          })
        }
      }
      
      // 一次性更新状态
      preliminaryMatches.value = matches
      preliminaryLoading.value = false
      
    } catch (error: any) {
      preliminaryLoading.value = false
      ElMessage.error(`生成预赛配对失败: ${error.message}`)
      console.error(error)
    }
  }, 100)
}

// 获取配对类型
const getMatchType = (player1: Player, player2: Player) => {
  if (!player1.cardSuit || !player2.cardSuit || player1.cardValue === undefined || player2.cardValue === undefined) {
    return { type: 'info', label: '未知' }
  }
  
  // 相同花色和点数
  if (player1.cardSuit === player2.cardSuit && player1.cardValue === player2.cardValue) {
    return { type: 'danger', label: '相同牌' }
  }
  
  // 相同花色不同点数
  if (player1.cardSuit === player2.cardSuit) {
    return { type: 'warning', label: '相同花色' }
  }
  
  // 不同花色不同点数
  return { type: 'info', label: '不同花色' }
}

// 获取特定类型的配对数量
const getMatchTypeCount = (type: 'same-all' | 'same-suit' | 'different') => {
  if (!preliminaryMatches.value.length) return 0
  
  return preliminaryMatches.value.filter(match => {
    const p1 = match.player1
    const p2 = match.player2
    
    if (type === 'same-all') {
      return p1.cardSuit === p2.cardSuit && p1.cardValue === p2.cardValue
    }
    
    if (type === 'same-suit') {
      return p1.cardSuit === p2.cardSuit && p1.cardValue !== p2.cardValue
    }
    
    return p1.cardSuit !== p2.cardSuit
  }).length
}

// 导入预赛
const importToPreliminary = () => {
  if (!currentTournament.value || preliminaryMatches.value.length === 0) return
  
  // 这里可以添加导入到预赛系统的逻辑
  // 例如：保存到store或者发送到后端API
  
  ElMessage.success(`成功导入${preliminaryMatches.value.length}场比赛到预赛系统`)
  preliminaryDialogVisible.value = false
  
  // 跳转到预赛页面
  router.push('/preliminary')
}

// 生成抽签前分组
const generatePreDrawGroups = () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (currentTournament.value.players.length < 8) {
    ElMessage({
      message: '选手数量不足，至少需要8名选手才能分组',
      type: 'warning'
    })
    return
  }
  
  tableLoading.value = true
  
  // 使用setTimeout让UI有时间显示加载状态
  setTimeout(() => {
    try {
      // 获取当前比赛的选手
      const tournament = currentTournament.value
      if (!tournament) return
      
      // 清除之前的抽签前分组信息（使用临时字段preDrawGroup）
      tournament.players.forEach(player => {
        player.preDrawGroup = undefined
      })
      
      // 按报名顺序分组
      const playerCount = tournament.players.length
      const groupCount = preDrawGroupCount.value
      const playersPerGroup = Math.ceil(playerCount / groupCount)
      
      // 批量处理分组
      const batchSize = 100
      const totalBatches = Math.ceil(playerCount / batchSize)
      
      // 创建组对象
      const groups: {[key: number]: Player[]} = {}
      for (let i = 1; i <= groupCount; i++) {
        groups[i] = []
      }
      
      // 批量处理函数
      const processBatch = (batchIndex: number) => {
        if (batchIndex >= totalBatches) {
          // 所有批次处理完成
          preDrawGroupedPlayers.value = Object.entries(groups).map(([groupId, players]) => ({
            groupId: Number(groupId),
            players
          }))
          
          // 保存更改到localStorage
          tournamentStore.saveToLocalStorage()
          
          tableLoading.value = false
          
          ElMessage({
            message: `抽签前分组成功，共分为 ${groupCount} 个小组`,
            type: 'success'
          })
          return
        }
        
        // 处理当前批次
        const start = batchIndex * batchSize
        const end = Math.min(start + batchSize, playerCount)
        
        for (let i = start; i < end; i++) {
          const player = tournament.players[i]
          const groupNumber = Math.floor(i / playersPerGroup) + 1
          
          if (groupNumber <= groupCount) {
            player.preDrawGroup = groupNumber
            groups[groupNumber].push(player)
          }
        }
        
        // 异步处理下一批
        setTimeout(() => processBatch(batchIndex + 1), 0)
      }
      
      // 开始批量处理
      processBatch(0)
    } catch (error: any) {
      tableLoading.value = false
      ElMessage.error(`分组失败: ${error.message}`)
      console.error(error)
    }
  }, 100)
}

// 自动分组
const autoGrouping = async () => {
  if (!currentTournament.value) {
    ElMessage.warning('请先创建或选择一个比赛')
    return
  }
  
  if (currentTournament.value.players.length < 8) {
    ElMessage.warning('选手数量不足，至少需要8名选手才能分组')
    return
  }
  
  tableLoading.value = true
  
  try {
    // 1. 先为所有未抽签的选手自动抽签
    const undrawnPlayers = currentTournament.value.players.filter(p => !p.hasDrawn)
    
    if (undrawnPlayers.length > 0) {
      ElMessage.info(`正在为${undrawnPlayers.length}名选手进行自动抽签...`)
      
      // 获取已分配的扑克牌
      const existingCards = getAllAssignedCards()
      const suits = ['spade', 'heart', 'club', 'diamond']
      const values = getAvailableCardValues()
      
      // 根据分组规则，尝试均衡分配花色
      const groupCount = selectedGroupCount.value
      const suitCounts = {
        'spade': 0,
        'heart': 0,
        'club': 0,
        'diamond': 0
      }
      
      // 统计已有花色分布
      currentTournament.value.players.forEach(player => {
        if (player.hasDrawn && player.cardSuit) {
          suitCounts[player.cardSuit as keyof typeof suitCounts]++
        }
      })
      
      // 为每个未抽签的选手分配扑克牌
      for (const player of undrawnPlayers) {
        let isUnique = false
        let suit = ''
        let value = 0
        let attempts = 0
        const maxAttempts = 200 // 增加尝试次数，因为牌数可能会动态增加
        
        // 找出当前数量最少的花色
        const sortedSuits = Object.entries(suitCounts)
          .sort(([, countA], [, countB]) => countA - countB)
          .map(([suit]) => suit)
        
        // 优先选择数量较少的花色，但仍然有一定随机性
        const preferredSuits = [...sortedSuits.slice(0, 2)]
        
        while (!isUnique && attempts < maxAttempts) {
          attempts++
          
          // 70%概率选择优先花色，30%概率完全随机
          if (Math.random() < 0.7 && preferredSuits.length > 0) {
            suit = preferredSuits[Math.floor(Math.random() * preferredSuits.length)]
          } else {
            suit = suits[Math.floor(Math.random() * suits.length)]
          }
          
          value = values[Math.floor(Math.random() * values.length)]
          
          // 检查是否重复
          isUnique = !existingCards.some(card => card.suit === suit && card.value === value)
        }
        
        if (isUnique) {
          // 分配扑克牌
          player.cardSuit = suit
          player.cardValue = value
          player.hasDrawn = true
          existingCards.push({ suit, value })
          
          // 更新花色计数
          suitCounts[suit as keyof typeof suitCounts]++
        } else {
          // 如果无法找到不重复的牌，可能需要增加牌值范围
          console.warn(`无法为选手 ${player.name} 找到不重复的牌，可能需要增加牌值范围`)
        }
      }
      
      // 保存更改
      tournamentStore.saveToLocalStorage()
    }
    
    // 2. 生成分组
    await new Promise(resolve => setTimeout(resolve, 500))
    generateGroups()
    
  } catch (error: any) {
    ElMessage.error(`自动分组失败: ${error.message}`)
    console.error(error)
  } finally {
    tableLoading.value = false
  }
}
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div class="header-content">
        <h1>
          <el-icon class="header-icon"><UserFilled /></el-icon>
          选手报名系统
        </h1>
        <p class="page-description">管理选手报名信息及扑克牌抽取分组</p>
      </div>
      
      <div v-if="currentTournament" class="tournament-info">
        <el-tag type="success" size="large" effect="dark">当前比赛：{{ currentTournament.name }}</el-tag>
        <el-tag type="info" size="large" effect="dark">邀请码：{{ currentTournament.code }}</el-tag>
        <el-tag type="primary" size="large" effect="dark">选手数量：{{ currentTournament.players.length }}</el-tag>
        
        <!-- 测试数据按钮 - 仅开发环境使用，上线时删除 -->
        <el-tooltip content="添加测试选手（仅开发环境使用）" placement="top">
          <el-button 
            class="test-data-button" 
            type="warning" 
            :icon="Cpu"
            @click="openTestDataDialog"
            size="small"
            round
          >
            生成测试数据
          </el-button>
        </el-tooltip>
      </div>
      <el-alert v-else title="请先创建或选择一个比赛" type="warning" :closable="false" show-icon />
    </div>
    
    <div v-if="currentTournament">
      <!-- 报名表单 -->
      <el-card class="registration-card">
        <template #header>
          <div class="card-header">
            <h2>选手报名</h2>
          </div>
        </template>
        
        <el-form
          ref="formRef"
          :model="playerForm"
          :rules="rules"
          label-width="80px"
          status-icon
          class="registration-form"
        >
          <el-row :gutter="15">
            <el-col :span="8">
              <el-form-item label="姓名" prop="name">
                <el-input 
                  v-model="playerForm.name" 
                  placeholder="请输入选手姓名"
                  :prefix-icon="UserFilled"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
            
            <el-col :span="6">
              <el-form-item label="年龄" prop="age">
                <el-input-number 
                  v-model="playerForm.age" 
                  :min="1" 
                  :max="120"
                  placeholder="年龄"
                  style="width: 100%"
                ></el-input-number>
              </el-form-item>
            </el-col>
            
            <el-col :span="10">
              <el-form-item label="联系方式" prop="contact">
                <el-input 
                  v-model="playerForm.contact" 
                  placeholder="请输入选手联系方式"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row>
            <el-col :span="24">
              <div class="action-buttons">
                <el-button 
                  type="primary" 
                  @click="submitForm" 
                  :icon="Plus"
                  class="action-button"
                  size="large"
                >
                  添加选手
                </el-button>
                
                <el-button 
                  type="success" 
                  @click="generateGroups" 
                  :disabled="!currentTournament || currentTournament.players.length < 8 || undrawnPlayersCount > 0"
                  :icon="Refresh"
                  class="action-button"
                  size="large"
                >
                  生成分组
                </el-button>
                
                <el-button 
                  type="info" 
                  @click="importDialogVisible = true" 
                  :icon="Upload"
                  class="action-button"
                  size="large"
                >
                  批量导入
                </el-button>
              </div>
            </el-col>
          </el-row>
        </el-form>
      </el-card>
      
      <!-- 选手列表 -->
      <el-card class="player-list-card">
        <template #header>
          <div class="card-header">
            <h2>已报名选手 ({{ currentTournament.players.length }})</h2>
            <el-tag type="info" size="small" v-if="currentTournament.players.length < 8">
              至少需要8名选手才能分组
            </el-tag>
          </div>
        </template>
          
          <!-- 搜索和筛选工具栏 -->
          <div class="search-toolbar">
            <div class="search-filters">
              <el-input
                v-model="searchQuery"
                placeholder="搜索选手姓名"
                clearable
                :prefix-icon="Search"
                class="search-input"
              ></el-input>
              
              <el-select 
                v-model="filterSuit" 
                placeholder="花色筛选" 
                clearable
                class="filter-select"
              >
                <template #prefix>
                  <el-icon><Filter /></el-icon>
                </template>
                <el-option
                  v-for="item in cardSuits"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <div class="card-option">
                    <span :class="['suit-icon', getSuitClass(item.value)]">{{ getSuitIcon(item.value) }}</span>
                    <span>{{ item.label }}</span>
                  </div>
                </el-option>
              </el-select>
              
              <el-select 
                v-model="filterGroup" 
                placeholder="分组筛选" 
                clearable
                class="filter-select"
              >
                <template #prefix>
                  <el-icon><Filter /></el-icon>
                </template>
                <el-option
                  v-for="i in 4"
                  :key="i"
                  :label="`第 ${i} 组`"
                  :value="i"
                ></el-option>
              </el-select>
            </div>
            
            <div class="toolbar-actions">
              <el-button 
                type="primary" 
                :icon="Download" 
                @click="exportPlayerList"
                :disabled="!currentTournament || currentTournament.players.length === 0"
                class="action-button"
              >
                导出Excel
              </el-button>
              
              <!-- 自动抽签按钮 -->
              <el-button 
                type="warning" 
                :icon="MagicStick" 
                @click="autoDraw"
                :disabled="!currentTournament || currentTournament.players.length === 0"
                class="action-button"
              >
                自动抽签
              </el-button>
              
              <!-- 抽签重置按钮 -->
              <el-button 
                type="danger" 
                :icon="RefreshRight" 
                @click="resetAllDraws"
                :disabled="!currentTournament || currentTournament.players.length === 0 || undrawnPlayersCount === currentTournament?.players.length"
                class="action-button"
              >
                抽签重置
              </el-button>
              
              <!-- 自动分组按钮 -->
              <el-button 
                type="success" 
                :icon="MagicStick" 
                @click="autoGrouping"
                :disabled="!currentTournament || currentTournament.players.length < 8"
              >
                自动分组
              </el-button>
            </div>
          </div>
          
          <!-- 筛选结果统计 -->
          <div class="filter-summary" v-if="currentTournament && currentTournament.players.length > 0">
            <el-tag type="info" effect="plain">
              共 {{ currentTournament.players.length }} 名选手，当前显示 {{ filteredPlayers.length }} 名
            </el-tag>
          </div>
          
          <el-table 
            :data="filteredPlayers" 
            style="width: 100%" 
            v-if="currentTournament.players.length > 0"
            :stripe="true"
            :border="true"
            class="player-table"
            row-class-name="player-table-row"
            v-loading="tableLoading"
            :default-sort="{prop: 'id', order: 'ascending'}"
            height="500"
          >
            <el-table-column type="index" label="序号" width="70" align="center"></el-table-column>
            <el-table-column prop="name" label="选手姓名" min-width="120">
              <template #default="scope">
                <div class="player-name-cell">
                  <el-avatar :size="32" :icon="UserFilled" class="player-avatar"></el-avatar>
                  <span class="player-name-text">{{ scope.row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="age" label="年龄" width="80" align="center"></el-table-column>
            <el-table-column prop="contact" label="联系方式" min-width="120"></el-table-column>
            <el-table-column label="抽签状态" width="120" align="center">
              <template #default="scope">
                <div v-if="scope.row.hasDrawn" class="card-display-compact">
                  <span 
                    :class="['card-suit-compact', getSuitClass(scope.row.cardSuit || '')]"
                  >
                    {{ getSuitIcon(scope.row.cardSuit || '') }}
                  </span>
                  <span class="card-value-compact">{{ scope.row.cardValue ? getCardValue(scope.row.cardValue) : '' }}</span>
                </div>
                <el-tag v-else size="small" type="warning" effect="plain">未抽签</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" align="center">
                            <template #default="scope">
                <div class="table-actions">
                  <el-tooltip content="编辑选手" placement="top" :disabled="groupedPlayers.length > 0">
                    <el-button 
                      type="primary" 
                      :icon="Edit" 
                      circle 
                      @click="editPlayer(scope.row)"
                      :disabled="groupedPlayers.length > 0"
                      class="action-button"
                    ></el-button>
                  </el-tooltip>
                  
                  <el-tooltip :content="scope.row.hasDrawn ? '重新抽签' : '抽签'" placement="top" :disabled="groupedPlayers.length > 0">
                    <el-button 
                      :type="scope.row.hasDrawn ? 'warning' : 'success'" 
                      :icon="MagicStick" 
                      circle 
                      @click="openDrawCardDialog(scope.row)"
                      :disabled="groupedPlayers.length > 0"
                      class="action-button"
                    ></el-button>
                  </el-tooltip>
                  
                  <el-tooltip content="删除选手" placement="top" :disabled="groupedPlayers.length > 0">
                <el-button 
                  type="danger" 
                  :icon="Delete" 
                  circle 
                  @click="deletePlayer(scope.row.id)"
                  :disabled="groupedPlayers.length > 0"
                      class="action-button"
                ></el-button>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty description="暂无选手信息" v-else></el-empty>
        </el-card>
    </div>
    
    <!-- 编辑选手对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑选手信息"
      width="500px"
    >
      <el-form
        :model="editForm"
        :rules="rules"
        label-width="80px"
        status-icon
      >
        <el-form-item label="姓名" prop="name">
          <el-input 
            v-model="editForm.name" 
            placeholder="请输入选手姓名"
          ></el-input>
        </el-form-item>
        
        <el-form-item label="年龄" prop="age">
          <el-input-number 
            v-model="editForm.age" 
            :min="1" 
            :max="120"
            placeholder="请输入选手年龄"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        
        <el-form-item label="联系方式" prop="contact">
          <el-input 
            v-model="editForm.contact" 
            placeholder="请输入选手联系方式"
          ></el-input>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 抽签对话框 -->
    <el-dialog
      v-model="drawCardDialogVisible"
      :title="`选手抽签 - ${drawingPlayerName}`"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="draw-card-container">
        <el-alert
          :title="drawingPlayerName + (drawingPlayerId && currentTournament?.players.find(p => p.id === drawingPlayerId)?.hasDrawn ? ' 已抽过签，可以重新抽签' : ' 请为选手分配一张扑克牌，可手动选择或自动抽取')"
          :type="drawingPlayerName && currentTournament?.players.find(p => p.id === drawingPlayerId)?.hasDrawn ? 'warning' : 'info'"
          :closable="false"
          style="margin-bottom: 20px"
        />
        
        <el-form :model="drawForm" label-width="80px">
          <el-form-item label="抽签方式">
            <el-radio-group v-model="drawForm.autoAssign">
              <el-radio :label="false">手动选择</el-radio>
              <el-radio :label="true">自动抽取</el-radio>
            </el-radio-group>
          </el-form-item>
          
          <template v-if="!drawForm.autoAssign">
            <el-form-item label="花色">
              <el-select v-model="drawForm.cardSuit" placeholder="请选择扑克牌花色" style="width: 100%">
                <el-option
                  v-for="item in cardSuits"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <div class="card-option">
                    <span :class="['suit-icon', getSuitClass(item.value)]">{{ getSuitIcon(item.value) }}</span>
                    <span>{{ item.label }}</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            
            <el-form-item label="点数">
              <el-select v-model="drawForm.cardValue" placeholder="请选择扑克牌点数" style="width: 100%">
                <el-option
                  v-for="item in cardValues"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <span class="card-value-option">{{ item.label }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </template>
          
          <el-form-item v-else>
            <div class="auto-draw-hint">
              系统将随机生成一张未被使用的扑克牌
            </div>
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="drawCardDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="drawCard" :icon="MagicStick">
            {{ drawForm.autoAssign ? '自动抽签' : '确认选择' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 抽签动画对话框 -->
    <el-dialog
      v-model="showAnimationDialog"
      :title="`选手抽签 - ${drawingPlayerName}`"
      width="400px"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="card-animation-container">
        <div class="animation-message">
          <template v-if="!animationCard.flipped">
            <h3>正在抽取扑克牌...</h3>
            <p>请稍候，系统正在为选手分配扑克牌</p>
          </template>
          <template v-else>
            <h3>抽签成功！</h3>
            <p>选手 {{ drawingPlayerName }} 抽取了：</p>
          </template>
        </div>
        
        <div 
          class="poker-card" 
          :class="{ 
            'flipped': animationCard.flipped,
            'rotating': animationCard.rotating
          }"
        >
          <div class="poker-card-back">
            <div class="card-pattern"></div>
          </div>
          <div class="poker-card-front">
            <div 
              class="card-content"
              :class="getSuitClass(animationCard.suit)"
            >
              <div class="card-corner top-left">
                <div class="card-value">{{ animationCard.value ? getCardValue(animationCard.value) : '' }}</div>
                <div class="card-suit-small">{{ getSuitIcon(animationCard.suit) }}</div>
              </div>
              
              <div class="card-center">
                <div class="card-suit-big">{{ getSuitIcon(animationCard.suit) }}</div>
              </div>
              
              <div class="card-corner bottom-right">
                <div class="card-value">{{ animationCard.value ? getCardValue(animationCard.value) : '' }}</div>
                <div class="card-suit-small">{{ getSuitIcon(animationCard.suit) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 批量导入对话框 -->
    <el-dialog
      v-model="importDialogVisible"
      title="批量导入选手"
      width="500px"
    >
      <el-upload
        ref="uploadRef"
        action="#"
        :auto-upload="false"
        :on-change="(file: any) => fileList = [file]"
        :file-list="fileList"
        :limit="1"
        :on-exceed="() => fileList = []"
        accept=".xlsx,.xls"
      >
        <el-button type="primary" :icon="Upload">选择Excel文件</el-button>
        <template #tip>
          <div class="el-upload__tip">
            请上传Excel文件，文件应包含name(姓名)、cardSuit(花色)、cardValue(点数)列
          </div>
        </template>
      </el-upload>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleImport(fileList[0]?.raw)" 
            :disabled="fileList.length === 0"
          >
            导入
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 测试数据对话框 - 仅开发环境使用，上线时删除 -->
    <el-dialog
      v-model="testDataDialogVisible"
      title="生成测试数据"
      width="500px"
      :close-on-click-modal="!testDataLoading"
      :close-on-press-escape="!testDataLoading"
      :show-close="!testDataLoading"
    >
      <div class="test-data-dialog-content">
        <el-alert
          title="警告：此功能仅用于开发测试，上线前应删除"
          type="warning"
          show-icon
          :closable="false"
          style="margin-bottom: 20px"
        />
        
        <el-form label-position="top">
          <el-form-item label="生成选手数量">
            <el-input-number
              v-model="testDataCount"
              :min="1"
              :max="200"
              :step="10"
              :disabled="testDataLoading"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>
        
        <div v-if="testDataLoading" class="progress-container">
          <el-progress 
            :percentage="testDataProgress" 
            :format="() => `${testDataProgress}%`"
            :stroke-width="18"
            status="success"
          />
          <div class="progress-text">
            正在生成测试数据，请稍候...
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            @click="testDataDialogVisible = false"
            :disabled="testDataLoading"
          >
            取消
          </el-button>
          <el-button 
            type="primary" 
            @click="addTestPlayers"
            :loading="testDataLoading"
            :disabled="testDataLoading"
          >
            开始生成
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 预赛对话框 -->
    <el-dialog
      v-model="preliminaryDialogVisible"
      title="预赛配对结果"
      width="700px"
    >
      <div class="preliminary-dialog-content">
        <el-alert
          title="系统已根据分组结果生成预赛配对，每个小组内相邻选手互为对手"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        />
        
        <el-skeleton :loading="preliminaryLoading" animated :rows="10">
          <template #default>
            <div v-if="preliminaryMatches.length > 0">
              <el-table
                :data="preliminaryMatches"
                style="width: 100%"
                :stripe="true"
                :border="true"
                class="preliminary-table"
              >
                <el-table-column label="场次" type="index" width="60" align="center"></el-table-column>
                <el-table-column label="选手1" min-width="200">
                  <template #default="scope">
                    <div class="match-player">
                      <div class="match-player-info">
                        <span class="match-player-name">{{ scope.row.player1.name }}</span>
                        <el-tag size="small" effect="plain">
                          {{ getGroupName(scope.row.player1.group || 0) }}组
                        </el-tag>
                      </div>
                      <div class="match-player-card">
                        <span :class="['card-suit', getSuitClass(scope.row.player1.cardSuit)]">
                          {{ getSuitIcon(scope.row.player1.cardSuit) }}
                        </span>
                        <span class="card-value">{{ getCardValue(scope.row.player1.cardValue) }}</span>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="VS" width="60" align="center">
                  <template #default>
                    <div class="match-vs">VS</div>
                  </template>
                </el-table-column>
                <el-table-column label="选手2" min-width="200">
                  <template #default="scope">
                    <div class="match-player">
                      <div class="match-player-info">
                        <span class="match-player-name">{{ scope.row.player2.name }}</span>
                        <el-tag size="small" effect="plain">
                          {{ getGroupName(scope.row.player2.group || 0) }}组
                        </el-tag>
                      </div>
                      <div class="match-player-card">
                        <span :class="['card-suit', getSuitClass(scope.row.player2.cardSuit)]">
                          {{ getSuitIcon(scope.row.player2.cardSuit) }}
                        </span>
                        <span class="card-value">{{ getCardValue(scope.row.player2.cardValue) }}</span>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="配对类型" width="120" align="center">
                  <template #default="scope">
                    <el-tag 
                      :type="getMatchType(scope.row.player1, scope.row.player2).type" 
                      effect="light"
                    >
                      {{ getMatchType(scope.row.player1, scope.row.player2).label }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
              
              <div class="match-summary">
                <el-descriptions :column="3" border>
                  <el-descriptions-item label="总场次">{{ preliminaryMatches.length }}</el-descriptions-item>
                  <el-descriptions-item label="相同花色点数">
                    {{ getMatchTypeCount('same-all') }}
                  </el-descriptions-item>
                  <el-descriptions-item label="相同花色">
                    {{ getMatchTypeCount('same-suit') }}
                  </el-descriptions-item>
                  <el-descriptions-item label="不同花色">
                    {{ getMatchTypeCount('different') }}
                  </el-descriptions-item>
                  <el-descriptions-item label="未配对选手">
                    {{ currentTournament?.players.filter(p => p.hasDrawn).length 
                      ? currentTournament.players.filter(p => p.hasDrawn).length - preliminaryMatches.length * 2 
                      : 0 }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </div>
            <el-empty v-else description="没有可配对的选手" />
          </template>
        </el-skeleton>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="preliminaryDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="importToPreliminary" 
            :disabled="preliminaryMatches.length === 0"
            :icon="Trophy"
          >
            导入预赛
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 分组模块 -->
    <el-card class="group-card">
      <template #header>
        <div class="card-header">
          <h2>选手分组管理</h2>
          <div class="group-actions">
            <!-- 清除分组按钮 -->
            <el-tooltip content="清除所有选手的分组数据" placement="top">
              <el-button 
                type="danger" 
                :icon="Delete"
                @click="clearAllGroups"
                :disabled="!hasGroups"
                class="group-action-button"
              >
                清除分组
              </el-button>
            </el-tooltip>
            
            <!-- 导入预赛按钮 -->
            <el-tooltip content="将已分组选手导入预赛系统" placement="top">
              <el-button 
                type="success" 
                :icon="Trophy"
                @click="openPreliminaryDialog"
                :disabled="undrawnPlayersCount > 0 || !hasGroups"
                class="group-action-button"
              >
                导入预赛
              </el-button>
            </el-tooltip>
          </div>
        </div>
      </template>
      
      <div class="post-draw-group">
        <el-alert
          title="选手分组：按花色和点数分组，2组时黑桃/梅花为一组、红桃/方片为一组；4组时按花色分组；8组时每种花色分为2组。每组内按A-K排序，相同花色点数互为对手"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        />
        
        <div class="post-draw-actions">
          <div class="group-controls">
            <el-button 
              type="primary" 
              @click="generateGroups"
              :disabled="!currentTournament || currentTournament.players.length < 8 || undrawnPlayersCount > 0"
            >
              重新分组
            </el-button>
            
            <el-select 
              v-model="selectedGroupCount" 
              placeholder="分组数量" 
              class="group-count-select"
              :disabled="!currentTournament || currentTournament.players.length < 8 || undrawnPlayersCount > 0"
            >
              <el-option
                v-for="item in groupCountOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </div>
          
          <el-tag v-if="undrawnPlayersCount > 0" type="warning" effect="dark">
            还有 {{ undrawnPlayersCount }} 名选手未抽签
          </el-tag>
        </div>
        
        <div v-if="groupedPlayers.length > 0" class="group-tables">
          <h3>分组结果</h3>
          <div class="group-summary">
            <el-tag v-for="(group, index) in groupedPlayers" :key="index" type="success" class="group-tag">
              {{ getGroupName(Number(group.groupId)) }}组: {{ group.players.length }}人
            </el-tag>
          </div>
          
          <div class="group-cards-container">
            <el-row :gutter="20">
              <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="6" v-for="group in groupedPlayers" :key="group.groupId" class="group-col">
                <el-card class="group-card-item" :body-style="{ padding: '0px' }">
                  <div class="group-card-header" :class="`group-${group.groupId}`">
                    <h3>{{ getGroupName(Number(group.groupId)) }}组</h3>
                    <el-tag size="small" type="info">{{ group.players.length }}人</el-tag>
                  </div>
                  
                  <div class="group-card-body">
                    <el-scrollbar height="300px">
                      <div class="player-list">
                        <div v-for="(player, index) in group.players" :key="player.id" class="player-item">
                          <div class="player-info">
                            <span class="player-index">{{ index + 1 }}</span>
                            <span class="player-name">{{ player.name }}</span>
                          </div>
                          <div class="player-card-mini">
                            <span :class="['card-suit-mini', getSuitClass(player.cardSuit)]">
                              {{ getSuitIcon(player.cardSuit) }}
                            </span>
                            <span class="card-value-mini">{{ getCardValue(player.cardValue) }}</span>
                          </div>
                        </div>
                      </div>
                    </el-scrollbar>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </div>
        <el-empty v-else description="暂无分组" />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
/* 全局样式变量 */
:root {
  --primary-gradient: linear-gradient(135deg, #1890ff, #096dd9);
  --card-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.08), 0 9px 28px 0 rgba(0, 0, 0, 0.05);
  --card-hover-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.15), 0 18px 36px 0 rgba(0, 0, 0, 0.1);
  --border-radius: 8px;
  --transition-speed: 0.3s;
}

/* 页面标题区域 */
.page-header {
  margin-bottom: 24px;
  padding: 20px;
  border-radius: var(--border-radius);
  background: var(--primary-gradient);
  color: white;
  box-shadow: var(--card-shadow);
}

.page-header h1 {
  display: flex;
  align-items: center;
  font-size: 2rem;
  margin: 0 0 10px 0;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.tournament-info {
  margin-top: 15px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.header-icon {
  margin-right: 12px;
  font-size: 1.8rem;
  color: rgba(255, 255, 255, 0.9);
}

.page-description {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.1rem;
  margin: 0;
}

/* 卡片样式 */
.registration-card,
.player-list-card,
.group-card {
  margin-bottom: 24px;
  border-radius: var(--border-radius);
  box-shadow: var(--card-shadow);
  transition: box-shadow var(--transition-speed);
}

.registration-card:hover,
.player-list-card:hover,
.group-card:hover {
  box-shadow: var(--card-hover-shadow);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #ebeef5;
}

.card-header h2 {
  margin: 0;
  font-size: 1.3rem;
  color: #303133;
  font-weight: 600;
}

/* 扑克牌样式 */
.text-red {
  color: #f56c6c;
}

.text-black {
  color: #303133;
}

.card-display {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  padding: 8px;
  border-radius: 4px;
}

.card-suit {
  font-size: 1.4rem;
  margin-right: 5px;
}

.card-value {
  font-weight: 600;
  font-size: 1.2rem;
}

/* 紧凑型扑克牌样式 */
.card-display-compact {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  padding: 4px 6px;
  border-radius: 4px;
  height: 28px;
}

.card-suit-compact {
  font-size: 1rem;
  margin-right: 3px;
}

.card-value-compact {
  font-weight: 600;
  font-size: 0.9rem;
}

/* 表单样式 */
.el-form-item {
  margin-bottom: 24px;
}

.registration-form :deep(.el-form-item__label) {
  padding-bottom: 0;
}

.registration-form :deep(.el-form-item) {
  margin-bottom: 15px;
}

.el-form :deep(.el-input__wrapper),
.el-form :deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1) inset;
}

.el-form :deep(.el-input__wrapper:hover),
.el-form :deep(.el-select__wrapper:hover) {
  box-shadow: 0 0 0 1px #1890ff inset;
}

/* 表格样式 */
.el-table {
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.el-table :deep(th.el-table__cell) {
  background-color: #f8f9fa;
  color: #606266;
  font-weight: 600;
}

/* 搜索工具栏 */
.search-toolbar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: var(--border-radius);
}

/* 视图切换 */
.view-toggle {
  margin: 20px 0;
  text-align: center;
}

/* 卡片视图 */
.player-cards {
  margin-top: 24px;
}

.player-card {
  margin-bottom: 24px;
  transition: all var(--transition-speed);
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: var(--card-shadow);
  border: none;
}

.player-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--card-hover-shadow);
}

.player-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-bottom: 1px solid #ebeef5;
}

.player-name {
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.player-card-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 25px 0;
  background: #fff;
}

.player-card-suit {
  font-size: 48px;
  margin-bottom: 15px;
}

.player-card-value {
  font-size: 36px;
  font-weight: 700;
}

.player-card-footer {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-top: 1px solid #ebeef5;
}

/* 按钮样式增强 */
.action-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
  justify-content: center;
}

.action-button {
  transition: all 0.3s;
}

.action-button:hover {
  transform: translateY(-2px);
}

/* 测试数据按钮 - 开发环境专用 */
.test-data-button {
  margin-top: 10px;
  background-color: #e6a23c;
  border-color: #e6a23c;
}

.test-data-button:hover {
  background-color: #d48f1e;
  border-color: #d48f1e;
}

/* 搜索工具栏增强 */
.search-filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  flex: 1;
}

.search-input {
  width: 220px;
}

.filter-select {
  width: 150px;
}

.toolbar-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-summary {
  margin: 10px 0;
}

/* 表格增强 */
.player-table {
  margin-top: 15px;
}

.player-table-row:hover > td {
  background-color: #f0f9ff !important;
}

.player-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.player-name-text {
  font-weight: 500;
}

.player-avatar {
  background-color: #e6f7ff;
  color: #1890ff;
}

.table-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

/* 卡片增强 */
.player-card-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100px;
  height: 140px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  position: relative;
  margin: 0 auto;
}

/* 抽签对话框样式 */
.draw-card-container {
  padding: 15px;
}

.auto-draw-hint {
  color: #606266;
  font-style: italic;
  margin: 15px 0;
  text-align: center;
}

/* 抽签动画样式 */
.card-animation-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  min-height: 300px;
}

.animation-message {
  text-align: center;
  margin-bottom: 30px;
}

.animation-message h3 {
  font-size: 1.5rem;
  margin-bottom: 10px;
  color: #303133;
}

.animation-message p {
  color: #606266;
  font-size: 1rem;
}

.poker-card {
  width: 180px;
  height: 250px;
  perspective: 1000px;
  margin: 0 auto;
}

.poker-card.rotating {
  animation: cardRotate 2s infinite linear;
}

.poker-card.flipped .poker-card-back {
  transform: rotateY(180deg);
}

.poker-card.flipped .poker-card-front {
  transform: rotateY(0deg);
}

.poker-card-back,
.poker-card-front {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  transition: transform 0.8s;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.poker-card-back {
  background-color: #1890ff;
  transform: rotateY(0deg);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.card-pattern {
  width: 90%;
  height: 90%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 5px;
  background-image: repeating-linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.1) 10px,
    transparent 10px,
    transparent 20px
  );
}

.poker-card-front {
  background-color: white;
  transform: rotateY(-180deg);
  padding: 10px;
}

.card-content {
  width: 100%;
  height: 100%;
  position: relative;
  border: 1px solid #e0e0e0;
  border-radius: 5px;
}

.card-corner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.top-left {
  top: 8px;
  left: 8px;
}

.bottom-right {
  bottom: 8px;
  right: 8px;
  transform: rotate(180deg);
}

.card-value {
  font-size: 24px;
  font-weight: bold;
  line-height: 1;
}

.card-suit-small {
  font-size: 20px;
  line-height: 1;
}

.card-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.card-suit-big {
  font-size: 80px;
  line-height: 1;
}

.text-red .card-value,
.text-red .card-suit-small,
.text-red .card-suit-big {
  color: #f56c6c;
}

.text-black .card-value,
.text-black .card-suit-small,
.text-black .card-suit-big {
  color: #303133;
}

@keyframes cardRotate {
  from {
    transform: rotateZ(0deg);
  }
  to {
    transform: rotateZ(360deg);
  }
}

/* 表单增强 */
.card-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.suit-icon {
  font-size: 18px;
}

.card-value-option {
  font-size: 16px;
  font-weight: 500;
}

/* 测试数据对话框样式 */
.test-data-dialog-content {
  padding: 10px;
}

.progress-container {
  margin-top: 30px;
  text-align: center;
}

.progress-text {
  margin-top: 15px;
  color: #606266;
  font-size: 14px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .page-header h1 {
    font-size: 1.5rem;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .search-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
}

/* 预赛相关样式 */
.preliminary-button {
  margin-top: 10px;
  background-color: #67c23a;
  border-color: #67c23a;
}

.preliminary-button:hover {
  background-color: #5daf34;
  border-color: #5daf34;
}

/* 分组模块相关样式 */
.group-card {
  margin-top: 24px;
}

.group-actions {
  display: flex;
  gap: 10px;
}

.group-action-button {
  transition: all 0.3s;
}

.group-action-button:hover {
  transform: translateY(-2px);
}

.pre-draw-group,
.post-draw-group {
  padding: 10px 0;
}

.pre-draw-actions,
.post-draw-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 20px;
}

.group-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.group-count-select {
  width: 100px;
}

.group-tables {
  margin-top: 20px;
}

.group-tables h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #606266;
}

.group-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}

.group-tag {
  font-size: 14px;
  padding: 6px 12px;
}

/* 分组卡片视图样式 */
.group-cards-container {
  margin-top: 20px;
}

.group-col {
  margin-bottom: 20px;
}

.group-card-item {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
  height: 100%;
}

.group-card-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.group-card-header {
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.group-card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

/* 分组卡片颜色 */
.group-1 {
  background-color: #f0f9eb;
  border-bottom: 2px solid #67c23a;
}

.group-2 {
  background-color: #ecf5ff;
  border-bottom: 2px solid #409eff;
}

.group-3 {
  background-color: #fdf6ec;
  border-bottom: 2px solid #e6a23c;
}

.group-4 {
  background-color: #fef0f0;
  border-bottom: 2px solid #f56c6c;
}

.group-5 {
  background-color: #f4f4f5;
  border-bottom: 2px solid #909399;
}

.group-6 {
  background-color: #e8f4ff;
  border-bottom: 2px solid #337ecc;
}

.group-7 {
  background-color: #f0faff;
  border-bottom: 2px solid #53a8ff;
}

.group-8 {
  background-color: #f5f7fa;
  border-bottom: 2px solid #c0c4cc;
}

.group-card-body {
  padding: 0;
}

.player-list {
  padding: 10px;
}

.player-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.player-item:hover {
  background-color: #f5f7fa;
}

.player-item:last-child {
  border-bottom: none;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.player-index {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  background-color: #f0f0f0;
  font-size: 12px;
  color: #606266;
}

.player-name {
  font-weight: 500;
  color: #303133;
}

.player-card-mini {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #f8f9fa;
  padding: 4px 8px;
  border-radius: 4px;
}

.card-suit-mini {
  font-size: 16px;
}

.card-value-mini {
  font-size: 14px;
  font-weight: 600;
}

/* 预赛相关样式 */
.preliminary-dialog-content {
  padding: 10px;
}

.preliminary-table {
  margin-bottom: 20px;
}

.match-player {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.match-player-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.match-player-name {
  font-weight: 600;
  font-size: 14px;
}

.match-player-card {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  padding: 4px 8px;
  border-radius: 4px;
  margin-left: 10px;
}

.match-vs {
  font-weight: 700;
  color: #909399;
  font-size: 16px;
}

.match-summary {
  margin-top: 20px;
}
</style> 