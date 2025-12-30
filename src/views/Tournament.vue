<script setup lang="ts">
import { ref, computed, onMounted, reactive, onBeforeUnmount, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePlayerStore } from '../stores/player'
import { useTournamentStore } from '../stores/tournament'
import { generateTestPlayers } from '../utils/generateTestData'
import type { Player } from '../stores/player'
import type { Match } from '../stores/tournament'
import { ArrowLeft } from '@element-plus/icons-vue'
// 导入TournamentBracket组件
import TournamentBracket from '../components/TournamentBracket.vue'

const playerStore = usePlayerStore()
const tournamentStore = useTournamentStore()

onMounted(() => {
  console.log('Tournament page mounted')
  tournamentStore.loadFromLocalStorage()
})

// 模拟数据
const mockData = reactive({
  useMock: false,
  round1: [] as any[],
  round2: [] as any[],
  round3: [] as any[],
  round4: [] as any[]
})

// 败者组第一轮data-source到选手的初始映射表
// 这个映射在选手被分配到败者组第一轮时建立，不会因为选手移动而改变
// key: data-source (如 "1-2"), value: 选手ID
const loserRound1DataSourceToPlayerMap = reactive<Map<string, number>>(new Map())

// 获取当前比赛ID
const currentTournamentId = computed(() => tournamentStore.currentTournamentId)

// 获取当前比赛
const currentTournament = computed(() => {
  if (!currentTournamentId.value) return null
  try {
    return tournamentStore.getTournamentById(currentTournamentId.value)
  } catch (error) {
    console.error('Error in currentTournament computed:', error)
    return null
  }
})

// 比赛状态
const preliminaryFinished = computed(() => currentTournament.value?.preliminaryFinished || false)
const tournamentStarted = computed(() => (currentTournament.value?.currentRound || 0) > 0)
const currentRound = computed(() => currentTournament.value?.currentRound || 0)

// 获取晋级选手
const qualifiedPlayers = computed(() => {
  if (!preliminaryFinished.value || !currentTournamentId.value) return []
  
  try {
    // 从预赛结果中获取晋级选手
    return tournamentStore.getPreliminaryResults(currentTournamentId.value)
  } catch (error) {
    console.error('Error in qualifiedPlayers computed:', error)
    return []
  }
})

// 开始正赛
const startTournament = () => {
  if (!preliminaryFinished.value || !currentTournamentId.value) {
    ElMessage.warning('请先完成预赛')
    return
  }
  
  if (qualifiedPlayers.value.length < 4) {
    ElMessage.warning('晋级选手不足，无法开始正赛')
    return
  }
  
  ElMessageBox.confirm('确定要开始正赛吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (currentTournamentId.value) {
      tournamentStore.initializeTournamentMatches(currentTournamentId.value, qualifiedPlayers.value)
      ElMessage.success('正赛已开始')
    }
  }).catch(() => {})
}

// 初始化测试数据
const initializeTestData = async () => {
  let loadingMessage: any = null
  
  try {
    console.log('开始初始化测试数据...')
    
    // 检查是否有当前比赛，如果没有则创建一个
    if (!tournamentStore.currentTournamentId) {
      console.log('没有当前比赛，创建一个新的测试比赛')
      const newTournament = {
        id: Date.now(),
        name: '测试比赛',
        code: 'TEST' + Date.now(),
        createdAt: new Date().toISOString(),
        nextMatchId: 1,
        players: [],
        matches: [],
        currentRound: 0,
        preliminaryFinished: false,
        tournamentStarted: false
      }
      
      tournamentStore.tournaments = [newTournament]
      tournamentStore.currentTournamentId = newTournament.id
      tournamentStore.saveToLocalStorage()
      console.log('已创建新的测试比赛，ID:', newTournament.id)
    }
    
    // 显示加载状态
    loadingMessage = ElMessage({
      message: '正在生成测试数据，请稍候...',
      type: 'info',
      duration: 0,
      showClose: false
    })
    
    // 生成32个测试选手
    console.log('正在生成测试选手...')
    const count = await generateTestPlayers(32)
      console.log(`成功生成 ${count} 个测试选手`)
      
    // 更新加载消息
    if (loadingMessage) {
      loadingMessage.close()
    }
    loadingMessage = ElMessage({
      message: '正在更新对阵图...',
      type: 'info',
      duration: 0,
      showClose: false
    })
      
    // 等待一小段时间确保DOM更新
    await new Promise(resolve => setTimeout(resolve, 100))
      
      // 更新对阵图中的选手名称
    await updateBracketPlayerNames()
      
      // 关闭加载消息
    if (loadingMessage) {
      loadingMessage.close()
    }
      
      console.log('测试数据初始化完成')
    
    // 显示详细的结果信息
    setTimeout(() => {
      ElMessage({
        message: '测试数据初始化完成！请查看对阵图中的选手姓名。',
        type: 'success',
        duration: 3000,
        showClose: true
      })
    }, 1000)
    
  } catch (error) {
    console.error('初始化测试数据失败:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    
    // 确保关闭加载消息
    if (loadingMessage) {
      loadingMessage.close()
    }
    
    ElMessage.error('初始化测试数据失败: ' + errorMessage)
  }
}

// 重置对阵图视图
const resetBracketView = () => {
  console.log('重置对阵图视图')
  
  // 清除所有比赛结果
  matchResults.value.clear()
  
  // 重置所有胜者组选手框
  for (let i = 1; i <= 16; i++) {
    clearWinnerGroupPosition(i)
  }
  
  // 重置所有败者组选手框
  for (let i = 1; i <= 16; i++) {
    clearLoserGroupPosition(i)
  }
  
  // 重置初始选手框
  for (let i = 1; i <= 32; i++) {
    const element = document.querySelector(`[data-player-id="${i}"]`) as HTMLElement
    if (element) {
      element.style.backgroundColor = ''
      element.style.borderColor = ''
      element.style.color = ''
      element.style.fontWeight = ''
      element.style.borderWidth = ''
      element.style.opacity = ''
      element.style.transform = ''
      element.style.boxShadow = ''
      element.innerHTML = element.textContent || `选手${i}`
    }
  }
  
  ElMessage.success('对阵图视图已重置')
}

// 调试信息函数
const debugInfo = () => {
  console.log('=== 调试信息 ===')
  console.log('当前比赛ID:', tournamentStore.currentTournamentId)
  
  if (tournamentStore.currentTournamentId) {
    const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
    if (currentTournament) {
      console.log('比赛信息:', currentTournament)
      console.log('选手数量:', currentTournament.players.length)
      console.log('前10个选手:', currentTournament.players.slice(0, 10))
      
      // 检查DOM元素
      console.log('=== DOM元素检查 ===')
      for (let i = 1; i <= 5; i++) {
        const element = document.querySelector(`[data-player-id="${i}"]`)
        console.log(`选手框 ${i}:`, element ? element.textContent : '未找到')
      }
    } else {
      console.log('找不到当前比赛')
    }
  } else {
    console.log('没有当前比赛ID')
  }
  
  // 检查胜者组第一轮结构
  console.log('=== 胜者组第一轮结构检查 ===')
  const allElements = document.querySelectorAll('div.member')
  allElements.forEach((element, index) => {
    const htmlElement = element as HTMLElement
    if (htmlElement.textContent?.includes('胜者1')) {
      const parentElement = htmlElement.parentElement
      const initialPlayers = parentElement?.querySelectorAll('[data-player-id]')
      const hasCustomStyle = htmlElement.style.backgroundColor || 
                            htmlElement.style.borderColor || 
                            htmlElement.style.fontWeight ||
                            htmlElement.style.padding
      console.log(`胜者1元素 ${index}: ${htmlElement.textContent} - 父级包含初始选手: ${initialPlayers?.length || 0}个 - 有自定义样式: ${!!hasCustomStyle}`)
      if (initialPlayers && initialPlayers.length > 0) {
        console.log(`  连接的选手: ${Array.from(initialPlayers).map(p => p.getAttribute('data-player-id')).join(', ')}`)
      }
    }
  })
  
  // 检查选手1和选手2的DOM结构
  console.log('=== 选手1和选手2的DOM结构检查 ===')
  const player1Element = document.querySelector('[data-player-id="1"]')
  const player2Element = document.querySelector('[data-player-id="2"]')
  
  if (player1Element && player2Element) {
    console.log('选手1元素:', player1Element)
    console.log('选手2元素:', player2Element)
    
    // 向上遍历DOM结构
    let currentParent = player1Element.parentElement
    let level = 0
    while (currentParent && level < 10) {
      console.log(`第${level}层父级:`, currentParent)
      const winnerElements = currentParent.querySelectorAll('div.member')
      console.log(`  包含的胜者框: ${Array.from(winnerElements).map(el => el.textContent).join(', ')}`)
      
      // 检查是否包含选手1和选手2
      const containsPlayer1 = currentParent.contains(player1Element)
      const containsPlayer2 = currentParent.contains(player2Element)
      console.log(`  包含选手1: ${containsPlayer1}, 包含选手2: ${containsPlayer2}`)
      
      // 查找胜者1框
      const winner1Elements = Array.from(winnerElements).filter(el => el.textContent?.trim() === '胜者1')
      if (winner1Elements.length > 0) {
        console.log(`  找到胜者1框: ${winner1Elements.length}个`)
        winner1Elements.forEach((el, index) => {
          const htmlEl = el as HTMLElement
          const hasCustomStyle = htmlEl.style.backgroundColor || htmlEl.style.borderColor || htmlEl.style.fontWeight || htmlEl.style.padding
          console.log(`    胜者1框${index + 1}: ${el.textContent} - 有自定义样式: ${!!hasCustomStyle}`)
        })
      }
      
      currentParent = currentParent.parentElement
      level++
    }
  }
  
  // 检查比赛结果状态
  console.log('=== 比赛结果状态 ===')
  console.log('当前比赛结果数量:', matchResults.value.size)
  matchResults.value.forEach((result, matchId) => {
    console.log(`比赛 ${matchId}: 选手${result.player1Id} vs 选手${result.player2Id}, 胜者: 选手${result.winner}`)
  })
  
  ElMessage.info('调试信息已输出到控制台，请按F12查看')
}

// 测试胜者组逻辑
const testWinnerGroupLogic = () => {
  console.log('=== 测试胜者组逻辑 ===')
  
  // 测试胜者1位置
  console.log('测试胜者1位置...')
  const targetSelector = '[data-source="winner-1-2"]'
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    const hasCustomStyle = targetElement.style.backgroundColor || targetElement.style.borderColor || targetElement.style.fontWeight || targetElement.style.padding
    const hasCustomContent = targetElement.textContent !== '胜者1' && !targetElement.textContent?.includes('胜者')
    
    console.log(`找到胜者1框: ${targetSelector}`)
    console.log(`  - 内容: ${targetElement.textContent}`)
    console.log(`  - 有自定义样式: ${!!hasCustomStyle}`)
    console.log(`  - 有自定义内容: ${!!hasCustomContent}`)
    console.log(`  - 可用性: ${!hasCustomStyle && !hasCustomContent ? '可用' : '已占用'}`)
    console.log(`  - 元素:`, targetElement)
  } else {
    console.warn(`未找到胜者1框: ${targetSelector}`)
  }
  
  // 测试所有胜者框的data-source属性
  console.log('测试所有胜者框的data-source属性...')
  const allWinnerElements = document.querySelectorAll('[data-source^="winner-"]')
  console.log(`找到${allWinnerElements.length}个胜者框`)
  
  allWinnerElements.forEach((el, index) => {
    const htmlEl = el as HTMLElement
    console.log(`胜者框${index + 1}: ${htmlEl.getAttribute('data-source')} - ${htmlEl.textContent}`)
  })
  
  // 测试移动逻辑
  console.log('测试移动逻辑...')
  const testPlayer = { id: 999, name: '测试选手', age: 25, contact: 'test@test.com', playingCard: 'A', hasDrawn: false }
  moveToWinnerGroupRound1(testPlayer, 1)
  
  ElMessage.info('胜者组逻辑测试完成，请查看控制台')
}

// 测试比赛逻辑修复
const testTournamentLogicFix = () => {
  console.log('=== 测试比赛逻辑修复 ===')
  
  if (!currentTournament.value) {
    ElMessage.warning('请先创建比赛')
    return
  }
  
  console.log('当前比赛信息:')
  console.log(`  - 比赛ID: ${currentTournament.value.id}`)
  console.log(`  - 比赛名称: ${currentTournament.value.name}`)
  console.log(`  - 当前轮次: ${currentTournament.value.currentRound}`)
  console.log(`  - 比赛数量: ${currentTournament.value.matches.length}`)
  
  // 检查比赛结果
  console.log('检查比赛结果...')
  const allMatches = currentTournament.value.matches
  const finishedMatches = allMatches.filter(m => m.winnerId !== undefined)
  const unfinishedMatches = allMatches.filter(m => m.winnerId === undefined)
  
  console.log(`  - 总比赛数: ${allMatches.length}`)
  console.log(`  - 已完成: ${finishedMatches.length}`)
  console.log(`  - 未完成: ${unfinishedMatches.length}`)
  
  // 检查选手分配
  console.log('检查选手分配...')
  const playersWithMatches = new Set<number>()
  allMatches.forEach(m => {
    if (m.player1Id) playersWithMatches.add(m.player1Id)
    if (m.player2Id) playersWithMatches.add(m.player2Id)
  })
  console.log(`  - 参与比赛的选手数: ${playersWithMatches.size}`)
  console.log(`  - 总选手数: ${currentTournament.value.players.length}`)
  
  // 检查败者组映射
  console.log('检查败者组第一轮映射...')
  console.log(`  - 映射表大小: ${loserRound1DataSourceToPlayerMap.size}`)
  loserRound1DataSourceToPlayerMap.forEach((playerId, dataSource) => {
    const player = currentTournament.value?.players.find(p => p.id === playerId)
    console.log(`  - ${dataSource}: 选手${playerId} (${player?.name || '未找到'})`)
  })
  
  ElMessage.info('比赛逻辑修复测试完成，请查看控制台')
}

// 测试胜者组到败者组的位置映射修复
const testWinnerToLoserMapping = () => {
  console.log('开始测试胜者组到败者组的位置映射修复...')
  
  // 模拟胜者组第一轮的比赛结果
  const testPlayers = [
    { id: 1, name: '胜者1-2', age: 25, contact: 'test1@test.com', playingCard: 'A', hasDrawn: false },
    { id: 2, name: '胜者3-4', age: 26, contact: 'test2@test.com', playingCard: '2', hasDrawn: false },
    { id: 3, name: '胜者5-6', age: 27, contact: 'test3@test.com', playingCard: '3', hasDrawn: false },
    { id: 4, name: '胜者7-8', age: 28, contact: 'test4@test.com', playingCard: '4', hasDrawn: false }
  ]
  
  // 旧的测试代码已删除，现在使用基于预赛小组编号的映射规则
  // 如需测试，请使用实际的比赛流程
  
  ElMessage.info('胜者组到败者组位置映射测试完成，请查看控制台和对阵图')
}

// 更新对阵图中的选手名称
const updateBracketPlayerNames = async () => {
  try {
    console.log('开始更新对阵图中的选手名称...')
    
    if (!tournamentStore.currentTournamentId) {
      console.log('没有当前比赛ID，跳过更新')
      return
    }
    
    const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
    if (!currentTournament) {
      console.log('找不到当前比赛，跳过更新')
      return
    }
    
    const players = currentTournament.players
    console.log(`找到 ${players.length} 个选手`)
    
    // 使用nextTick确保DOM已完全渲染
    await nextTick()
    
    let updatedCount = 0
    
      // 更新选手1-32的名称
      for (let i = 0; i < Math.min(32, players.length); i++) {
      const playerElement = document.querySelector(`[data-player-id="${i + 1}"]`) as HTMLElement
        if (playerElement) {
          playerElement.textContent = players[i].name
        // 添加一些样式确保显示正确
        playerElement.style.fontSize = '12px'
        playerElement.style.fontWeight = '600'
        playerElement.style.color = '#1e40af'
        updatedCount++
          console.log(`更新选手${i + 1}名称为: ${players[i].name}`)
        } else {
          console.warn(`未找到选手${i + 1}的DOM元素`)
        }
      }
      
      // 更新选手33（总冠军）的名称
    const championElement = document.querySelector('.extra-player') as HTMLElement
      if (championElement && players[32]) {
        championElement.textContent = players[32].name
        console.log(`更新总冠军名称为: ${players[32].name}`)
      }
      
    console.log(`选手名称更新完成，成功更新了 ${updatedCount} 个选手`)
    
    // 添加点击事件监听器
    addPlayerClickListeners()
      
    // 显示成功消息和调试信息
    if (updatedCount > 0) {
      ElMessage.success(`成功更新了 ${updatedCount} 个选手的姓名到对阵图中`)
      console.log('选手姓名列表:', players.slice(0, 10).map(p => p.name))
    } else {
      ElMessage.warning('未找到对阵图元素，请确保页面已完全加载')
      console.log('调试信息:')
      console.log('- 当前比赛ID:', tournamentStore.currentTournamentId)
      console.log('- 选手数量:', players.length)
      console.log('- 前5个选手:', players.slice(0, 5))
    }
    
  } catch (error) {
    console.error('更新选手名称时出错:', error)
  }
}

// 导入晋级选手到对阵图
const importQualifiedPlayers = () => {
  if (qualifiedPlayers.value.length < 32) {
    ElMessage.warning('需要至少32名晋级选手才能导入')
    return
  }
  
  try {
    // 按照花色分组，每组选择AA、22、33、44四个数字
    const targetValues = [1, 2, 3, 4] // AA=1, 22=2, 33=3, 44=4
    
    const spadePlayers = targetValues.map(value => {
      const players = qualifiedPlayers.value.filter(p => p.cardSuit === 'spade' && p.cardValue === value)
      return players.length > 0 ? players[Math.floor(Math.random() * players.length)] : null
    }).filter(p => p !== null)
    
    const heartPlayers = targetValues.map(value => {
      const players = qualifiedPlayers.value.filter(p => p.cardSuit === 'heart' && p.cardValue === value)
      return players.length > 0 ? players[Math.floor(Math.random() * players.length)] : null
    }).filter(p => p !== null)
    
    const clubPlayers = targetValues.map(value => {
      const players = qualifiedPlayers.value.filter(p => p.cardSuit === 'club' && p.cardValue === value)
      return players.length > 0 ? players[Math.floor(Math.random() * players.length)] : null
    }).filter(p => p !== null)
    
    const diamondPlayers = targetValues.map(value => {
      const players = qualifiedPlayers.value.filter(p => p.cardSuit === 'diamond' && p.cardValue === value)
      return players.length > 0 ? players[Math.floor(Math.random() * players.length)] : null
    }).filter(p => p !== null)
    
    // 按顺序分配到选手框1-32
    const allPlayers = [...spadePlayers, ...heartPlayers, ...clubPlayers, ...diamondPlayers]
    
    // 更新对阵图中的选手名称
    allPlayers.forEach((player, index) => {
      const playerElement = document.querySelector(`[data-player-id="${index + 1}"]`) as HTMLElement
      if (playerElement) {
        const cardDisplay = getCardDisplay(player.cardValue || 1)
        playerElement.textContent = `${player.name} (${cardDisplay})`
        // 添加花色标识
        const suitColor = getSuitColor(player.cardSuit || 'spade')
        playerElement.style.borderColor = suitColor
      }
    })
    
    // 添加点击事件监听器
    addPlayerClickListeners()
    
    ElMessage.success('晋级选手抽签导入成功！相同数字互为对手')
  } catch (error) {
    console.error('导入晋级选手失败:', error)
    ElMessage.error('导入晋级选手失败')
  }
}

// 获取牌值显示
const getCardDisplay = (value: number) => {
  switch (value) {
    case 1: return 'AA'
    case 2: return '22'
    case 3: return '33'
    case 4: return '44'
    default: return value.toString()
  }
}

// 获取花色对应的颜色
const getSuitColor = (suit: string) => {
  switch (suit) {
    case 'spade': return '#000000' // 黑色
    case 'heart': return '#dc2626' // 红色
    case 'club': return '#000000' // 黑色
    case 'diamond': return '#dc2626' // 红色
    default: return '#3b82f6' // 默认蓝色
  }
}


// 比赛状态管理
const matchState = ref({
  currentRound: 1, // 当前轮次
  winnerGroupMatches: new Map(), // 胜者组比赛状态
  loserGroupMatches: new Map(), // 败者组比赛状态
  playerPositions: new Map(), // 选手当前位置
  eliminatedPlayers: new Set(), // 已淘汰选手
  champion: null as Player | null,
  runnerUp: null as Player | null,
  thirdPlace: null as Player | null
})

// 处理选手比赛结果
const handlePlayerResult = (playerId: number, result: 'win' | 'lose') => {
  console.log(`选手${playerId} ${result === 'win' ? '胜利' : '失败'}`)
  
  // 获取选手信息
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) {
    ElMessage.error('找不到选手信息')
    return
  }
  
  // 根据当前比赛阶段处理结果
  const currentStage = getCurrentMatchStage(playerId)
  if (!currentStage) {
    ElMessage.error('无法确定当前比赛阶段')
    return
  }
  
  if (currentStage.group === 'initial') {
    // 初始位置的选手，进行初始比赛
    handleInitialMatch(playerId, result)
  } else if (currentStage.group === 'winner') {
    handleWinnerGroupResult(playerId, result, currentStage)
  } else if (currentStage.group === 'loser') {
    handleLoserGroupResult(playerId, result, currentStage)
  }
}

// 获取当前比赛阶段
const getCurrentMatchStage = (playerId: number) => {
  // 检查是否在1-32初始位置（不算胜者组轮次，只是抽签位置）
  if (playerId >= 1 && playerId <= 32) {
    return { group: 'initial', round: 0, position: playerId }
  }
  
  // 检查胜者组位置
  const winnerGroupPosition = matchState.value.winnerGroupMatches.get(playerId)
  if (winnerGroupPosition) {
    return winnerGroupPosition
  }
  
  // 检查败者组位置
  const loserGroupPosition = matchState.value.loserGroupMatches.get(playerId)
  if (loserGroupPosition) {
    return loserGroupPosition
  }
  
  return null
}

// 处理胜者组比赛结果
const handleWinnerGroupResult = (playerId: number, result: 'win' | 'lose', stage: any) => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  if (stage.round === 1) {
    // 胜者组第一轮（16进8）
    handleWinnerGroupRound1(playerId, result)
  } else if (stage.round === 2) {
    // 胜者组第二轮（8进4）
    handleWinnerGroupRound2(playerId, result)
  } else if (stage.round === 3) {
    // 胜者组第三轮（4进2）
    handleWinnerRound3(playerId, result)
  } else if (stage.round === 4) {
    // 胜者组第四轮（2进1）
    handleWinnerRound4(playerId, result)
  }
}

// 处理败者组比赛结果
const handleLoserGroupResult = (playerId: number, result: 'win' | 'lose', stage: any) => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  if (result === 'lose') {
    // 败者组失败直接淘汰
    matchState.value.eliminatedPlayers.add(playerId)
    ElMessage.warning(`选手${player.name}已被淘汰`)
    return
  }
  
  // 败者组胜利进入下一轮
  switch (stage.round) {
    case 1:
      // 败者组第一轮胜利进入败者组第二轮
      const nextRound2Position = getLoserRound2NextPosition(stage.position)
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 2, position: nextRound2Position })
      ElMessage.success(`${player.name} 进入败者组第二轮`)
      break
    case 2:
      // 败者组第二轮胜利进入败者组第三轮
      const nextRound3Position = getLoserRound3NextPosition(stage.position)
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 3, position: nextRound3Position })
      ElMessage.success(`${player.name} 进入败者组第三轮`)
      break
    case 3:
      // 败者组第三轮胜利进入败者组第四轮
      const nextRound4Position = getLoserRound4NextPosition(stage.position)
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 4, position: nextRound4Position })
      ElMessage.success(`${player.name} 进入败者组第四轮`)
      break
    case 4:
      // 败者组第四轮胜利进入败者组第五轮
      const nextRound5Position = getLoserRound5NextPosition(stage.position)
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 5, position: nextRound5Position })
      ElMessage.success(`${player.name} 进入败者组第五轮`)
      break
    case 5:
      // 败者组第五轮胜利进入败者组第六轮
      const nextRound6Position = getLoserRound6NextPosition(stage.position)
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 6, position: nextRound6Position })
      ElMessage.success(`${player.name} 进入败者组第六轮`)
      break
    case 6:
      // 败者组第六轮胜利进入败者组第七轮
      const nextRound7Position = getLoserRound7NextPosition(stage.position)
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 7, position: nextRound7Position })
      ElMessage.success(`${player.name} 进入败者组第七轮`)
      break
    case 7:
      // 败者组第七轮胜利进入败者组第八轮（败者组决赛）
      const nextRound8Position = getLoserRound8NextPosition()
      matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 8, position: nextRound8Position })
      ElMessage.success(`${player.name} 进入败者组决赛`)
      break
    case 8:
      // 败者组第八轮（败者组决赛）- 产生败者组冠军
      handleLoserRound8(playerId)
      break
  }
}

// 初始32名选手比赛处理（1-32选手框）
const handleInitialMatch = (playerId: number, result: 'win' | 'lose') => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  // 确定对手（相邻配对互为对手）
  const opponentId = getOpponentByAdjacent(playerId)
  const opponent = qualifiedPlayers.value.find(p => p.id === opponentId)
  
  if (result === 'win') {
    // 胜利者进入胜者组第一轮
    const winnerPosition = getWinnerRound1Position(playerId)
    matchState.value.winnerGroupMatches.set(playerId, { group: 'winner', round: 1, position: winnerPosition })
    
    // 失败者进入败者组第一轮
    if (opponent && opponentId !== null) {
      const loserPosition = getLoserRound1Position(opponentId)
      matchState.value.loserGroupMatches.set(opponentId, { group: 'loser', round: 1, position: loserPosition })
      
      // 显示对手信息
      ElMessage.success(`${player.name} 胜利！${opponent.name} 进入败者组第一轮`)
    }
  } else {
    // 失败者进入败者组第一轮
    const loserPosition = getLoserRound1Position(playerId)
    matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 1, position: loserPosition })
    
    // 胜利者进入胜者组第一轮
    if (opponent && opponentId !== null) {
      const winnerPosition = getWinnerRound1Position(opponentId)
      matchState.value.winnerGroupMatches.set(opponentId, { group: 'winner', round: 1, position: winnerPosition })
      
      // 显示对手信息
      ElMessage.success(`${opponent.name} 胜利！${player.name} 进入败者组第一轮`)
    }
  }
}

// 旧的 handleWinnerRound1 函数已删除，现在使用 handleWinnerGroupRound1

// 获取对手
const getOpponent = (playerId: number, round: number, group: string): number | null => {
  if (group === 'winner' && round === 1) {
    // 胜者组第一轮：相邻配对互为对手
    return getOpponentByAdjacent(playerId)
  }
  
  // 其他轮次的对手逻辑
  return null
}

// 根据相邻配对获取对手
const getOpponentByAdjacent = (playerId: number): number | null => {
  // 选手框1-32的对手关系（相邻配对）：
  // 选手1 vs 选手2, 选手3 vs 选手4, ..., 选手31 vs 选手32
  
  if (playerId >= 1 && playerId <= 32) {
    if (playerId % 2 === 1) {
      // 奇数选手的对手是下一个偶数选手
      return playerId + 1
    } else {
      // 偶数选手的对手是前一个奇数选手
      return playerId - 1
    }
  }
  
  return null
}

// 胜者组第二轮处理（8进4）
const handleWinnerRound2 = (playerId: number, result: 'win' | 'lose') => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  // 获取选手在胜者组第二轮的位置
  const currentPosition = matchState.value.winnerGroupMatches.get(playerId)?.position
  if (!currentPosition) return
  
  // 确定对手（胜者1vs胜者3, 胜者5vs胜者7, 胜者9vs胜者11, 胜者13vs胜者15）
  const opponentId = getWinnerRound2Opponent(playerId, currentPosition)
  const opponent = qualifiedPlayers.value.find(p => p.id === opponentId)
  
  if (result === 'win') {
    // 胜利者进入胜者组第三轮
    const nextPosition = getWinnerRound3Position(currentPosition)
    matchState.value.winnerGroupMatches.set(playerId, { group: 'winner', round: 3, position: nextPosition })
    
    // 失败者进入败者组第四轮
    if (opponent && opponentId !== null) {
      const loserPosition = getLoserRound4Position(currentPosition)
      matchState.value.loserGroupMatches.set(opponentId, { group: 'loser', round: 4, position: loserPosition })
      
      ElMessage.success(`${player.name} 胜利！${opponent.name} 进入败者组第四轮`)
    }
  } else {
    // 失败者进入败者组第四轮
    const loserPosition = getLoserRound4Position(currentPosition)
    matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 4, position: loserPosition })
    
    // 胜利者进入胜者组第三轮
    if (opponent && opponentId !== null) {
      const nextPosition = getWinnerRound3Position(currentPosition)
      matchState.value.winnerGroupMatches.set(opponentId, { group: 'winner', round: 3, position: nextPosition })
      
      ElMessage.success(`${opponent.name} 胜利！${player.name} 进入败者组第四轮`)
    }
  }
}

// 胜者组第三轮处理（4进2）
const handleWinnerRound3 = (playerId: number, result: 'win' | 'lose') => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  // 获取选手在胜者组第三轮的位置
  const currentPosition = matchState.value.winnerGroupMatches.get(playerId)?.position
  if (!currentPosition) return
  
  // 确定对手（胜者1vs胜者2, 胜者3vs胜者4）
  const opponentId = getWinnerRound3Opponent(playerId, currentPosition)
  const opponent = qualifiedPlayers.value.find(p => p.id === opponentId)
  
  if (result === 'win') {
    // 胜利者进入胜者组第四轮（决赛）
    const nextPosition = getWinnerRound4Position(currentPosition)
    matchState.value.winnerGroupMatches.set(playerId, { group: 'winner', round: 4, position: nextPosition })
    
    // 失败者根据小组进入对应的败者组第六轮
    if (opponent && opponentId !== null) {
      const loserGroup = getPlayerGroup(opponentId)
      if (loserGroup) {
        moveToLoserGroupByGroup(opponent, loserGroup, 6)
        ElMessage.success(`${player.name} 胜利！${opponent.name} 进入败者组第六轮`)
      }
    }
  } else {
    // 失败者根据小组进入对应的败者组第六轮
    const loserGroup = getPlayerGroup(playerId)
    if (loserGroup) {
      moveToLoserGroupByGroup(player, loserGroup, 6)
    }
    
    // 胜利者进入胜者组第四轮（决赛）
    if (opponent && opponentId !== null) {
      const nextPosition = getWinnerRound4Position(currentPosition)
      matchState.value.winnerGroupMatches.set(opponentId, { group: 'winner', round: 4, position: nextPosition })
      
      ElMessage.success(`${opponent.name} 胜利！${player.name} 进入败者组第六轮`)
    }
  }
}

// 胜者组第四轮处理（2进1 - 胜者组决赛）
const handleWinnerRound4 = (playerId: number, result: 'win' | 'lose') => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  // 获取选手在胜者组第四轮的位置
  const currentPosition = matchState.value.winnerGroupMatches.get(playerId)?.position
  if (!currentPosition) return
  
  // 确定对手（胜者1vs胜者2）
  const opponentId = getWinnerRound4Opponent(playerId, currentPosition)
  const opponent = qualifiedPlayers.value.find(p => p.id === opponentId)
  
  if (result === 'win') {
    // 胜利者成为胜者组冠军
    matchState.value.winnerGroupMatches.set(playerId, { group: 'winner', round: 'champion', position: 'winner_champion' })
    matchState.value.champion = player
    
    // 失败者进入败者组第八轮（败者组决赛）
    if (opponent && opponentId !== null) {
      const loserPosition = getLoserRound8Position()
      matchState.value.loserGroupMatches.set(opponentId, { group: 'loser', round: 8, position: loserPosition })
      
      ElMessage.success(`${player.name} 成为胜者组冠军！${opponent.name} 进入败者组决赛`)
    }
    
    // 检查是否可以开始总决赛
    if (matchState.value.loserGroupMatches.has('loser_champion')) {
      startFinalMatch()
    }
  } else {
    // 失败者根据小组进入对应的败者组第八轮
    const loserGroup = getPlayerGroup(playerId)
    if (loserGroup) {
      moveToLoserGroupByGroup(player, loserGroup, 8)
    }
    
    // 胜利者成为胜者组冠军
    if (opponent && opponentId !== null) {
      matchState.value.winnerGroupMatches.set(opponentId, { group: 'winner', round: 'champion', position: 'winner_champion' })
      matchState.value.champion = opponent
      
      ElMessage.success(`${opponent.name} 成为胜者组冠军！${player.name} 进入败者组决赛`)
      
      // 检查是否可以开始总决赛
      if (matchState.value.loserGroupMatches.has('loser_champion')) {
        startFinalMatch()
      }
    }
  }
}

// 获取胜者组第二轮位置
// 获取胜者组第一轮位置（从初始位置进入）
const getWinnerRound1Position = (playerId: number): number => {
  // 根据初始位置确定胜者组第一轮位置
  // 选手1,2 -> 胜者1; 选手3,4 -> 胜者2; ...; 选手31,32 -> 胜者16
  return Math.ceil(playerId / 2)
}

// 获取胜者组第一轮对手
const getWinnerRound1Opponent = (playerId: number, position: number): number | null => {
  // 胜者1vs胜者2, 胜者3vs胜者4, ..., 胜者15vs胜者16
  if (position % 2 === 1) {
    // 奇数位置的对手是下一个偶数位置
    return position + 1
  } else {
    // 偶数位置的对手是前一个奇数位置
    return position - 1
  }
}

// 获取胜者组第二轮位置
const getWinnerRound2Position = (currentPosition: number): number => {
  // 胜者1,2 -> 胜者1; 胜者3,4 -> 胜者2; ...; 胜者15,16 -> 胜者8
  return Math.ceil(currentPosition / 2)
}

// 获取败者组第一轮位置
const getLoserRound1Position = (playerId: number): number => {
  // 根据初始位置确定败者组第一轮位置
  // 选手1,2 -> 败者1; 选手3,4 -> 败者2; ...; 选手31,32 -> 败者16
  return Math.ceil(playerId / 2)
}

// 旧的 getLoserRound2Position 函数已删除，现在使用基于预赛小组编号的映射规则

// 获取胜者组第二轮对手
const getWinnerRound2Opponent = (playerId: number, position: number): number | null => {
  // 根据用户要求的配对规则：
  // 胜者1vs胜者3, 胜者5vs胜者7, 胜者9vs胜者11, 胜者13vs胜者15
  if (position === 1) {
    return 3  // 胜者1的对手是胜者3
  } else if (position === 3) {
    return 1  // 胜者3的对手是胜者1
  } else if (position === 5) {
    return 7  // 胜者5的对手是胜者7
  } else if (position === 7) {
    return 5  // 胜者7的对手是胜者5
  } else if (position === 9) {
    return 11  // 胜者9的对手是胜者11
  } else if (position === 11) {
    return 9  // 胜者11的对手是胜者9
  } else if (position === 13) {
    return 15  // 胜者13的对手是胜者15
  } else if (position === 15) {
    return 13  // 胜者15的对手是胜者13
  }
  return null
}

// 获取胜者组第三轮位置
const getWinnerRound3Position = (currentPosition: number): number => {
  // 胜者1,2 -> 胜者1; 胜者3,4 -> 胜者2; 胜者5,6 -> 胜者3; 胜者7,8 -> 胜者4
  return Math.ceil(currentPosition / 2)
}

// 获取胜者组第三轮对手
const getWinnerRound3Opponent = (playerId: number, position: number): number | null => {
  // 根据用户要求的配对规则：
  // 胜者1vs胜者5, 胜者9vs胜者13
  if (position === 1) {
    return 5  // 胜者1的对手是胜者5
  } else if (position === 5) {
    return 1  // 胜者5的对手是胜者1
  } else if (position === 9) {
    return 13  // 胜者9的对手是胜者13
  } else if (position === 13) {
    return 9  // 胜者13的对手是胜者9
  }
  return null
}

// 获取胜者组第四轮位置（决赛）
const getWinnerRound4Position = (currentPosition: number): number => {
  // 胜者1,2 -> 胜者1; 胜者3,4 -> 胜者2
  return Math.ceil(currentPosition / 2)
}

// 获取胜者组第四轮对手（决赛）
const getWinnerRound4Opponent = (playerId: number, position: number): number | null => {
  // 胜者1vs胜者2
  if (position === 1) {
    return 2
  } else if (position === 2) {
    return 1
  }
  return null
}

// 获取败者组第四轮位置
const getLoserRound4Position = (winnerPosition: number): number => {
  // 根据胜者组第二轮位置确定败者组第四轮位置
  return Math.ceil(winnerPosition / 2)
}

// 获取败者组第六轮位置
const getLoserRound6Position = (winnerPosition: number): number => {
  // 根据胜者组第三轮位置确定败者组第六轮位置
  return Math.ceil(winnerPosition / 2)
}

// 获取败者组第八轮位置（败者组决赛）
const getLoserRound8Position = (): number => {
  return 1 // 败者组决赛只有一个位置
}

// 败者组各轮次下一位置计算函数
// 注意：败者组第一轮的处理现在由 handleLoserGroupRound1 函数完成，使用新的配对和映射规则
// 此函数保留用于向后兼容，但败者组第一轮应该使用 handleLoserGroupRound1 函数
const getLoserRound2NextPosition = (currentPosition: number): number => {
  // 旧规则：败者组第一轮胜利者进入败者组第二轮（已废弃，应使用 handleLoserGroupRound1）
  // 新规则：败者1和败者2的胜利者 → loser-round2-1，败者3和败者4的胜利者 → loser-round2-2，等等
  // 此函数保留用于向后兼容，但实际处理应该使用 handleLoserGroupRound1 函数
  console.warn('[getLoserRound2NextPosition] 此函数使用旧规则，败者组第一轮应使用 handleLoserGroupRound1 函数')
  return Math.ceil(currentPosition / 2)
}

const getLoserRound3NextPosition = (currentPosition: number): number => {
  // 败者组第二轮胜利者进入败者组第三轮
  return Math.ceil(currentPosition / 2)
}

const getLoserRound4NextPosition = (currentPosition: number): number => {
  // 败者组第三轮胜利者进入败者组第四轮
  return Math.ceil(currentPosition / 2)
}

const getLoserRound5NextPosition = (currentPosition: number): number => {
  // 败者组第四轮胜利者进入败者组第五轮
  return Math.ceil(currentPosition / 2)
}

const getLoserRound6NextPosition = (currentPosition: number): number => {
  // 败者组第五轮胜利者进入败者组第六轮
  return Math.ceil(currentPosition / 2)
}

const getLoserRound7NextPosition = (currentPosition: number): number => {
  // 败者组第六轮胜利者进入败者组第七轮
  return Math.ceil(currentPosition / 2)
}

const getLoserRound8NextPosition = (): number => {
  // 败者组第七轮胜利者进入败者组第八轮（败者组决赛）
  return 1
}

// 胜者组第八轮处理（产生败者组冠军）
const handleLoserRound8 = (playerId: number) => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  // 设置为败者组冠军
  matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 'champion', position: 'loser_champion' })
  
  // 检查是否可以开始决赛
  if (matchState.value.winnerGroupMatches.has('winner_champion')) {
    startFinalMatch()
  }
}

// 开始决赛
const startFinalMatch = () => {
  const winnerChampion = matchState.value.winnerGroupMatches.get('winner_champion')
  const loserChampion = matchState.value.loserGroupMatches.get('loser_champion')
  
  if (!winnerChampion || !loserChampion) {
    ElMessage.error('无法找到胜者组冠军或败者组冠军')
    return
  }
  
  ElMessageBox.confirm(
    '总决赛即将开始！\n胜者组冠军 vs 败者组冠军\n\n请选择获胜者',
    '总决赛',
    {
      confirmButtonText: '胜者组冠军获胜',
      cancelButtonText: '败者组冠军获胜',
      distinguishCancelAndClose: true,
      type: 'success',
      showClose: false
    }
  ).then(() => {
    // 胜者组冠军获胜
    const winnerPlayer = qualifiedPlayers.value.find(p => p.id === winnerChampion)
    if (winnerPlayer) {
      matchState.value.champion = winnerPlayer
      const runnerUpPlayer = qualifiedPlayers.value.find(p => p.id === loserChampion)
      matchState.value.runnerUp = runnerUpPlayer || null
      ElMessage.success(`🏆 恭喜 ${winnerPlayer.name} 获得总冠军！`)
      showChampionResult()
    }
  }).catch((action) => {
    if (action === 'cancel') {
      // 败者组冠军获胜
      const winnerPlayer = qualifiedPlayers.value.find(p => p.id === loserChampion)
      if (winnerPlayer) {
        matchState.value.champion = winnerPlayer
        const runnerUpPlayer = qualifiedPlayers.value.find(p => p.id === winnerChampion)
        matchState.value.runnerUp = runnerUpPlayer || null
        ElMessage.success(`🏆 恭喜 ${winnerPlayer.name} 获得总冠军！`)
        showChampionResult()
      }
    }
  })
}

// 显示冠军结果
const showChampionResult = () => {
  if (matchState.value.champion) {
    ElMessageBox.alert(
      `🏆 比赛结束！\n\n总冠军：${matchState.value.champion.name}\n亚军：${matchState.value.runnerUp?.name || '未知'}\n\n感谢所有参赛选手！`,
      '比赛结果',
      {
        confirmButtonText: '确定',
        type: 'success'
      }
    )
  }
}

// 获取比赛进度百分比
const getTournamentProgress = () => {
  const totalPlayers = qualifiedPlayers.value.length
  const eliminatedCount = matchState.value.eliminatedPlayers.size
  
  if (totalPlayers === 0) return 0
  
  // 计算进度：淘汰选手数量 / 总选手数量 * 100
  return Math.round((eliminatedCount / totalPlayers) * 100)
}

// 获取当前活跃选手
const getActivePlayers = () => {
  const activePlayers: Player[] = []
  
  // 从qualifiedPlayers中排除已淘汰的选手
  qualifiedPlayers.value.forEach(player => {
    if (!matchState.value.eliminatedPlayers.has(player.id)) {
      activePlayers.push(player)
    }
  })
  
  return activePlayers
}

// 获取选手标签类型
const getPlayerTagType = (player: Player) => {
  // 根据选手当前状态返回不同的标签类型
  const stage = getCurrentMatchStage(player.id)
  
  if (!stage) return 'info'
  
  if (stage.group === 'winner') {
    if (stage.round === 'champion') return 'success'
    return 'primary'
  } else if (stage.group === 'loser') {
    if (stage.round === 'champion') return 'warning'
    return 'warning'
  }
  
  return 'info'
}

// 根据选手ID获取选手姓名
const getPlayerNameById = (playerId: number) => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  return player ? player.name : `选手${playerId}`
}

// 获取选手信息
const getPlayerById = (playerId?: number): Player | undefined => {
  if (!playerId) return undefined
  return playerStore.players.find(p => p.id === playerId)
}

// 更新比赛结果
const updateMatchResult = (match: Match) => {
  if (!currentTournamentId.value) return
  if (match.score1 === undefined || match.score2 === undefined) {
    ElMessage.warning('请输入比分')
    return
  }
  
  tournamentStore.updateMatchResult(currentTournamentId.value, match.id, match.score1, match.score2)
  ElMessage.success('比赛结果已更新')
}


// 获取当前轮次比赛
const currentRoundMatches = computed(() => {
  if (!currentTournamentId.value) return []
  try {
    return tournamentStore.getCurrentRoundMatches(currentTournamentId.value)
  } catch (error) {
    console.error('Error in currentRoundMatches computed:', error)
    return []
  }
})

// 获取所有正赛比赛（用于对阵图）
const tournamentMatches = computed(() => {
  console.log('Computing tournamentMatches, currentTournamentId:', currentTournamentId.value)
  if (!currentTournamentId.value) return []
  try {
    const matches = tournamentStore.getTournamentMatches(currentTournamentId.value)
    console.log('Matches retrieved:', matches)
    return matches || []
  } catch (error) {
    console.error('Error in tournamentMatches computed:', error)
    return []
  }
})

// 获取冠军
const champion = computed(() => {
  if (!currentTournamentId.value) return null
  try {
    return tournamentStore.getChampion(playerStore.players)
  } catch (error) {
    console.error('Error in champion computed:', error)
    return null
  }
})

// 清除模拟数据
const clearMockData = () => {
  mockData.useMock = false
  mockData.round1 = []
  mockData.round2 = []
  mockData.round3 = []
  mockData.round4 = []
  ElMessage.success('已清除模拟数据')
}

// 使用模拟数据
const useMockData = () => {
  console.log('Using mock data')
  
  // 创建模拟玩家
  const mockPlayers: Player[] = []
  for (let i = 1; i <= 16; i++) {
    mockPlayers.push({
      id: i,
      name: `选手${i}`,
      age: 20 + i,
      contact: `联系方式${i}`,
      hasDrawn: true,
      group: Math.ceil(i/4),
      score: 10 - (i % 5)
    })
  }
  
  // 模拟第一轮比赛
  const mockRound1: Array<any> = []
  for (let i = 0; i < 8; i++) {
    mockRound1.push({
      id: i + 1,
      player1: mockPlayers[i*2],
      player2: mockPlayers[i*2+1],
      score1: 3,
      score2: 1,
      winner: mockPlayers[i*2]
    })
  }
  
  // 模拟第二轮比赛
  const mockRound2: Array<any> = []
  for (let i = 0; i < 4; i++) {
    mockRound2.push({
      id: i + 9,
      player1: mockPlayers[i*4],
      player2: mockPlayers[i*4+2],
      score1: 3,
      score2: 2,
      winner: i % 2 === 0 ? mockPlayers[i*4] : mockPlayers[i*4+2]
    })
  }
  
  // 模拟第三轮比赛
  const mockRound3: Array<any> = []
  for (let i = 0; i < 2; i++) {
    mockRound3.push({
      id: i + 13,
      player1: mockPlayers[i*8],
      player2: i % 2 === 0 ? mockPlayers[i*8+2] : mockPlayers[i*8+6],
      score1: 3,
      score2: 1,
      winner: mockPlayers[i*8]
    })
  }
  
  // 模拟决赛
  const mockRound4: Array<any> = [{
    id: 15,
    player1: mockPlayers[0],
    player2: mockPlayers[8],
    score1: 3,
    score2: 2,
    winner: mockPlayers[0]
  }]
  
  // 将模拟数据存储在reactive对象中
  mockData.round1 = mockRound1
  mockData.round2 = mockRound2
  mockData.round3 = mockRound3
  mockData.round4 = mockRound4
  mockData.useMock = true
  
  ElMessage.success('已加载模拟数据')
}


// 对阵图相关变量
const bracketFullscreen = ref(false)

// 组件销毁前清理
onBeforeUnmount(() => {
  // 确保组件销毁时关闭全屏模式
  if (bracketFullscreen.value) {
    bracketFullscreen.value = false
    document.body.style.overflow = 'auto'
  }
})

// 全屏显示对阵图
const showBracketFullscreen = () => {
  bracketFullscreen.value = true
}

// 对阵图数据
interface DiagramNode {
  id: string;
  type: 'vertical' | 'horizontal';
  left: number;
  top: number;
  width: number;
  height: number;
  label: string;
  matchData?: any;
}

interface DiagramConnection {
  id: string;
  type: 'vertical' | 'horizontal';
  left: number;
  top: number;
  width?: number;
  height?: number;
}

// 清空对阵图数据相关变量
const nodes = ref<DiagramNode[]>([])
const connections = ref<DiagramConnection[]>([])

// 清空对阵图数据生成函数
const generateBracketData = () => {
  console.log('对阵树已清空')
  nodes.value = []
  connections.value = []
}

// 更新对阵图数据函数
const updateBracketData = () => {
  console.log('对阵树已清空')
  nodes.value = []
  connections.value = []
}

// 监听比赛数据变化
onMounted(() => {
  // 现有的onMounted代码
  console.log('Tournament component mounted')
  console.log('Current tournament ID:', currentTournamentId.value)
  console.log('Tournament started:', tournamentStarted.value)
  
  // 如果没有当前比赛ID，尝试从store中获取第一个比赛
  if (!currentTournamentId.value && tournamentStore.tournaments && tournamentStore.tournaments.length > 0) {
    console.log('Setting current tournament ID to first tournament')
    // 检查store中是否有设置当前比赛ID的方法
    if (typeof tournamentStore.setCurrentTournament === 'function') {
      tournamentStore.setCurrentTournament(tournamentStore.tournaments[0].id)
    } else {
      console.warn('No method to set current tournament ID found in store')
    }
  }
})

// 处理节点点击事件
const handleNodeClick = () => {
  console.log('对阵树已清空，节点点击事件无效')
}

// 比赛详情对话框
const matchDialogVisible = ref(false);
const selectedMatch = ref<any>(null);

// 显示比赛详情
const showMatchDetails = (match: any) => {
  selectedMatch.value = match;
  matchDialogVisible.value = true;
};

// 比赛对话框状态
const matchDialog = ref({
  visible: false,
  player1: null as Player | null,
  player2: null as Player | null,
  player1Id: 0,
  player2Id: 0,
  score1: 0,
  score2: 0,
  isReplay: false,
  matchId: ''
});

// 添加选手点击事件监听器
const addPlayerClickListeners = () => {
  try {
    console.log('开始添加选手点击事件监听器...')
    
    // 为初始选手框添加点击事件
    for (let i = 1; i <= 32; i++) {
      const playerElement = document.querySelector(`[data-player-id="${i}"]`)
      if (playerElement) {
        // 移除之前的事件监听器
        playerElement.removeEventListener('click', handlePlayerClick as EventListener)
        // 添加新的事件监听器
        playerElement.addEventListener('click', (e) => handlePlayerClick(e, i))
      }
    }
    console.log('初始选手框事件监听器添加完成')
    
    // 为胜者组选手框添加点击事件
    // 排除败者组第二轮的胜者框（winner-1 到 winner-8，它们在 .loser-round-2-item 容器内）
    const allWinnerElements = document.querySelectorAll('[data-source^="winner-"]')
    const winnerElements: Element[] = []
    allWinnerElements.forEach((element) => {
      // 检查是否在败者组第二轮的容器内
      const parentContainer = element.closest('.loser-round-2-item')
      if (!parentContainer) {
        // 不在败者组第二轮容器内，是真正的胜者组元素
        winnerElements.push(element)
      }
    })
    console.log(`找到 ${winnerElements.length} 个胜者组元素（已排除败者组第二轮的胜者框）`)
    winnerElements.forEach((element) => {
      const htmlElement = element as HTMLElement
      // 移除之前的事件监听器
      htmlElement.removeEventListener('click', handleWinnerGroupClick as EventListener)
      // 添加新的事件监听器
      htmlElement.addEventListener('click', (e) => handleWinnerGroupClick(e, htmlElement))
    })
    console.log('胜者组事件监听器添加完成')
    
    // 为败者组选手框添加点击事件
    // 包括：loser-开头的元素、X-Y格式的元素（败者组第一轮）、以及败者组第二轮的胜者框（winner-1到winner-8）
    const loserElements: Element[] = []
    
    // 1. loser- 开头的元素
    const loserPrefixElements = document.querySelectorAll('[data-source^="loser-"]')
    loserPrefixElements.forEach(el => loserElements.push(el))
    
    // 2. X-Y 格式的元素（败者组第一轮）
    const allElementsWithDash = document.querySelectorAll('[data-source*="-"]')
    allElementsWithDash.forEach((element) => {
      const dataSource = element.getAttribute('data-source')
      // 排除包含 winner- 的元素（但后面会单独处理败者组第二轮的胜者框）
      if (dataSource && !dataSource.includes('winner-') && dataSource.match(/^\d+-\d+$/)) {
        loserElements.push(element)
      }
    })
    
    // 3. 败者组第二轮的胜者框（winner-1 到 winner-8，在 .loser-round-2-item 容器内）
    allWinnerElements.forEach((element) => {
      const parentContainer = element.closest('.loser-round-2-item')
      if (parentContainer) {
        // 在败者组第二轮容器内，是败者组第二轮的胜者框
        loserElements.push(element)
      }
    })
    
    console.log(`找到 ${loserElements.length} 个败者组元素（包括败者组第二轮的胜者框）`)
    loserElements.forEach((element) => {
      const htmlElement = element as HTMLElement
      // 移除之前的事件监听器
      htmlElement.removeEventListener('click', handleLoserGroupClick as EventListener)
      // 添加新的事件监听器
      htmlElement.addEventListener('click', (e) => handleLoserGroupClick(e, htmlElement))
    })
    console.log('败者组事件监听器添加完成')
    
    console.log('所有事件监听器添加完成')
  } catch (error) {
    console.error('添加事件监听器时出错:', error)
  }
}

// 处理选手点击事件
const handlePlayerClick = (event: Event, playerId: number) => {
  event.stopPropagation()
  
  // 获取选手信息
  const player = getPlayerByIdNew(playerId)
  if (!player) {
    ElMessage.error('找不到选手信息')
    return
  }
  
  // 获取对手信息（相邻配对）
  const opponentId = getOpponentByAdjacentNew(playerId)
  if (!opponentId) {
    ElMessage.error('找不到对手信息')
    return
  }
  
  const opponent = getPlayerByIdNew(opponentId)
  if (!opponent) {
    ElMessage.error('找不到对手信息')
    return
  }
  
  // 检查是否已经完成比赛
  const matchId = `${Math.min(playerId, opponentId)}-${Math.max(playerId, opponentId)}`
  const existingMatch = matchResults.value.get(matchId)
  
  // 设置比赛对话框数据
  matchDialog.value = {
    visible: true,
    player1: playerId < opponentId ? player : opponent,
    player2: playerId < opponentId ? opponent : player,
    player1Id: playerId < opponentId ? playerId : opponentId,
    player2Id: playerId < opponentId ? opponentId : playerId,
    score1: existingMatch?.score1 || 0,
    score2: existingMatch?.score2 || 0,
    isReplay: !!existingMatch,
    matchId: matchId
  }
}

// 处理胜者组选手框点击事件
const handleWinnerGroupClick = (event: Event, element: HTMLElement) => {
  event.stopPropagation()
  
  const dataSource = element.getAttribute('data-source')
  const playerName = element.textContent?.trim()
  
  // 检查是否在败者组第二轮的容器内，如果是，应该由 handleLoserGroupClick 处理
  // 重要：必须在处理任何逻辑之前检查，避免误判
  const parentContainer = element.closest('.loser-round-2-item')
  if (parentContainer) {
    console.log('[handleWinnerGroupClick] ⚠️ 检测到败者组第二轮的胜者框，应该使用 handleLoserGroupClick')
    console.log('[handleWinnerGroupClick] data-source:', dataSource)
    console.log('[handleWinnerGroupClick] 父容器类名:', parentContainer.className)
    // 直接调用败者组的处理函数
    handleLoserGroupClick(event, element)
    return
  }
  
  // 额外检查：如果 data-source 是 winner-1 到 winner-8（不包含 round），可能是败者组第二轮的胜者框
  // 即使不在容器内，也应该检查一下
  if (dataSource && dataSource.match(/^winner-\d+$/) && !dataSource.includes('round')) {
    const match = dataSource.match(/winner-(\d+)/)
    if (match) {
      const position = parseInt(match[1])
      if (position >= 1 && position <= 8) {
        // 检查是否存在对应的 loser-round2-X 元素
        const correspondingLoserBox = document.querySelector(`.loser-round-2-item-${position} [data-source="loser-round2-${position}"]`)
        if (correspondingLoserBox) {
          console.log('[handleWinnerGroupClick] ⚠️ 检测到 winner-' + position + ' 可能是败者组第二轮的胜者框（通过对应败者框判断），应该使用 handleLoserGroupClick')
          handleLoserGroupClick(event, element)
          return
        }
      }
    }
  }
  
  if (!playerName || playerName.includes('胜者') || playerName.includes('半决赛')) {
    ElMessage.info('该位置还没有选手')
    return
  }
  
  // 查找选手信息 - 从当前比赛的选手列表中查找
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) {
    ElMessage.error('找不到当前比赛信息')
    return
  }
  
  const player = currentTournament.players.find((p: any) => p.name === playerName)
  if (!player) {
    ElMessage.error('找不到该选手信息')
    return
  }
  
  // 确定对手（基于DOM配对）
  console.log('胜者组 - 查找选手的对手:')
  console.log('- 当前选手:', player)
  console.log('- 当前比赛选手列表:', currentTournament.players.length, '个选手')
  
  const opponent = getOpponentByDOM(player, element)
  if (!opponent) {
    console.error('找不到对手信息')
    ElMessage.error('找不到对手信息')
    return
  }
  
  console.log('- 找到对手:', opponent)
  
  // 重要：检查对手是否在败者组第二轮中（防止误匹配）
  // 如果对手在败者组第二轮中，说明当前元素也应该是败者组第二轮的胜者框
  // 应该由 handleLoserGroupClick 处理，而不是 handleWinnerGroupClick
  let opponentInLoserRound2 = false
  for (let pos = 1; pos <= 8; pos++) {
    const loserBox = document.querySelector(`.loser-round-2-item-${pos} [data-source="loser-round2-${pos}"]`) as HTMLElement
    const winnerBox = document.querySelector(`.loser-round-2-item-${pos} [data-source="winner-${pos}"]`) as HTMLElement
    
    if (loserBox && loserBox.textContent?.trim() === opponent.name) {
      opponentInLoserRound2 = true
      console.log(`[handleWinnerGroupClick] ⚠️ 对手 ${opponent.name} 在败者组第二轮败者框位置${pos}，应该使用 handleLoserGroupClick`)
      break
    }
    if (winnerBox && winnerBox.textContent?.trim() === opponent.name) {
      opponentInLoserRound2 = true
      console.log(`[handleWinnerGroupClick] ⚠️ 对手 ${opponent.name} 在败者组第二轮胜者框位置${pos}，应该使用 handleLoserGroupClick`)
      break
    }
  }
  
  if (opponentInLoserRound2) {
    console.log('[handleWinnerGroupClick] ⚠️ 检测到对手在败者组第二轮中，重定向到 handleLoserGroupClick')
    // 重定向到败者组的处理函数
    handleLoserGroupClick(event, element)
    return
  }
  
  // 再次检查当前元素是否在败者组第二轮容器内（双重保险）
  const parentContainerCheck = element.closest('.loser-round-2-item')
  if (parentContainerCheck) {
    console.log('[handleWinnerGroupClick] ⚠️ 检测到当前元素在败者组第二轮容器内，重定向到 handleLoserGroupClick')
    handleLoserGroupClick(event, element)
    return
  }
  
  // 确定轮次
  // 胜者组第一轮的元素没有data-source，需要通过DOM结构判断
  let round = 'winner-round1'
  
  // 检查是否在胜者组第一轮（通过检查是否包含data-player-id的子元素）
  const hasPlayerIdChild = element.querySelector('[data-player-id]')
  if (hasPlayerIdChild) {
    round = 'winner-round1'
  } else if (dataSource?.includes('round2')) {
    round = 'winner-round2'
  } else if (dataSource?.includes('round3')) {
    round = 'winner-round3'
  } else if (dataSource?.includes('round4')) {
    round = 'winner-round4'
  }
  
  // 检查是否已有比赛结果
  const matchId = `${Math.min(player.id, opponent.id)}-${Math.max(player.id, opponent.id)}-${round}`
  const existingMatch = matchResults.value.get(matchId)
  
  // 设置比赛对话框数据
  console.log('设置胜者组比赛对话框数据:')
  console.log('- 选手1:', player)
  console.log('- 选手2:', opponent)
  
  matchDialog.value = {
    visible: true,
    player1: player.id < opponent.id ? player : opponent,
    player2: player.id < opponent.id ? opponent : player,
    player1Id: player.id < opponent.id ? player.id : opponent.id,
    player2Id: player.id < opponent.id ? opponent.id : player.id,
    score1: existingMatch?.score1 || 0,
    score2: existingMatch?.score2 || 0,
    isReplay: !!existingMatch,
    matchId: matchId
  }
  
  console.log('胜者组对话框数据设置完成:', matchDialog.value)
}

// 处理败者组选手框点击事件
const handleLoserGroupClick = (event: Event, element: HTMLElement) => {
  event.stopPropagation()
  
  const dataSource = element.getAttribute('data-source')
  const playerName = element.textContent?.trim()
  
  if (!playerName || playerName.includes('败者')) {
    ElMessage.info('该位置还没有选手')
    return
  }
  
  // 查找选手信息 - 从当前比赛的选手列表中查找
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) {
    ElMessage.error('找不到当前比赛信息')
    return
  }
  
  const player = currentTournament.players.find((p: any) => p.name === playerName)
  if (!player) {
    ElMessage.error('找不到该选手信息')
    return
  }
  
  // 确定对手（基于DOM配对）
  console.log('败者组 - 查找选手的对手:')
  console.log('- 当前选手:', player)
  console.log('- 当前比赛选手列表:', currentTournament.players.length, '个选手')
  
  // 确定轮次（在查找对手之前，先确定轮次，避免误判）
  // 首先检查是否在败者组第二轮的容器内（通过检查父容器）
  const parentContainer = element.closest('.loser-round-2-item')
  let isLoserRound2 = parentContainer !== null || dataSource?.includes('round2')
  
  // 如果是败者组第二轮的胜者框（winner-1 到 winner-8），确保不会误判为胜者组
  if (isLoserRound2 && dataSource && dataSource.match(/^winner-\d+$/)) {
    console.log(`[handleLoserGroupClick] ✅ 确认是败者组第二轮的胜者框: ${dataSource}`)
  }
  
  const opponent = getOpponentByDOM(player, element)
  if (!opponent) {
    console.error('找不到对手信息')
    ElMessage.error('找不到对手信息')
    return
  }
  
  console.log('- 找到对手:', opponent)
  
  // 重要：检查对手是否在败者组第二轮中，如果是，则当前比赛也应该是败者组第二轮
  let opponentInLoserRound2 = false
  let opponentPosition = 0
  for (let pos = 1; pos <= 8; pos++) {
    const loserBox = document.querySelector(`.loser-round-2-item-${pos} [data-source="loser-round2-${pos}"]`) as HTMLElement
    const winnerBox = document.querySelector(`.loser-round-2-item-${pos} [data-source="winner-${pos}"]`) as HTMLElement
    
    if (loserBox && loserBox.textContent?.trim() === opponent.name) {
      opponentInLoserRound2 = true
      opponentPosition = pos
      console.log(`[handleLoserGroupClick] ✅ 确认对手 ${opponent.name} 在败者组第二轮败者框位置${pos}`)
      break
    }
    if (winnerBox && winnerBox.textContent?.trim() === opponent.name) {
      opponentInLoserRound2 = true
      opponentPosition = pos
      console.log(`[handleLoserGroupClick] ✅ 确认对手 ${opponent.name} 在败者组第二轮胜者框位置${pos}`)
      break
    }
  }
  
  // 如果对手在败者组第二轮中，则当前比赛也应该是败者组第二轮
  if (opponentInLoserRound2) {
    isLoserRound2 = true
    console.log(`[handleLoserGroupClick] ✅ 对手在败者组第二轮中，确认当前比赛是败者组第二轮`)
  }
  
  // 验证对手是否也在败者组第二轮中（防止误匹配到胜者组的选手）
  if (isLoserRound2) {
    if (!opponentInLoserRound2) {
      console.error(`[handleLoserGroupClick] ❌ 对手 ${opponent.name} 不在败者组第二轮中，可能是误匹配！`)
      console.error(`[handleLoserGroupClick] 当前选手: ${player.name}, data-source: ${dataSource}`)
      ElMessage.error(`对手 ${opponent.name} 不在败者组第二轮中，请检查`)
      return
    }
  }
  
  // 确定轮次：如果 data-source 是 winner-1 到 winner-8，且对手在败者组第二轮中，则应该是 loser-round2
  let round = 'loser-round1'
  if (isLoserRound2 || dataSource?.includes('round2')) {
    round = 'loser-round2'
  } else if (dataSource && dataSource.match(/^winner-\d+$/) && opponentInLoserRound2) {
    // 额外检查：如果 data-source 是 winner-X（X为1-8），且对手在败者组第二轮中，则应该是 loser-round2
    round = 'loser-round2'
    isLoserRound2 = true
    console.log(`[handleLoserGroupClick] ✅ 通过对手位置确认：data-source=${dataSource} 是败者组第二轮`)
  } else if (dataSource?.includes('round3')) {
    round = 'loser-round3'
  } else if (dataSource?.includes('round4')) {
    round = 'loser-round4'
  } else if (dataSource?.includes('round5')) {
    round = 'loser-round5'
  }
  
  console.log(`[handleLoserGroupClick] 确定轮次: dataSource=${dataSource}, isLoserRound2=${isLoserRound2}, round=${round}`)
  
  // 检查是否已有比赛结果
  const matchId = `${Math.min(player.id, opponent.id)}-${Math.max(player.id, opponent.id)}-${round}`
  console.log(`[handleLoserGroupClick] 生成的matchId: ${matchId}`)
  const existingMatch = matchResults.value.get(matchId)
  
  // 设置比赛对话框数据
  console.log('设置败者组比赛对话框数据:')
  console.log('- 选手1:', player)
  console.log('- 选手2:', opponent)
  
  matchDialog.value = {
    visible: true,
    player1: player.id < opponent.id ? player : opponent,
    player2: player.id < opponent.id ? opponent : player,
    player1Id: player.id < opponent.id ? player.id : opponent.id,
    player2Id: player.id < opponent.id ? opponent.id : player.id,
    score1: existingMatch?.score1 || 0,
    score2: existingMatch?.score2 || 0,
    isReplay: !!existingMatch,
    matchId: matchId
  }
  
  console.log('败者组对话框数据设置完成:', matchDialog.value)
}

// 获取对手（相邻配对）- 新版本
const getOpponentByAdjacentNew = (playerId: number): number | null => {
  if (playerId >= 1 && playerId <= 32) {
    if (playerId % 2 === 1) {
      // 奇数选手的对手是下一个偶数选手
      return playerId + 1
    } else {
      // 偶数选手的对手是前一个奇数选手
      return playerId - 1
    }
  }
  return null
}

// 获取选手的对手 - 基于DOM中的相邻配对
const getOpponentByDOM = (player: Player, element: HTMLElement): Player | null => {
  const playerName = player.name
  const dataSource = element.getAttribute('data-source')
  
  console.log(`基于DOM查找对手:`)
  console.log(`- 当前选手: ${playerName}`)
  console.log(`- data-source: ${dataSource}`)
  console.log(`- 元素文本内容: ${element.textContent}`)
  
  if (!dataSource) {
    console.log(`没有data-source属性`)
    return null
  }
  
  console.log(`开始匹配data-source模式...`)
  
  // 根据data-source确定配对关系
  // 首先检查是否是败者组第二轮（loser-round2-X 或 winner-X 且存在对应的 loser-round2-X）
  if (dataSource.startsWith('loser-round2-')) {
    console.log(`匹配到败者组第二轮模式: ${dataSource}`)
    // 败者组第二轮的配对规则：每个位置内的败者框和胜者框互为对手
    // 位置1：loser-round2-1 和 winner-1 互为对手
    // 位置2：loser-round2-2 和 winner-2 互为对手
    // 等等
    const match = dataSource.match(/loser-round2-(\d+)/)
    if (match) {
      const position = parseInt(match[1])
      // 对手是同一位置的胜者框，需要在同一个容器内查找
      const opponentSelector = `.loser-round-2-item-${position} [data-source="winner-${position}"]`
      console.log(`[getOpponentByDOM] 败者组第二轮配对: 位置${position}, 查找对手选择器: ${opponentSelector}`)
      const opponentElement = document.querySelector(opponentSelector) as HTMLElement
      
      if (opponentElement) {
        const opponentName = opponentElement.textContent?.trim()
        console.log(`[getOpponentByDOM] 找到对手元素: ${opponentName}`)
        
        if (opponentName && !opponentName.includes('败者') && !opponentName.includes('胜者')) {
          const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
          if (currentTournament) {
            const opponent = currentTournament.players.find((p: any) => p.name === opponentName)
            if (opponent) {
              console.log(`[getOpponentByDOM] ✅ 找到败者组第二轮对手: ${opponent.name}`)
              return opponent
            }
          }
        }
      } else {
        console.warn(`[getOpponentByDOM] 未找到败者组第二轮对手元素: ${opponentSelector}`)
      }
    }
    return null
  }
  
  // 然后检查是否是败者组第二轮的胜者框（winner-X，X为1-8，且不包含round）
  // 判断方法：检查元素是否在 loser-round-2-item-X 容器内，或者检查是否存在对应的 loser-round2-X 元素
  // 重要：必须先检查是否在败者组第二轮容器内，避免误匹配到胜者组
  if (dataSource.startsWith('winner-') && !dataSource.includes('round') && dataSource.match(/^winner-\d+$/)) {
    const match = dataSource.match(/winner-(\d+)/)
    if (match) {
      const position = parseInt(match[1])
      
      // 首先检查元素是否在 loser-round-2-item-X 容器内（最可靠的方法）
      const parentContainer = element.closest('.loser-round-2-item')
      if (parentContainer) {
        // 确认在败者组第二轮容器内，这是败者组第二轮的胜者框
        console.log(`[getOpponentByDOM] ✅ 确认 winner-${position} 在败者组第二轮容器内`)
        console.log(`匹配到败者组第二轮胜者框模式: ${dataSource} (通过父容器判断)`)
        // 败者组第二轮的胜者框，对手是同一位置的败者框
        // 需要在同一个容器内查找对手，使用更精确的选择器
        const opponentSelector = `.loser-round-2-item-${position} [data-source="loser-round2-${position}"]`
        console.log(`[getOpponentByDOM] 败者组第二轮胜者框配对: 位置${position}, 查找对手选择器: ${opponentSelector}`)
        const opponentElement = document.querySelector(opponentSelector) as HTMLElement
        
        if (opponentElement) {
          const opponentName = opponentElement.textContent?.trim()
          console.log(`[getOpponentByDOM] 找到对手元素: ${opponentName}`)
          
          if (opponentName && !opponentName.includes('败者') && !opponentName.includes('胜者')) {
            const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
            if (currentTournament) {
              const opponent = currentTournament.players.find((p: any) => p.name === opponentName)
              if (opponent) {
                console.log(`[getOpponentByDOM] ✅ 找到败者组第二轮对手: ${opponent.name}`)
                return opponent
              }
            }
          }
        } else {
          console.warn(`[getOpponentByDOM] 未找到败者组第二轮对手元素: ${opponentSelector}`)
        }
        // 如果找到了对应的败者框，说明这是败者组第二轮的胜者框，已经处理过了，如果没有找到对手，返回null
        // 重要：即使找不到对手，也应该返回null，不应该继续执行后续逻辑
        console.log(`[getOpponentByDOM] winner-${position} 在败者组第二轮容器内，但未找到对手，返回null（不继续匹配其他逻辑）`)
        return null
      }
      
      // 方法2：检查是否存在对应的 loser-round2-X 元素（备用方法）
      // 注意：这个方法可能有风险，因为可能有多个相同 data-source 的元素，所以优先使用方法1
      const correspondingLoserBox = document.querySelector(`.loser-round-2-item-${position} [data-source="loser-round2-${position}"]`)
      if (correspondingLoserBox) {
        console.log(`匹配到败者组第二轮胜者框模式: ${dataSource} (通过对应败者框判断)`)
        // 败者组第二轮的胜者框，对手是同一位置的败者框
        const opponentSelector = `.loser-round-2-item-${position} [data-source="loser-round2-${position}"]`
        console.log(`[getOpponentByDOM] 败者组第二轮胜者框配对: 位置${position}, 查找对手选择器: ${opponentSelector}`)
        const opponentElement = document.querySelector(opponentSelector) as HTMLElement
        
        if (opponentElement) {
          const opponentName = opponentElement.textContent?.trim()
          console.log(`[getOpponentByDOM] 找到对手元素: ${opponentName}`)
          
          if (opponentName && !opponentName.includes('败者') && !opponentName.includes('胜者')) {
            const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
            if (currentTournament) {
              const opponent = currentTournament.players.find((p: any) => p.name === opponentName)
              if (opponent) {
                console.log(`[getOpponentByDOM] ✅ 找到败者组第二轮对手: ${opponent.name}`)
                return opponent
              }
            }
          }
        } else {
          console.warn(`[getOpponentByDOM] 未找到败者组第二轮对手元素: ${opponentSelector}`)
        }
        // 如果找到了对应的败者框，说明这是败者组第二轮的胜者框，已经处理过了，如果没有找到对手，返回null
        console.log(`[getOpponentByDOM] winner-${position} 通过方法2识别为败者组第二轮，但未找到对手，返回null（不继续匹配其他逻辑）`)
        return null
      }
      
      // 如果两种方法都没有匹配到，但元素可能在败者组第二轮容器内（通过其他方式检查）
      // 再次检查父容器，确保不会误判
      const parentCheck = element.closest('.loser-round-2-item')
      if (parentCheck) {
        console.log(`[getOpponentByDOM] winner-${position} 在败者组第二轮容器内（通过最终检查），但未找到对手，返回null（不继续匹配其他逻辑）`)
        return null
      }
      
      // 如果不在败者组第二轮容器内，说明这不是败者组第二轮的胜者框
      // 但是，winner-1 到 winner-8 不应该出现在胜者组中（胜者组第一轮使用 winner-1-2 格式）
      // 所以如果不在败者组第二轮容器内，可能是DOM结构问题，返回null
      console.warn(`[getOpponentByDOM] ⚠️ winner-${position} 不在败者组第二轮容器内，可能是DOM结构问题，返回null`)
      return null
    }
  }
  
  // 然后检查是否是胜者组第一轮（winner-X-Y 格式）
  // 注意：winner-1 到 winner-8 不包含 '-'，所以不会匹配到这个逻辑
  if (dataSource.includes('winner-') && !dataSource.includes('round') && dataSource.includes('-')) {
    console.log(`匹配到胜者组第一轮模式: ${dataSource}`)
    
    // 检查是否是胜者组第一轮中已经进入的选手
    // 如果是，则按照位置进行配对
    const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
    if (currentTournament) {
      // 查找所有胜者组第一轮中的选手
      const winnerRound1Elements = document.querySelectorAll('[data-source^="winner-"][data-source*="-"]:not([data-source*="round"])')
      const winnerRound1Players: Array<{
        name: string;
        player: Player;
        element: Element;
        dataSource: string | null;
      }> = []
      
      winnerRound1Elements.forEach(element => {
        const playerName = element.textContent?.trim()
        if (playerName && !playerName.includes('胜者')) {
          const player = currentTournament.players.find((p: any) => p.name === playerName)
          if (player) {
            winnerRound1Players.push({
              name: playerName,
              player: player,
              element: element,
              dataSource: element.getAttribute('data-source')
            })
          }
        }
      })
      
      console.log(`找到胜者组第一轮中的选手:`, winnerRound1Players.map(p => p.name))
      
      if (winnerRound1Players.length >= 2) {
        // 按照位置进行配对：第1位 vs 第2位，第3位 vs 第4位，等等
        const currentPlayerIndex = winnerRound1Players.findIndex(p => p.name === playerName)
        if (currentPlayerIndex !== -1) {
          let opponentIndex = -1
          if (currentPlayerIndex % 2 === 0) {
            // 偶数位置（0,2,4...）的对手是下一个位置
            opponentIndex = currentPlayerIndex + 1
          } else {
            // 奇数位置（1,3,5...）的对手是前一个位置
            opponentIndex = currentPlayerIndex - 1
          }
          
          if (opponentIndex >= 0 && opponentIndex < winnerRound1Players.length) {
            const opponent = winnerRound1Players[opponentIndex].player
            console.log(`胜者组第一轮位置配对: ${playerName} vs ${opponent.name}`)
            return opponent
          }
        }
      }
    }
    
    // 如果上面的逻辑没有找到对手，则使用原来的逻辑
    const match = dataSource.match(/winner-(\d+)-(\d+)/)
    if (match) {
      const player1Index = parseInt(match[1]) - 1  // 转换为0-based索引
      const player2Index = parseInt(match[2]) - 1  // 转换为0-based索引
      console.log(`胜者组第一轮配对: 索引${player1Index} vs 索引${player2Index}`)
      
      // 找到当前选手的对手
      const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
      if (currentTournament) {
        const players = currentTournament.players.slice(0, 32)
        const player1 = players[player1Index]
        const player2 = players[player2Index]
        
        if (player1 && player2) {
          const opponent = player.name === player1.name ? player2 : player1
          console.log(`找到对手: ${opponent.name}`)
          return opponent
        }
      }
    }
  } else if (dataSource.includes('round')) {
    console.log(`匹配到胜者组其他轮次模式: ${dataSource}`)
    
    // 败者组第二轮已经在前面处理过了，这里只处理其他轮次
    if (dataSource.includes('round2')) {
      console.log(`匹配到胜者组第二轮模式: ${dataSource}`)
      // 胜者组第二轮配对：相邻的round2选手配对
      const match = dataSource.match(/winner-round2-(\d+)/)
      if (match) {
        const position = parseInt(match[1])
        let opponentPosition = position + 1
        if (position % 2 === 0) {
          opponentPosition = position - 1
        }
        
        console.log(`胜者组第二轮配对: 位置${position} vs 位置${opponentPosition}`)
        
        // 查找相邻的胜者组第二轮选手
        const opponentSelector = `[data-source="winner-round2-${opponentPosition}"]`
        console.log(`查找对手选择器: ${opponentSelector}`)
        const opponentElement = document.querySelector(opponentSelector) as HTMLElement
        
        if (opponentElement) {
          const opponentName = opponentElement.textContent?.trim()
          console.log(`找到对手元素: ${opponentName}`)
          
          // 在当前比赛中查找对手
          const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
          if (currentTournament) {
            const opponent = currentTournament.players.find(p => p.name === opponentName)
            if (opponent) {
              console.log(`找到对手对象: ${opponent.name}`)
              return opponent
            } else {
              console.log(`未找到对手对象，当前比赛选手:`, currentTournament.players.slice(0, 5).map(p => p.name))
            }
          }
        } else {
          console.log(`未找到对手元素: ${opponentSelector}`)
        }
      } else {
        console.log(`未匹配到winner-round2-(\d+)模式`)
      }
    } else if (dataSource.includes('round3')) {
      console.log(`匹配到胜者组第三轮模式: ${dataSource}`)
      // 胜者组第三轮配对：相邻的round3选手配对
      const match = dataSource.match(/winner-round3-(\d+)/)
      if (match) {
        const position = parseInt(match[1])
        let opponentPosition = position + 1
        if (position % 2 === 0) {
          opponentPosition = position - 1
        }
        
        console.log(`胜者组第三轮配对: 位置${position} vs 位置${opponentPosition}`)
        
        // 查找相邻的胜者组第三轮选手
        const opponentSelector = `[data-source="winner-round3-${opponentPosition}"]`
        console.log(`查找对手选择器: ${opponentSelector}`)
        const opponentElement = document.querySelector(opponentSelector) as HTMLElement
        
        if (opponentElement) {
          const opponentName = opponentElement.textContent?.trim()
          console.log(`找到对手元素: ${opponentName}`)
          
          // 在当前比赛中查找对手
          const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
          if (currentTournament) {
            const opponent = currentTournament.players.find(p => p.name === opponentName)
            if (opponent) {
              console.log(`找到对手对象: ${opponent.name}`)
              return opponent
            } else {
              console.log(`未找到对手对象，当前比赛选手:`, currentTournament.players.slice(0, 5).map(p => p.name))
            }
          }
        } else {
          console.log(`未找到对手元素: ${opponentSelector}`)
        }
      } else {
        console.log(`未匹配到winner-round3-(\d+)模式`)
      }
    } else if (dataSource.includes('round4')) {
      console.log(`匹配到胜者组第四轮模式: ${dataSource}`)
      // 胜者组第四轮配对：相邻的round4选手配对
      const match = dataSource.match(/winner-round4-(\d+)/)
      if (match) {
        const position = parseInt(match[1])
        let opponentPosition = position + 1
        if (position % 2 === 0) {
          opponentPosition = position - 1
        }
        
        console.log(`胜者组第四轮配对: 位置${position} vs 位置${opponentPosition}`)
        
        // 查找相邻的胜者组第四轮选手
        const opponentSelector = `[data-source="winner-round4-${opponentPosition}"]`
        console.log(`查找对手选择器: ${opponentSelector}`)
        const opponentElement = document.querySelector(opponentSelector) as HTMLElement
        
        if (opponentElement) {
          const opponentName = opponentElement.textContent?.trim()
          console.log(`找到对手元素: ${opponentName}`)
          
          // 在当前比赛中查找对手
          const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
          if (currentTournament) {
            const opponent = currentTournament.players.find(p => p.name === opponentName)
            if (opponent) {
              console.log(`找到对手对象: ${opponent.name}`)
              return opponent
            } else {
              console.log(`未找到对手对象，当前比赛选手:`, currentTournament.players.slice(0, 5).map(p => p.name))
            }
          }
        } else {
          console.log(`未找到对手元素: ${opponentSelector}`)
        }
      } else {
        console.log(`未匹配到winner-round4-(\d+)模式`)
      }
    } else {
      // 其他轮次的配对，基于DOM中的相邻元素
      const parentElement = element.parentElement
      if (parentElement) {
        const siblingElements = Array.from(parentElement.children).filter(child => 
          child !== element && child.textContent?.trim() && 
          !child.textContent.includes('胜者') && 
          !child.textContent.includes('败者')
        )
        
        if (siblingElements.length > 0) {
          const opponentElement = siblingElements[0] as HTMLElement
          const opponentName = opponentElement.textContent?.trim()
          
          if (opponentName && opponentName !== playerName) {
            console.log(`通过DOM找到对手: ${opponentName}`)
            
            // 在当前比赛中查找对手
            const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
            if (currentTournament) {
              const opponent = currentTournament.players.find(p => p.name === opponentName)
              if (opponent) {
                console.log(`找到对手对象: ${opponent.name}`)
                return opponent
              }
            }
          }
        }
      }
    }
  } else if (dataSource.match(/^\d+-\d+$/)) {
    console.log(`匹配到败者组模式: ${dataSource}`)
    
    // 检查是否是败者组中已经进入的选手
    // 如果是，则按照位置进行配对
    const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
    if (currentTournament) {
      // 查找所有败者组第一轮中的选手
      const loserRound1Elements = document.querySelectorAll('[data-source*="-"]:not([data-source*="winner-"])')
      const that = loserRound1Elements
      const loserRound1Players: Array<{
        name: string;
        player: Player;
        element: Element;
        dataSource: string | null;
      }> = []
      
      loserRound1Elements.forEach(element => {
        const playerName = element.textContent?.trim()
        if (playerName && !playerName.includes('败者') && !playerName.includes('胜者')) {
          const player = currentTournament.players.find((p: any) => p.name === playerName)
          if (player) {
            loserRound1Players.push({
              name: playerName,
              player: player,
              element: element,
              dataSource: element.getAttribute('data-source')
            })
          }
        }
      })
      
      console.log(`找到败者组第一轮中的选手:`, loserRound1Players.map(p => p.name))
      
      // 使用固定的 data-source 配对规则，而不是基于列表位置
      // 配对规则（固定不变）：
      // - 败者1（data-source="1-2"）和败者2（data-source="3-4"）互为对手
      // - 败者3（data-source="5-6"）和败者4（data-source="7-8"）互为对手
      // - 败者5（data-source="9-10"）和败者6（data-source="11-12"）互为对手
      // - 败者7（data-source="13-14"）和败者8（data-source="15-16"）互为对手
      // - 败者9（data-source="17-18"）和败者10（data-source="19-20"）互为对手
      // - 败者11（data-source="21-22"）和败者12（data-source="23-24"）互为对手
      // - 败者13（data-source="25-26"）和败者14（data-source="27-28"）互为对手
      // - 败者15（data-source="29-30"）和败者16（data-source="31-32"）互为对手
      const currentPlayerInfo = loserRound1Players.find(p => p.name === playerName)
      if (currentPlayerInfo && currentPlayerInfo.dataSource) {
        const currentDataSource = currentPlayerInfo.dataSource
        const dataSourceMatch = currentDataSource.match(/^(\d+)-(\d+)$/)
        if (dataSourceMatch) {
          const firstNum = parseInt(dataSourceMatch[1])
          
          // 根据固定的配对规则确定对手的 data-source
          let opponentDataSource: string | null = null
          if (firstNum % 4 === 1 || firstNum % 4 === 2) {
            // 1-2, 5-6, 9-10, 13-14, 17-18, 21-22, 25-26, 29-30
            // 对手是：3-4, 7-8, 11-12, 15-16, 19-20, 23-24, 27-28, 31-32
            const opponentFirstNum = firstNum + 2
            const opponentSecondNum = opponentFirstNum + 1
            opponentDataSource = `${opponentFirstNum}-${opponentSecondNum}`
          } else {
            // 3-4, 7-8, 11-12, 15-16, 19-20, 23-24, 27-28, 31-32
            // 对手是：1-2, 5-6, 9-10, 13-14, 17-18, 21-22, 25-26, 29-30
            const opponentFirstNum = firstNum - 2
            const opponentSecondNum = opponentFirstNum + 1
            opponentDataSource = `${opponentFirstNum}-${opponentSecondNum}`
          }
          
          console.log(`[findOpponentForLoserRound1] 固定配对规则: 当前data-source: ${currentDataSource}, 对手data-source: ${opponentDataSource}`)
          
          // 根据对手的 data-source 查找对手
          const opponentInfo = loserRound1Players.find(
            p => p.dataSource === opponentDataSource && p.name !== playerName
          )
          if (opponentInfo) {
            console.log(`[findOpponentForLoserRound1] ✅ 找到对手: ${opponentInfo.player.name} (data-source: ${opponentDataSource})`)
            return opponentInfo.player
          } else {
            // 如果列表中没有，尝试通过映射表查找
            const opponentPlayerId = loserRound1DataSourceToPlayerMap.get(opponentDataSource)
            if (opponentPlayerId) {
              const candidatePlayer = currentTournament.players.find((p: any) => p.id === opponentPlayerId)
              if (candidatePlayer && candidatePlayer.id !== player.id) {
                console.log(`[findOpponentForLoserRound1] ✅ 通过映射表找到对手: ${candidatePlayer.name} (data-source: ${opponentDataSource})`)
                return candidatePlayer
              }
            }
          }
        }
      }
    }
    
    // 如果上面的逻辑没有找到对手，则使用原来的逻辑（基于data-source解析）
    const match = dataSource.match(/^(\d+)-(\d+)$/)
    if (match) {
      const player1Index = parseInt(match[1]) - 1  // 转换为0-based索引
      const player2Index = parseInt(match[2]) - 1  // 转换为0-based索引
      console.log(`败者组配对: 索引${player1Index} vs 索引${player2Index}`)
      
      // 找到当前选手的对手
      const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
      if (currentTournament) {
        const players = currentTournament.players.slice(0, 32)
        const player1 = players[player1Index]
        const player2 = players[player2Index]
        
        if (player1 && player2) {
          const opponent = player.name === player1.name ? player2 : player1
          console.log(`找到对手: ${opponent.name}`)
          return opponent
        }
      }
    }
  } else {
    // 其他情况的配对，基于DOM中的相邻元素
    const parentElement = element.parentElement
    if (parentElement) {
      const siblingElements = Array.from(parentElement.children).filter(child => 
        child !== element && child.textContent?.trim() && 
        !child.textContent.includes('胜者') && 
        !child.textContent.includes('败者')
      )
      
      if (siblingElements.length > 0) {
        const opponentElement = siblingElements[0] as HTMLElement
        const opponentName = opponentElement.textContent?.trim()
        
        if (opponentName && opponentName !== playerName) {
          console.log(`通过DOM找到对手: ${opponentName}`)
          
          // 在当前比赛中查找对手
          const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
          if (currentTournament) {
            const opponent = currentTournament.players.find(p => p.name === opponentName)
            if (opponent) {
              console.log(`找到对手对象: ${opponent.name}`)
              return opponent
            }
          }
        }
      }
    }
  }
  
  console.log(`无法通过DOM找到对手`)
  return null
}

// 获取选手信息 - 新版本
const getPlayerByIdNew = (playerId: number): Player | null => {
  if (!tournamentStore.currentTournamentId) return null
  
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
  if (!currentTournament) return null
  
  // 如果是1-32的连续数字，使用索引查找
  if (playerId >= 1 && playerId <= 32) {
    const playerIndex = playerId - 1
    return currentTournament.players[playerIndex] || null
  }
  
  // 否则通过ID直接查找
  return currentTournament.players.find(p => p.id === playerId) || null
}

// 获取选手所属小组
const getPlayerGroup = (playerId: number): 'A' | 'B' | 'C' | 'D' | null => {
  console.log(`获取选手${playerId}的小组`)
  
  // 如果是测试数据中的随机ID，需要通过选手在比赛中的位置来确定小组
  if (playerId > 32) {
    // 查找选手在比赛中的位置
    const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
    if (currentTournament) {
      const playerIndex = currentTournament.players.findIndex(p => p.id === playerId)
      if (playerIndex !== -1) {
        const position = playerIndex + 1 // 位置从1开始
        console.log(`选手${playerId}在比赛中的位置: ${position}`)
        if (position >= 1 && position <= 8) return 'A'
        if (position >= 9 && position <= 16) return 'B'
        if (position >= 17 && position <= 24) return 'C'
        if (position >= 25 && position <= 32) return 'D'
      }
    }
    console.warn(`无法确定选手${playerId}的小组（随机ID）`)
    return null
  }
  
  // 标准ID范围
  if (playerId >= 1 && playerId <= 8) return 'A'
  if (playerId >= 9 && playerId <= 16) return 'B'
  if (playerId >= 17 && playerId <= 24) return 'C'
  if (playerId >= 25 && playerId <= 32) return 'D'
  
  console.warn(`选手${playerId}的ID超出范围`)
  return null
}

// 获取选手的预赛小组编号（1-8）
const getPlayerPreliminaryGroup = (playerId: number): number | null => {
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) {
    console.warn(`无法获取比赛信息，无法确定选手${playerId}的预赛小组编号`)
    return null
  }
  
  const player = currentTournament.players.find(p => p.id === playerId)
  if (!player) {
    console.warn(`无法找到选手${playerId}`)
    return null
  }
  
  console.log(`选手${playerId} (${player.name}) 的group属性: ${player.group}, 类型: ${typeof player.group}`)
  
  if (player.group !== undefined && player.group !== null) {
    const groupNumber = Number(player.group)
    if (groupNumber >= 1 && groupNumber <= 8) {
      console.log(`✅ 成功获取选手${playerId}的预赛小组编号: ${groupNumber}`)
      return groupNumber
    } else {
      console.warn(`⚠️ 选手${playerId}的group属性值${groupNumber}不在有效范围(1-8)内`)
    }
  } else {
    console.warn(`⚠️ 选手${playerId}没有设置group属性`)
  }
  
  return null
}

// 根据预赛小组编号获取胜者组第一轮失败者进入败者组第二轮的位置
// 规则（根据用户需求和实际DOM结构）：
// DOM中的实际显示文本：
//   winner-1 → "胜者10"
//   winner-2 → "胜者12"
//   winner-3 → "胜者14"
//   winner-4 → "胜者16"
//   winner-5 → "胜者2"
//   winner-6 → "胜者4"
//   winner-7 → "胜者6"
//   winner-8 → "胜者8"
//
// 用户需求映射（按显示文本）：
// 第1组 → 败者组C组第二轮中的"胜者2" → winner-5
// 第2组 → 败者组C组第二轮中的"胜者4" → winner-6
// 第3组 → 败者组D组第二轮中的"胜者6" → winner-7
// 第4组 → 败者组D组第二轮中的"胜者8" → winner-8
// 第5组 → 败者组A组第二轮中的"胜者10" → winner-1
// 第6组 → 败者组A组第二轮中的"胜者12" → winner-2
// 第7组 → 败者组B组第二轮中的"胜者14" → winner-3
// 第8组 → 败者组B组第二轮中的"胜者16" → winner-4
const getLoserGroupRound2PositionByPreliminaryGroup = (preliminaryGroup: number): string | null => {
  const positionMap: { [key: number]: string } = {
    1: 'winner-5',   // 第1组失败者 → 败者组C组第二轮中的"胜者2" (winner-5)
    2: 'winner-6',   // 第2组失败者 → 败者组C组第二轮中的"胜者4" (winner-6)
    3: 'winner-7',   // 第3组失败者 → 败者组D组第二轮中的"胜者6" (winner-7)
    4: 'winner-8',   // 第4组失败者 → 败者组D组第二轮中的"胜者8" (winner-8)
    5: 'winner-1',   // 第5组失败者 → 败者组A组第二轮中的"胜者10" (winner-1)
    6: 'winner-2',   // 第6组失败者 → 败者组A组第二轮中的"胜者12" (winner-2)
    7: 'winner-3',   // 第7组失败者 → 败者组B组第二轮中的"胜者14" (winner-3)
    8: 'winner-4'    // 第8组失败者 → 败者组B组第二轮中的"胜者16" (winner-4)
  }
  
  const position = positionMap[preliminaryGroup]
  if (!position) {
    console.warn(`无法找到预赛小组${preliminaryGroup}对应的败者组位置`)
    return null
  }
  
  return position
}

// 根据小组和轮次获取败者组目标位置
const getLoserGroupTargetPosition = (winnerGroup: 'A' | 'B' | 'C' | 'D', round: number): string => {
  console.log(`获取败者组目标位置: ${winnerGroup}组 -> 第${round}轮`)
  
  // 根据小组交叉进入规则确定目标位置
  const groupMapping = {
    'A': { 2: 'C', 4: 'B', 6: 'C' }, // A组失败者进入C组第二轮，B组第四轮，C组第六轮
    'B': { 2: 'C', 4: 'B', 6: 'D' }, // B组失败者进入C组第二轮，B组第四轮，D组第六轮
    'C': { 2: 'C', 4: 'D', 6: 'A' }, // C组失败者进入C组第二轮，D组第四轮，A组第六轮
    'D': { 2: 'C', 4: 'D', 6: 'B' }  // D组失败者进入C组第二轮，D组第四轮，B组第六轮
  }
  
  const targetGroup = groupMapping[winnerGroup][round as keyof typeof groupMapping[typeof winnerGroup]]
  console.log(`目标小组: ${targetGroup}`)
  
  if (!targetGroup) {
    console.warn(`无法找到${winnerGroup}组在第${round}轮的目标小组`)
    return ''
  }
  
  // 根据目标小组和轮次生成选择器
  // 败者组中使用的是 winner-1 到 winner-8 的格式，而不是 winner-round2-1
  const groupPositions = {
    'A': { 2: '1', 4: '1', 6: '1' },  // A组对应败者组第1个位置
    'B': { 2: '2', 4: '2', 6: '2' },  // B组对应败者组第2个位置
    'C': { 2: '3', 4: '3', 6: '3' },  // C组对应败者组第3个位置
    'D': { 2: '4', 4: '4', 6: '4' }   // D组对应败者组第4个位置
  }
  
  console.log(`目标小组: ${targetGroup}, 轮次: ${round}`)
  const groupKey = targetGroup as keyof typeof groupPositions
  const groupPositionMap = groupPositions[groupKey]
  if (!groupPositionMap) {
    console.warn(`无法找到小组 ${targetGroup} 的位置映射`)
    return ''
  }
  console.log(`小组位置映射:`, groupPositionMap)
  
  const roundKey = round as keyof typeof groupPositionMap
  const position = groupPositionMap[roundKey]
  if (!position) {
    console.warn(`无法找到小组 ${targetGroup} 在轮次 ${round} 的位置`)
    return ''
  }
  
  if (round === 8) {
    const result = 'winner-round8-1' // 第八轮只有一个位置
    console.log(`生成的选择器: ${result}`)
    return result
  }
  
  // 使用 winner-{position} 格式
  const result = `winner-${position}`
  console.log(`生成的选择器: ${result}`)
  return result
}

// 比赛结果存储
const matchResults = ref(new Map<string, {
  player1Id: number,
  player2Id: number,
  score1: number,
  score2: number,
  winner: number,
  completed: boolean
}>())

// 提交比赛结果
const submitMatchResult = (winnerId: number) => {
  const { player1Id, player2Id, score1, score2, matchId, isReplay } = matchDialog.value
  
  // 如果是重新选择，需要清除之前的结果
  if (isReplay) {
    clearPreviousMatchResult(player1Id, player2Id, matchId)
  }
  
  // 保存比赛结果
  matchResults.value.set(matchId, {
    player1Id,
    player2Id,
    score1,
    score2,
    winner: winnerId,
    completed: true
  })
  
  // 根据轮次更新对阵图显示
  console.log('submitMatchResult - matchId:', matchId)
  console.log('submitMatchResult - 判断顺序: 优先检查loser-round2, loser-round1等，再检查winner-round1, winner-round2等')
  
  // 重要：优先检查 loser-round2，确保败者组第二轮的比赛不会被误判为胜者组
  // 因为如果 matchId 是 loser-round2，它不会包含 winner-round 字符串，所以先检查败者组是安全的
  if (matchId.includes('loser-round2')) {
    console.log('✅ 匹配到 loser-round2，调用handleLoserGroupRound2')
    handleLoserGroupRound2(winnerId, 'win')
  } else if (matchId.includes('loser-round1')) {
    console.log('✅ 匹配到 loser-round1，调用handleLoserGroupRound1')
    handleLoserGroupRound1(winnerId, 'win')
  } else if (matchId.includes('loser-round')) {
    // 其他败者组比赛逻辑
    console.log('✅ 匹配到其他败者组轮次')
    ElMessage.success('败者组比赛结果已保存')
  } else if (matchId.includes('winner-round1')) {
    console.log('✅ 匹配到 winner-round1，调用handleWinnerGroupRound1')
    handleWinnerGroupRound1(winnerId, 'win')
  } else if (matchId.includes('winner-round2')) {
    console.log('✅ 匹配到 winner-round2，调用handleWinnerGroupRound2')
    handleWinnerGroupRound2(winnerId, 'win')
  } else if (matchId.includes('winner-round3')) {
    console.log('✅ 匹配到 winner-round3，调用handleWinnerGroupRound3')
    handleWinnerGroupRound3(winnerId, 'win')
  } else if (matchId.includes('winner-round4')) {
    console.log('✅ 匹配到 winner-round4，调用handleWinnerGroupRound4')
    handleWinnerGroupRound4(winnerId, 'win')
  } else {
    // 默认处理（初赛）
    console.log('⚠️ 未匹配到任何轮次模式，调用默认处理（初赛）')
    updateMatchDisplay(player1Id, player2Id, winnerId)
  }
  
  // 关闭对话框
  matchDialog.value.visible = false
  
  ElMessage.success(isReplay ? '比赛结果已更新' : '比赛结果已提交')
}

// 清除之前的比赛结果
const clearPreviousMatchResult = (player1Id: number, player2Id: number, matchId: string) => {
  console.log(`[clearPreviousMatchResult] 清除选手${player1Id}和选手${player2Id}的之前结果，matchId: ${matchId}`)
  
  const player1 = getPlayerByIdNew(player1Id)
  const player2 = getPlayerByIdNew(player2Id)
  
  if (!player1 || !player2) {
    console.error('[clearPreviousMatchResult] 找不到选手信息')
    return
  }
  
  // 根据matchId判断轮次，清除对应轮次的结果
  if (matchId.includes('winner-round1')) {
    // 清除胜者组第一轮的结果
    console.log('[clearPreviousMatchResult] 清除胜者组第一轮结果')
    clearWinnerGroupRound1Result(player1, player2)
  } else if (matchId.includes('winner-round2')) {
    // 清除胜者组第二轮的结果
    console.log('[clearPreviousMatchResult] 清除胜者组第二轮结果')
    clearWinnerGroupRound2Result(player1, player2)
  } else if (matchId.includes('winner-round3')) {
    // 清除胜者组第三轮的结果
    console.log('[clearPreviousMatchResult] 清除胜者组第三轮结果')
    clearWinnerGroupRound3Result(player1, player2)
  } else if (matchId.includes('winner-round4')) {
    // 清除胜者组第四轮的结果
    console.log('[clearPreviousMatchResult] 清除胜者组第四轮结果')
    clearWinnerGroupRound4Result(player1, player2)
  } else {
    // 默认清除初始比赛的结果
    console.log('[clearPreviousMatchResult] 清除初始比赛结果')
    
    // 清除初始选手框的状态
    clearInitialPlayerBox(player1Id)
    clearInitialPlayerBox(player2Id)
    
    // 清除胜者组第一轮中的结果（如果这两个选手已经在胜者组第一轮中）
    clearWinnerGroupRound1Result(player1, player2)
    
    // 清除败者组第一轮中的结果（如果这两个选手已经在败者组第一轮中）
    clearLoserGroupRound1Result(player1, player2)
    
    // 清除胜者组第二轮及之后的结果（如果已移动）
    clearWinnerGroupRound2Result(player1, player2)
    clearWinnerGroupRound3Result(player1, player2)
    clearWinnerGroupRound4Result(player1, player2)
  }
}

// 清除胜者组第一轮的结果
const clearWinnerGroupRound1Result = (player1: Player, player2: Player) => {
  console.log(`[clearWinnerGroupRound1Result] 清除选手 ${player1.name} 和 ${player2.name} 在胜者组第一轮中的结果`)
  
  // 方法1：通过遍历所有胜者组第一轮的位置来查找并清除
  for (let pos = 1; pos <= 16; pos++) {
    const player1Id = (pos - 1) * 2 + 1
    const player2Id = (pos - 1) * 2 + 2
    
    // 查找包含这些选手ID的元素
    const player1Element = document.querySelector(`[data-player-id="${player1Id}"]`) as HTMLElement
    const player2Element = document.querySelector(`[data-player-id="${player2Id}"]`) as HTMLElement
    
    if (player1Element || player2Element) {
      // 向上查找包含选手名称的.member元素
      const searchElement = player1Element || player2Element
      let current: HTMLElement | null = searchElement.parentElement
      
      for (let i = 0; i < 4 && current; i++) {
        const memberElement = current.querySelector('.member') as HTMLElement
        if (memberElement) {
          const memberText = memberElement.textContent?.trim()
          // 检查这个member元素是否包含这两个选手的名称
          if (memberText === player1.name || memberText === player2.name) {
            // 检查这个元素是否在胜者组第一轮（包含data-player-id的子元素）
            const hasPlayerIdChild = memberElement.parentElement?.querySelector('[data-player-id]')
            if (hasPlayerIdChild) {
              console.log(`[clearWinnerGroupRound1Result] 找到并清除位置 ${pos} 的选手: ${memberText}`)
              memberElement.textContent = `胜者${pos}`
              resetElementStyle(memberElement)
              break
            }
          }
        }
        current = current.parentElement
      }
    }
  }
  
  // 方法2：直接遍历所有.member元素（备用方法）
  const allMembers = document.querySelectorAll('.winners-bracket .member')
  for (const member of Array.from(allMembers)) {
    const memberText = member.textContent?.trim()
    if (memberText === player1.name || memberText === player2.name) {
      // 检查这个元素是否在胜者组第一轮（包含data-player-id的子元素）
      const hasPlayerIdChild = member.parentElement?.querySelector('[data-player-id]')
      if (hasPlayerIdChild) {
        // 尝试获取位置
        const foundPosition = getWinnerRound1PositionFromElement(member as HTMLElement)
        if (foundPosition !== null && foundPosition > 0) {
          const memberElement = member as HTMLElement
          const positionText = `胜者${foundPosition}`
          memberElement.textContent = positionText
          resetElementStyle(memberElement)
        }
      }
    }
  }
  
  // 清除胜者组第二轮中的结果（如果已移动）
  for (let pos = 1; pos <= 8; pos++) {
    const element = document.querySelector(`[data-source="winner-round2-${pos}"]`) as HTMLElement
    if (element && (element.textContent?.trim() === player1.name || element.textContent?.trim() === player2.name)) {
      console.log(`[clearWinnerGroupRound1Result] 清除胜者组第二轮位置 ${pos} 的选手`)
      element.textContent = `胜者${pos}`
      resetElementStyle(element)
    }
  }
}

// 清除败者组第一轮的结果
const clearLoserGroupRound1Result = (player1: Player, player2: Player) => {
  console.log(`[clearLoserGroupRound1Result] 清除选手 ${player1.name} 和 ${player2.name} 在败者组第一轮中的结果`)
  
  // 清除败者组第一轮中的结果
  const loserRound1Elements = document.querySelectorAll('.loser-match[data-source*="-"]')
  for (const element of Array.from(loserRound1Elements)) {
    const text = element.textContent?.trim()
    if (text === player1.name || text === player2.name) {
      const dataSource = element.getAttribute('data-source')
      if (dataSource) {
        // 根据data-source确定位置（如"1-2" -> 败者1）
        const match = dataSource.match(/(\d+)-(\d+)/)
        if (match) {
          const pos = Math.ceil(parseInt(match[1]) / 2)
          console.log(`[clearLoserGroupRound1Result] 清除败者组第一轮位置 ${pos} 的选手`)
          element.textContent = `败者${pos}`
          resetElementStyle(element as HTMLElement)
        }
      }
    }
  }
  
  // 清除败者组第二轮中的结果（如果已移动）
  for (let pos = 1; pos <= 16; pos++) {
    // 清除败者框
    const loserElement = document.querySelector(`[data-source="loser-round2-${pos}"]`) as HTMLElement
    if (loserElement && (loserElement.textContent?.trim() === player1.name || loserElement.textContent?.trim() === player2.name)) {
      console.log(`[clearLoserGroupRound1Result] 清除败者组第二轮败者框位置 ${pos} 的选手`)
      loserElement.textContent = `败者${pos}`
      resetElementStyle(loserElement)
    }
    
    // 清除胜者框
    const winnerElement = document.querySelector(`.loser-round-2-item-${pos} [data-source="winner-${pos}"]`) as HTMLElement
    if (winnerElement && (winnerElement.textContent?.trim() === player1.name || winnerElement.textContent?.trim() === player2.name)) {
      console.log(`[clearLoserGroupRound1Result] 清除败者组第二轮胜者框位置 ${pos} 的选手`)
      winnerElement.textContent = `胜者${pos}`
      resetElementStyle(winnerElement)
    }
  }
}

// 清除初始选手框的状态
const clearInitialPlayerBox = (playerId: number) => {
  const element = document.querySelector(`[data-player-id="${playerId}"]`) as HTMLElement
  if (element) {
    const player = getPlayerByIdNew(playerId)
    if (player) {
      // 重置为默认状态
      element.textContent = `选手${playerId}`
      element.style.backgroundColor = ''
      element.style.borderColor = ''
      element.style.color = ''
      element.style.borderWidth = ''
      element.style.fontWeight = ''
      element.style.opacity = ''
      element.innerHTML = `选手${playerId}`
      console.log(`[clearInitialPlayerBox] 已清除选手${playerId}的初始框状态`)
    }
  }
}

// 清除胜者组第二轮的结果
const clearWinnerGroupRound2Result = (player1: Player, player2: Player) => {
  // 清除胜者组第二轮中的结果
  for (let pos = 1; pos <= 8; pos++) {
    const element = document.querySelector(`[data-source="winner-round2-${pos}"]`) as HTMLElement
    if (element && (element.textContent?.trim() === player1.name || element.textContent?.trim() === player2.name)) {
      element.textContent = `胜者${pos}`
      resetElementStyle(element)
    }
  }
  
  // 清除胜者组第三轮中的结果（如果已移动）
  for (let pos = 1; pos <= 4; pos++) {
    const element = document.querySelector(`[data-source="winner-round3-${pos}"]`) as HTMLElement
    if (element && (element.textContent?.trim() === player1.name || element.textContent?.trim() === player2.name)) {
      element.textContent = `胜者${pos}`
      resetElementStyle(element)
    }
  }
}

// 清除胜者组第三轮的结果
const clearWinnerGroupRound3Result = (player1: Player, player2: Player) => {
  // 清除胜者组第三轮中的结果
  for (let pos = 1; pos <= 4; pos++) {
    const element = document.querySelector(`[data-source="winner-round3-${pos}"]`) as HTMLElement
    if (element && (element.textContent?.trim() === player1.name || element.textContent?.trim() === player2.name)) {
      element.textContent = `胜者${pos}`
      resetElementStyle(element)
    }
  }
  
  // 清除胜者组第四轮中的结果（如果已移动）
  for (let pos = 1; pos <= 2; pos++) {
    const element = document.querySelector(`[data-source="winner-round4-${pos}"]`) as HTMLElement
    if (element && (element.textContent?.trim() === player1.name || element.textContent?.trim() === player2.name)) {
      element.textContent = pos === 1 ? '半决赛1' : '半决赛2'
      resetElementStyle(element)
    }
  }
}

// 清除胜者组第四轮的结果
const clearWinnerGroupRound4Result = (player1: Player, player2: Player) => {
  // 清除胜者组第四轮中的结果
  for (let pos = 1; pos <= 2; pos++) {
    const element = document.querySelector(`[data-source="winner-round4-${pos}"]`) as HTMLElement
    if (element && (element.textContent?.trim() === player1.name || element.textContent?.trim() === player2.name)) {
      element.textContent = pos === 1 ? '半决赛1' : '半决赛2'
      resetElementStyle(element)
    }
  }
  
  // 清除胜者组冠军位置
  const championElement = document.querySelector('.champion') as HTMLElement
  if (championElement && (championElement.textContent?.trim() === player1.name || championElement.textContent?.trim() === player2.name)) {
    championElement.textContent = '胜者组冠军'
    resetElementStyle(championElement)
  }
}

// 辅助函数：重置元素样式
const resetElementStyle = (element: HTMLElement) => {
  element.style.backgroundColor = ''
  element.style.borderColor = ''
  element.style.color = ''
  element.style.fontWeight = ''
  element.style.padding = ''
  element.style.borderRadius = ''
  element.style.borderWidth = ''
  element.style.opacity = ''
}

// 辅助函数：从元素获取胜者组第一轮位置
const getWinnerRound1PositionFromElement = (element: HTMLElement): number | null => {
  // 向上查找包含data-player-id的元素，然后计算位置
  let current: HTMLElement | null = element.parentElement
  
  for (let i = 0; i < 4 && current; i++) {
    const player1Element = current.querySelector('[data-player-id="1"]')
    if (player1Element) {
      // 找到了包含选手1的元素，这是位置1
      return 1
    }
    
    // 检查其他位置
    for (let pos = 2; pos <= 16; pos++) {
      const player1Id = (pos - 1) * 2 + 1
      const player2Id = (pos - 1) * 2 + 2
      if (current.querySelector(`[data-player-id="${player1Id}"], [data-player-id="${player2Id}"]`)) {
        return pos
      }
    }
    
    current = current.parentElement
  }
  
  return null
}

// 清除胜者组位置（使用data-source直接定位）
const clearWinnerGroupPosition = (position: number) => {
  console.log(`清除胜者组第${position}位`)
  
  // 计算对应的选手ID
  const player1Id = (position - 1) * 2 + 1
  const player2Id = (position - 1) * 2 + 2
  
  console.log(`查找选手${player1Id}和选手${player2Id}对应的胜者${position}位置进行清除`)
  
  // 使用data-source属性直接定位胜者框
  const targetSelector = `[data-source="winner-${player1Id}-${player2Id}"]`
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    // 检查这个胜者框是否已经被占用（有自定义样式或内容）
    const hasCustomStyle = targetElement.style.backgroundColor || 
                          targetElement.style.borderColor || 
                          targetElement.style.fontWeight ||
                          targetElement.style.padding
    const hasCustomContent = targetElement.textContent !== `胜者${position}` && 
                            !targetElement.textContent?.includes('胜者')
    
    if (hasCustomStyle || hasCustomContent) {
      console.log(`找到需要清除的胜者组第${position}位，当前内容: ${targetElement.textContent}`)
      // 重置为默认状态
      targetElement.textContent = `胜者${position}`
      targetElement.style.backgroundColor = ''
      targetElement.style.borderColor = ''
      targetElement.style.color = ''
      targetElement.style.fontWeight = ''
      targetElement.style.padding = ''
      targetElement.style.borderRadius = ''
      targetElement.style.borderWidth = ''
      targetElement.style.opacity = ''
      targetElement.innerHTML = `胜者${position}` // 确保清除所有HTML内容
      console.log(`已清除胜者组第${position}位 (${targetSelector})`)
    } else {
      console.log(`胜者组第${position}位已经是默认状态，无需清除`)
    }
  } else {
    console.warn(`未找到胜者组第${position}位: ${targetSelector}`)
  }
}

// 清除败者组位置
const clearLoserGroupPosition = (position: number) => {
  console.log(`清除败者组第${position}位`)
  
  const selectors = [
    '[data-source="1-2"]',
    '[data-source="3-4"]',
    '[data-source="5-6"]',
    '[data-source="7-8"]',
    '[data-source="9-10"]',
    '[data-source="11-12"]',
    '[data-source="13-14"]',
    '[data-source="15-16"]',
    '[data-source="17-18"]',
    '[data-source="19-20"]',
    '[data-source="21-22"]',
    '[data-source="23-24"]',
    '[data-source="25-26"]',
    '[data-source="27-28"]',
    '[data-source="29-30"]',
    '[data-source="31-32"]'
  ]
  
  const targetSelector = selectors[position - 1]
  if (targetSelector) {
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    if (targetElement) {
      // 检查是否已经被占用
      const hasCustomStyle = targetElement.style.backgroundColor || 
                            targetElement.style.borderColor || 
                            targetElement.style.fontWeight ||
                            targetElement.style.padding
      const hasCustomContent = targetElement.textContent !== `败者${position}` && 
                              !targetElement.textContent?.includes('败者')
      
      if (hasCustomStyle || hasCustomContent) {
        console.log(`找到需要清除的败者组第${position}位，当前内容: ${targetElement.textContent}`)
        // 重置为默认状态
        targetElement.textContent = `败者${position}`
        targetElement.style.backgroundColor = ''
        targetElement.style.borderColor = ''
        targetElement.style.color = ''
        targetElement.style.fontWeight = ''
        targetElement.style.padding = ''
        targetElement.style.borderRadius = ''
        targetElement.style.borderWidth = ''
        targetElement.style.opacity = ''
        targetElement.innerHTML = `败者${position}` // 确保清除所有HTML内容
        console.log(`已清除败者组第${position}位`)
      } else {
        console.log(`败者组第${position}位已经是默认状态，无需清除`)
      }
    } else {
      console.log(`未找到败者组第${position}位的DOM元素: ${targetSelector}`)
    }
  } else {
    console.log(`未找到败者组第${position}位的选择器`)
  }
}

// 更新对阵图显示
const updateMatchDisplay = async (player1Id: number, player2Id: number, winnerId: number) => {
  const loserId = winnerId === player1Id ? player2Id : player1Id
  const winner = getPlayerByIdNew(winnerId)
  const loser = getPlayerByIdNew(loserId)
  
  if (!winner || !loser) {
    console.error('[updateMatchDisplay] 找不到选手信息')
    return
  }
  
  console.log(`[updateMatchDisplay] 比赛结果: ${winner.name} (ID:${winnerId}) 战胜 ${loser.name} (ID:${loserId})`)
  
  // 使用 nextTick 确保 DOM 已完全渲染后再移动
  await nextTick()
  // 额外等待一小段时间，确保清除操作完成
  await new Promise(resolve => setTimeout(resolve, 100))
  
  // 移动胜者到下一轮和败者到败者组
  await moveWinnerToNextRound(winnerId, loserId)
}

// 完整的比赛逻辑系统
const tournamentLogic = {
  // 选手框位置映射
  positions: {
    // 初始选手位置 (1-32)
    initial: (id: number) => `[data-player-id="${id}"]`,
    
    // 胜者组位置
    winnerGroup: {
      // 第一轮 (16进8)
      round1: (position: number) => {
        const selectors = [
          '[data-source="winner-1-2"]',
          '[data-source="winner-3-4"]',
          '[data-source="winner-5-6"]',
          '[data-source="winner-7-8"]',
          '[data-source="winner-9-10"]',
          '[data-source="winner-11-12"]',
          '[data-source="winner-13-14"]',
          '[data-source="winner-15-16"]',
          '[data-source="winner-17-18"]',
          '[data-source="winner-19-20"]',
          '[data-source="winner-21-22"]',
          '[data-source="winner-23-24"]',
          '[data-source="winner-25-26"]',
          '[data-source="winner-27-28"]',
          '[data-source="winner-29-30"]',
          '[data-source="winner-31-32"]'
        ]
        return selectors[position - 1] || null
      },
      
      // 第二轮 (8进4)
      round2: (position: number) => {
        const selectors = [
          'div.member:contains("胜者1")',
          'div.member:contains("胜者3")',
          'div.member:contains("胜者5")',
          'div.member:contains("胜者7")',
          'div.member:contains("胜者9")',
          'div.member:contains("胜者11")',
          'div.member:contains("胜者13")',
          'div.member:contains("胜者15")'
        ]
        return selectors[position - 1] || null
      },
      
      // 第三轮 (4进2)
      round3: (position: number) => {
        const selectors = [
          'div.member:contains("胜者1")',
          'div.member:contains("胜者5")',
          'div.member:contains("胜者9")',
          'div.member:contains("胜者13")'
        ]
        return selectors[position - 1] || null
      },
      
      // 第四轮 (2进1) - 半决赛
      round4: (position: number) => {
        const selectors = [
          'div.member:contains("半决赛1")',
          'div.member:contains("半决赛2")'
        ]
        return selectors[position - 1] || null
      }
    },
    
    // 败者组位置
    loserGroup: {
      // 第一轮 (16进8)
      round1: (position: number) => {
        const selectors = [
          '[data-source="1-2"]',
          '[data-source="3-4"]',
          '[data-source="5-6"]',
          '[data-source="7-8"]',
          '[data-source="9-10"]',
          '[data-source="11-12"]',
          '[data-source="13-14"]',
          '[data-source="15-16"]',
          '[data-source="17-18"]',
          '[data-source="19-20"]',
          '[data-source="21-22"]',
          '[data-source="23-24"]',
          '[data-source="25-26"]',
          '[data-source="27-28"]',
          '[data-source="29-30"]',
          '[data-source="31-32"]'
        ]
        return selectors[position - 1] || null
      }
    }
  },
  
  // 获取选手的胜者组位置
  getWinnerGroupPosition: (playerId: number) => {
    return Math.ceil(playerId / 2)
  },
  
  // 获取选手的败者组位置
  getLoserGroupPosition: (playerId: number) => {
    return Math.ceil(playerId / 2)
  },
  
  // 获取胜者组第二轮位置
  getWinnerGroupRound2Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  },
  
  // 获取胜者组第三轮位置
  getWinnerGroupRound3Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  },
  
  // 获取胜者组第四轮位置
  getWinnerGroupRound4Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  },
  
  // 获取败者组第二轮位置
  getLoserGroupRound2Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  },
  
  // 获取败者组第三轮位置
  getLoserGroupRound3Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  },
  
  // 获取败者组第四轮位置
  getLoserGroupRound4Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  },
  
  // 获取败者组第五轮位置
  getLoserGroupRound5Position: (currentPosition: number) => {
    return Math.ceil(currentPosition / 2)
  }
}

// 移动胜者到胜者组第二轮
const moveToWinnerGroupRound2 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到胜者组第二轮第${position}位`)
  
  const targetSelector = `[data-source="winner-round2-${position}"]`
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#f0f9eb'
    targetElement.style.borderColor = '#16a34a'
    targetElement.style.color = '#15803d'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到胜者组第二轮第${position}位`)
  } else {
    console.warn(`未找到胜者组第二轮第${position}位: ${targetSelector}`)
  }
}

// 移动胜者到胜者组第三轮
const moveToWinnerGroupRound3 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到胜者组第三轮第${position}位`)
  
  const targetSelector = `[data-source="winner-round3-${position}"]`
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#f0f9eb'
    targetElement.style.borderColor = '#16a34a'
    targetElement.style.color = '#15803d'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到胜者组第三轮第${position}位`)
  } else {
    console.warn(`未找到胜者组第三轮第${position}位: ${targetSelector}`)
  }
}

// 移动胜者到胜者组第四轮
const moveToWinnerGroupRound4 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到胜者组第四轮第${position}位`)
  
  const targetSelector = `[data-source="winner-round4-${position}"]`
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#f0f9eb'
    targetElement.style.borderColor = '#16a34a'
    targetElement.style.color = '#15803d'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到胜者组第四轮第${position}位`)
  } else {
    console.warn(`未找到胜者组第四轮第${position}位: ${targetSelector}`)
  }
}

// 移动胜者到胜者组冠军位置
const moveToWinnerGroupChampion = (player: Player) => {
  console.log(`选手${player.name}成为胜者组冠军`)
  
  // 这里可以添加冠军显示逻辑
  ElMessage.success(`${player.name} 成为胜者组冠军！`)
}

// 移动败者到败者组第二轮
const moveToLoserGroupRound2 = (player: Player, position: number): boolean => {
  console.log(`[moveToLoserGroupRound2] 移动选手${player.name}到败者组第二轮第${position}位`)
  
  const targetSelector = `[data-source="loser-round2-${position}"]`
  console.log(`[moveToLoserGroupRound2] 查找选择器: ${targetSelector}`)
  
  // 尝试立即查找
  const tryMove = (): boolean => {
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    
    if (targetElement) {
      console.log(`[moveToLoserGroupRound2] ✅ 找到目标元素，当前内容: ${targetElement.textContent}`)
      targetElement.textContent = player.name
      // 败者组中胜利的选手使用绿色（胜者颜色）
      targetElement.style.backgroundColor = '#f0f9eb'
      targetElement.style.borderColor = '#16a34a'
      targetElement.style.color = '#15803d'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`[moveToLoserGroupRound2] ✅ 选手${player.name}已成功移动到败者组第二轮第${position}位`)
      return true
    } else {
      console.warn(`[moveToLoserGroupRound2] ⚠️ 未找到败者组第二轮第${position}位: ${targetSelector}`)
      // 列出所有可用的败者组第二轮位置供调试
      const allLoserRound2Elements = document.querySelectorAll('[data-source^="loser-round2-"]')
      console.log(`[moveToLoserGroupRound2] 可用的败者组第二轮位置:`, Array.from(allLoserRound2Elements).map(el => ({
        dataSource: el.getAttribute('data-source'),
        textContent: el.textContent
      })))
      return false
    }
  }
  
  // 立即尝试
  if (tryMove()) {
    return true
  }
  
  // 如果找不到，使用 nextTick 等待 DOM 更新
  nextTick(() => {
    if (tryMove()) {
      return
    }
    // 如果 nextTick 后还找不到，延迟重试
    setTimeout(() => {
      if (!tryMove()) {
        console.error(`[moveToLoserGroupRound2] ❌ 多次尝试后仍未找到败者组第二轮第${position}位`)
        ElMessage.error(`无法将${player.name}移动到败者组第二轮第${position}位，请检查DOM结构`)
      }
    }, 200)
  })
  
  return false
}

// 移动选手到败者组第二轮的胜者框位置（根据新的映射规则）
const moveToLoserGroupRound2WinnerBox = (player: Player, winnerBoxDataSource: string) => {
  console.log(`[moveToLoserGroupRound2WinnerBox] 移动选手${player.name}到败者组第二轮胜者框: ${winnerBoxDataSource}`)
  
  // 从 winnerBoxDataSource 中提取位置（例如 "winner-1" → 1）
  const match = winnerBoxDataSource.match(/winner-(\d+)/)
  if (!match) {
    console.error(`[moveToLoserGroupRound2WinnerBox] ❌ 无法从 ${winnerBoxDataSource} 中提取位置`)
    return
  }
  
  const position = parseInt(match[1])
  
  // 使用更精确的选择器，限定在败者组第二轮容器内，避免匹配到胜者组中的元素
  const targetSelector = `.loser-round-2-item-${position} [data-source="${winnerBoxDataSource}"]`
  console.log(`[moveToLoserGroupRound2WinnerBox] 查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    console.log(`[moveToLoserGroupRound2WinnerBox] 找到目标元素，当前内容: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    // 胜者框使用橙色样式（胜者颜色）
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#f59e0b'
    targetElement.style.color = '#c2410c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`[moveToLoserGroupRound2WinnerBox] ✅ 选手${player.name}已成功移动到败者组第二轮胜者框: ${winnerBoxDataSource}`)
  } else {
    console.error(`[moveToLoserGroupRound2WinnerBox] ❌ 未找到败者组第二轮胜者框: ${targetSelector}`)
    // 列出所有可用的败者组第二轮胜者框供调试
    const allLoserRound2WinnerBoxes = document.querySelectorAll('.loser-round-2-item [data-source^="winner-"]:not([data-source*="round"])')
    console.log(`[moveToLoserGroupRound2WinnerBox] 可用的败者组第二轮胜者框:`, Array.from(allLoserRound2WinnerBoxes).map(el => ({
      dataSource: el.getAttribute('data-source'),
      parent: el.closest('.loser-round-2-item')?.className
    })))
  }
}

// 移动选手到胜者10位置（橙色胜者10）
const moveToWinner10Position = (player: Player) => {
  console.log(`移动选手${player.name}到胜者10位置`)
  
  const targetSelector = `[data-source="winner-1"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到胜者10位置`)
  } else {
    console.warn(`未找到胜者10位置: ${targetSelector}`)
    // 尝试查找所有包含"胜者10"的元素
    const allElements = document.querySelectorAll('div.member')
    console.log('所有member元素:')
    allElements.forEach((el, index) => {
      const htmlEl = el as HTMLElement
      if (htmlEl.textContent?.includes('胜者10')) {
        console.log(`元素${index}: ${htmlEl.textContent} - data-source: ${htmlEl.getAttribute('data-source')}`)
      }
    })
  }
}

// 移动选手到败者组第二轮中的"胜者2"位置
const moveToWinner2Position = (player: Player) => {
  console.log(`移动选手${player.name}到败者组第二轮中的胜者2位置`)
  
  const targetSelector = `[data-source="winner-5"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第二轮中的胜者2位置`)
  } else {
    console.warn(`未找到败者组第二轮中的胜者2位置: ${targetSelector}`)
    // 尝试查找所有包含"胜者2"的元素
    const allElements = document.querySelectorAll('div.member')
    console.log('所有member元素:')
    allElements.forEach((el, index) => {
      const htmlEl = el as HTMLElement
      if (htmlEl.textContent?.includes('胜者2')) {
        console.log(`元素${index}: ${htmlEl.textContent} - data-source: ${htmlEl.getAttribute('data-source')}`)
      }
    })
  }
}

// 移动选手到败者组第二轮中的对应胜者位置
const moveToWinnerPositionInLoserRound2 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到败者组第二轮中的胜者位置`)
  
  // 根据位置映射到对应的胜者位置
  // 根据双败淘汰制规则，胜者组第一轮的失败者进入败者组第二轮中的对应位置
  const winnerPositionMap: { [key: number]: string } = {
    1: 'winner-1',    // 胜者组第一轮第1对的失败者进入winner-1位置
    2: 'winner-2',    // 胜者组第一轮第2对的失败者进入winner-2位置
    3: 'winner-3',    // 胜者组第一轮第3对的失败者进入winner-3位置
    4: 'winner-4',    // 胜者组第一轮第4对的失败者进入winner-4位置
    5: 'winner-5',    // 胜者组第一轮第5对的失败者进入winner-5位置
    6: 'winner-6',    // 胜者组第一轮第6对的失败者进入winner-6位置
    7: 'winner-7',    // 胜者组第一轮第7对的失败者进入winner-7位置
    8: 'winner-8'     // 胜者组第一轮第8对的失败者进入winner-8位置
  }
  
  const targetSelector = `[data-source="${winnerPositionMap[position]}"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第二轮中的胜者位置`)
  } else {
    console.warn(`未找到败者组第二轮中的胜者位置: ${targetSelector}`)
  }
}

// 移动选手到败者组第四轮中的对应胜者位置
const moveToWinnerPositionInLoserRound4 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到败者组第四轮中的胜者位置`)
  
  // 根据位置映射到对应的胜者位置
  const winnerPositionMap: { [key: number]: string } = {
    1: 'winner-23',   // 胜者组第三轮第1对的失败者进入胜者23位置
    2: 'winner-22',   // 胜者组第三轮第2对的失败者进入胜者22位置
    3: 'winner-25',   // 胜者组第三轮第3对的失败者进入胜者25位置
    4: 'winner-24'    // 胜者组第三轮第4对的失败者进入胜者24位置
  }
  
  const targetSelector = `[data-source="${winnerPositionMap[position]}"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第四轮中的胜者位置`)
  } else {
    console.warn(`未找到败者组第四轮中的胜者位置: ${targetSelector}`)
  }
}

// 移动选手到败者组第八轮中的胜者27位置
const moveToWinner27Position = (player: Player) => {
  console.log(`移动选手${player.name}到败者组第八轮中的胜者27位置`)
  
  const targetSelector = `[data-source="winner-27"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第八轮中的胜者27位置`)
  } else {
    console.warn(`未找到败者组第八轮中的胜者27位置: ${targetSelector}`)
  }
}

// 移动选手到败者组第二轮中的对应胜者位置（根据配对关系）
const moveToWinnerPositionInLoserRound2ByPair = (player: Player, pairPosition: number, targetPosition: string) => {
  console.log(`移动选手${player.name}到败者组第二轮中的${targetPosition}位置（配对位置${pairPosition}）`)
  
  const targetSelector = `[data-source="${targetPosition}"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第二轮中的${targetPosition}位置`)
  } else {
    console.warn(`未找到败者组第二轮中的${targetPosition}位置: ${targetSelector}`)
  }
}

// 移动选手到败者组第三轮的胜者框（winner-round3-X）
const moveToWinnerRound3InLoserGroup = (player: Player, position: number) => {
  console.log(`[moveToWinnerRound3InLoserGroup] 移动选手${player.name}到败者组第三轮胜者框第${position}位`)
  
  // 使用更精确的选择器，限定在败者组第三轮容器内，避免匹配到胜者组第三轮的元素
  // 败者组第三轮中的 winner-round3-X 在 .loser-round-3-item-X 容器内，且有 .round3-winner-overlay 类
  const targetSelector = `.loser-round-3-item-${position} .round3-winner-overlay[data-source="winner-round3-${position}"]`
  console.log(`[moveToWinnerRound3InLoserGroup] 查找选择器: ${targetSelector}`)
  
  // 尝试立即查找
  const tryMove = () => {
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    
    if (targetElement) {
      console.log(`[moveToWinnerRound3InLoserGroup] ✅ 找到目标元素，当前内容: ${targetElement.textContent}`)
      targetElement.textContent = player.name
      // 败者组中胜利的选手使用绿色（胜者颜色）
      targetElement.style.backgroundColor = '#f0f9eb'
      targetElement.style.borderColor = '#16a34a'
      targetElement.style.color = '#15803d'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`[moveToWinnerRound3InLoserGroup] ✅ 选手${player.name}已成功移动到败者组第三轮胜者框第${position}位`)
      
      // 更新 matchState（标记为败者组第三轮）
      matchState.value.loserGroupMatches.set(player.id, { group: 'loser', round: 3, position: position })
      console.log(`[moveToWinnerRound3InLoserGroup] ✅ 已更新matchState: ${player.name} → 败者组第三轮胜者框第${position}位`)
      
      return true
    } else {
      console.warn(`[moveToWinnerRound3InLoserGroup] ⚠️ 未找到败者组第三轮胜者框第${position}位: ${targetSelector}`)
      // 列出所有可用的败者组第三轮胜者框位置供调试
      const allWinnerRound3Elements = document.querySelectorAll('[data-source^="winner-round3-"]')
      console.log(`[moveToWinnerRound3InLoserGroup] 可用的败者组第三轮胜者框位置:`, Array.from(allWinnerRound3Elements).map(el => ({
        dataSource: el.getAttribute('data-source'),
        textContent: el.textContent
      })))
      return false
    }
  }
  
  // 立即尝试
  if (!tryMove()) {
    // 如果找不到，使用 nextTick 等待 DOM 更新
    nextTick(() => {
      if (!tryMove()) {
        // 如果 nextTick 后还找不到，延迟重试
        setTimeout(() => {
          if (!tryMove()) {
            console.error(`[moveToWinnerRound3InLoserGroup] ❌ 多次尝试后仍未找到败者组第三轮胜者框第${position}位`)
          }
        }, 200)
      }
    })
  }
}

// 移动败者到败者组第三轮
const moveToLoserGroupRound3 = (player: Player, position: number) => {
  console.log(`[moveToLoserGroupRound3] 移动选手${player.name}到败者组第三轮第${position}位`)
  
  const targetSelector = `[data-source="loser-round3-${position}"]`
  console.log(`[moveToLoserGroupRound3] 查找选择器: ${targetSelector}`)
  
  // 尝试立即查找
  const tryMove = () => {
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    
    if (targetElement) {
      console.log(`[moveToLoserGroupRound3] ✅ 找到目标元素，当前内容: ${targetElement.textContent}`)
      targetElement.textContent = player.name
      // 败者组中胜利的选手使用绿色（胜者颜色）
      targetElement.style.backgroundColor = '#f0f9eb'
      targetElement.style.borderColor = '#16a34a'
      targetElement.style.color = '#15803d'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`[moveToLoserGroupRound3] ✅ 选手${player.name}已成功移动到败者组第三轮第${position}位`)
      
      // 更新 matchState
      matchState.value.loserGroupMatches.set(player.id, { group: 'loser', round: 3, position: position })
      console.log(`[moveToLoserGroupRound3] ✅ 已更新matchState: ${player.name} → 败者组第三轮第${position}位`)
      
      return true
    } else {
      console.warn(`[moveToLoserGroupRound3] ⚠️ 未找到败者组第三轮第${position}位: ${targetSelector}`)
      // 列出所有可用的败者组第三轮位置供调试
      const allLoserRound3Elements = document.querySelectorAll('[data-source^="loser-round3-"]')
      console.log(`[moveToLoserGroupRound3] 可用的败者组第三轮位置:`, Array.from(allLoserRound3Elements).map(el => ({
        dataSource: el.getAttribute('data-source'),
        textContent: el.textContent
      })))
      return false
    }
  }
  
  // 立即尝试
  if (!tryMove()) {
    // 如果找不到，使用 nextTick 等待 DOM 更新
    nextTick(() => {
      if (!tryMove()) {
        // 如果 nextTick 后还找不到，延迟重试
        setTimeout(() => {
          if (!tryMove()) {
            console.error(`[moveToLoserGroupRound3] ❌ 多次尝试后仍未找到败者组第三轮第${position}位`)
          }
        }, 200)
      }
    })
  }
}

// 移动选手到败者组中的对应位置（根据小组交叉进入规则）
const moveToLoserGroupByGroup = (player: Player, group: 'A' | 'B' | 'C' | 'D', round: number, winnerRound1DataSource?: string | null) => {
  console.log(`移动选手${player.name}到败者组第${round}轮（${group}组）`)
  console.log(`选手ID: ${player.id}, 选手信息:`, player)
  console.log(`胜者组第一轮data-source: ${winnerRound1DataSource}`)
  
  // 如果是胜者组第一轮失败者进入败者组第二轮，使用新的映射规则
  if (round === 2) {
    // 优先检查：如果是A组失败者，根据胜者组第一轮中的位置映射
    if (group === 'A' && winnerRound1DataSource) {
      console.log(`A组失败者${player.name}，胜者组第一轮位置: ${winnerRound1DataSource}`)
      
      // A组在胜者组第一轮中的配对：
      // - 选手1-2 → winner-1-2（A组前两位）
      // - 选手3-4 → winner-3-4
      // - 选手5-6 → winner-5-6
      // - 选手7-8 → winner-7-8（A组后两位）
      //
      // 映射规则：
      // A组前两位（winner-1-2）的失败者 → 败者组第二轮中的"胜者2"（winner-5）
      // A组后两位（winner-7-8）的失败者 → 败者组第二轮中的"胜者4"（winner-6）
      let targetPosition: string | null = null
      if (winnerRound1DataSource === 'winner-1-2') {
        targetPosition = 'winner-5' // 胜者2
        console.log(`A组前两位失败者（winner-1-2） → 败者组第二轮中的"胜者2" (winner-5)`)
      } else if (winnerRound1DataSource === 'winner-7-8') {
        targetPosition = 'winner-6' // 胜者4
        console.log(`A组后两位失败者（winner-7-8） → 败者组第二轮中的"胜者4" (winner-6)`)
      } else {
        console.log(`A组其他配对（${winnerRound1DataSource}）不在此规则范围内，使用预赛小组映射规则`)
      }
      
      if (targetPosition) {
        const targetSelector = `[data-source="${targetPosition}"]`
        console.log(`查找选择器: ${targetSelector}`)
        
        const targetElement = document.querySelector(targetSelector) as HTMLElement
        if (targetElement) {
          console.log(`元素当前文本: ${targetElement.textContent}`)
          targetElement.textContent = player.name
          // 使用橙色样式表示从胜者组进入败者组的选手
          targetElement.style.backgroundColor = '#fff7ed'
          targetElement.style.borderColor = '#ea580c'
          targetElement.style.color = '#ea580c'
          targetElement.style.fontWeight = 'bold'
          targetElement.style.padding = '4px 8px'
          targetElement.style.borderRadius = '4px'
          targetElement.style.borderWidth = '2px'
          targetElement.style.opacity = '1'
          console.log(`✅ 选手${player.name}已移动到败者组第二轮中的${targetPosition}位置（A组，${winnerRound1DataSource}）`)
          return
        } else {
          console.warn(`❌ 未找到败者组第二轮中的${targetPosition}位置: ${targetSelector}`)
          // 继续使用回退逻辑
        }
      }
    }
    
    // 如果不是A组，或者A组但没有data-source，则使用预赛小组映射规则
    const preliminaryGroup = getPlayerPreliminaryGroup(player.id)
    console.log(`选手${player.name}的预赛小组编号: ${preliminaryGroup}`)
    
    if (preliminaryGroup !== null && preliminaryGroup !== undefined) {
      console.log(`选手${player.name}属于预赛第${preliminaryGroup}组，使用预赛小组映射规则`)
      const targetPosition = getLoserGroupRound2PositionByPreliminaryGroup(preliminaryGroup)
      console.log(`根据预赛小组${preliminaryGroup}，目标位置: ${targetPosition}`)
      
      if (targetPosition) {
        const targetSelector = `[data-source="${targetPosition}"]`
        console.log(`查找选择器: ${targetSelector}`)
        
        const targetElement = document.querySelector(targetSelector) as HTMLElement
        if (targetElement) {
          console.log(`元素当前文本: ${targetElement.textContent}`)
          targetElement.textContent = player.name
          // 使用橙色样式表示从胜者组进入败者组的选手
          targetElement.style.backgroundColor = '#fff7ed'
          targetElement.style.borderColor = '#ea580c'
          targetElement.style.color = '#ea580c'
          targetElement.style.fontWeight = 'bold'
          targetElement.style.padding = '4px 8px'
          targetElement.style.borderRadius = '4px'
          targetElement.style.borderWidth = '2px'
          targetElement.style.opacity = '1'
          console.log(`✅ 选手${player.name}已移动到败者组第二轮中的${targetPosition}位置（预赛第${preliminaryGroup}组）`)
          return
        } else {
          console.warn(`❌ 未找到败者组第二轮中的${targetPosition}位置: ${targetSelector}`)
          // 继续使用回退逻辑
        }
      } else {
        console.warn(`❌ 无法获取预赛小组${preliminaryGroup}对应的目标位置`)
        // 继续使用回退逻辑
      }
    } else {
      console.warn(`⚠️ 无法获取选手${player.name}的预赛小组编号，将回退到旧的映射规则`)
      console.warn(`⚠️ 选手详细信息: ID=${player.id}, group属性=${player.group}, 传入的group参数=${group}`)
      // 继续使用回退逻辑
    }
  }
  
  // 使用原有的映射规则（用于其他轮次）
  const targetPosition = getLoserGroupTargetPosition(group, round)
  console.log(`目标位置: ${targetPosition}`)
  
  if (!targetPosition) {
    console.warn(`无法确定${group}组在败者组第${round}轮的位置`)
    return
  }
  
  const targetSelector = `[data-source="${targetPosition}"]`
  console.log(`查找选择器: ${targetSelector}`)
  
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  console.log(`找到的元素:`, targetElement)
  
  if (targetElement) {
    console.log(`元素当前文本: ${targetElement.textContent}`)
    targetElement.textContent = player.name
    // 使用橙色样式表示从胜者组进入败者组的选手
    targetElement.style.backgroundColor = '#fff7ed'
    targetElement.style.borderColor = '#ea580c'
    targetElement.style.color = '#ea580c'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第${round}轮中的${targetPosition}位置`)
  } else {
    console.warn(`未找到败者组第${round}轮中的${targetPosition}位置: ${targetSelector}`)
    
    // 尝试查找所有可能的败者组元素
    const allLoserElements = document.querySelectorAll('[data-source*="round"]')
    console.log('所有败者组元素:', Array.from(allLoserElements).map(el => ({
      dataSource: el.getAttribute('data-source'),
      text: el.textContent?.trim()
    })))
  }
}

// 移动败者到败者组第四轮
const moveToLoserGroupRound4 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到败者组第四轮第${position}位`)
  
  const targetSelector = `[data-source="loser-round4-${position}"]`
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fef2f2'
    targetElement.style.borderColor = '#dc2626'
    targetElement.style.color = '#dc2626'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第四轮第${position}位`)
  } else {
    console.warn(`未找到败者组第四轮第${position}位: ${targetSelector}`)
  }
}

// 移动败者到败者组第五轮
const moveToLoserGroupRound5 = (player: Player, position: number) => {
  console.log(`移动选手${player.name}到败者组第五轮第${position}位`)
  
  const targetSelector = `[data-source="loser-round5-${position}"]`
  const targetElement = document.querySelector(targetSelector) as HTMLElement
  
  if (targetElement) {
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#fef2f2'
    targetElement.style.borderColor = '#dc2626'
    targetElement.style.color = '#dc2626'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`选手${player.name}已移动到败者组第五轮第${position}位`)
  } else {
    console.warn(`未找到败者组第五轮第${position}位: ${targetSelector}`)
  }
}

// 移动胜者到下一轮（完整版本）
const moveWinnerToNextRound = async (winnerId: number, loserId: number) => {
  const winner = getPlayerByIdNew(winnerId)
  const loser = getPlayerByIdNew(loserId)
  
  if (!winner || !loser) {
    console.error('找不到选手信息')
    return
  }
  
  console.log(`比赛结果: ${winner.name} (ID:${winnerId}) 战胜 ${loser.name} (ID:${loserId})`)
  
  // 计算位置 - 根据选手ID计算在胜者组和败者组的位置
  const winnerGroupPos = Math.ceil(winnerId / 2) // 选手1,2->胜者1; 选手3,4->胜者2; ...
  const loserGroupPos = Math.ceil(loserId / 2)   // 选手1,2->败者1; 选手3,4->败者2; ...
  
  // 更新初始选手框状态
  updatePlayerBox(winnerId, winner, 'winner')
  updatePlayerBox(loserId, loser, 'loser')
  
  // 移动胜者到胜者组第一轮（异步）
  await moveToWinnerGroupRound1(winner, winnerGroupPos)
  
  // 移动败者到败者组第一轮
  moveToLoserGroupRound1(loser, loserGroupPos)
  
  // 显示结果
  ElMessage.success(`${winner.name} 晋级胜者组第${winnerGroupPos}位，${loser.name} 进入败者组第${loserGroupPos}位`)
}

// 处理胜者组第一轮比赛结果
const handleWinnerGroupRound1 = async (playerId: number, result: 'win' | 'lose') => {
  const player = getPlayerByIdNew(playerId)
  if (!player) {
    console.error('[handleWinnerGroupRound1] 找不到选手信息')
    return
  }
  
  // 找到胜者组第一轮中的对手
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) {
    console.error('[handleWinnerGroupRound1] 找不到当前比赛信息')
    return
  }
  
  // 等待DOM更新
  await nextTick()
  await new Promise(resolve => setTimeout(resolve, 50))
  
  // 查找当前选手在胜者组第一轮中的位置
  // 通过查找包含该选手名称的.member元素，且该元素包含data-player-id的子元素
  let currentPlayerElement: HTMLElement | null = null
  let currentPosition: number | null = null
  
  // 遍历所有胜者组第一轮的位置（1-16）
  for (let pos = 1; pos <= 16; pos++) {
    const player1Id = (pos - 1) * 2 + 1
    const player2Id = (pos - 1) * 2 + 2
    
    // 查找包含这些选手ID的元素
    const player1Element = document.querySelector(`[data-player-id="${player1Id}"]`) as HTMLElement
    const player2Element = document.querySelector(`[data-player-id="${player2Id}"]`) as HTMLElement
    
    if (player1Element || player2Element) {
      // 向上查找包含选手名称的.member元素
      const searchElement = player1Element || player2Element
      let current: HTMLElement | null = searchElement.parentElement
      
      // 向上查找找到.member元素
      for (let i = 0; i < 4 && current; i++) {
        const memberElement = current.querySelector('.member') as HTMLElement
        if (memberElement) {
          const memberText = memberElement.textContent?.trim()
          // 检查这个member元素是否包含当前选手的名称
          if (memberText === player.name) {
            currentPlayerElement = memberElement
            currentPosition = pos
            break
          }
        }
        current = current.parentElement
      }
      
      if (currentPlayerElement && currentPosition) break
    }
  }
  
  if (!currentPlayerElement || !currentPosition) {
    console.error(`[handleWinnerGroupRound1] 找不到当前选手 ${player.name} 在胜者组第一轮中的位置`)
    ElMessage.error('找不到当前选手在胜者组第一轮中的位置')
    return
  }
  
  console.log(`[handleWinnerGroupRound1] 找到当前选手 ${player.name} 在位置 ${currentPosition}`)
  
  // 根据位置确定对手
  // 胜者1和胜者2配对，胜者3和胜者4配对，等等
  let opponentPosition: number
  if (currentPosition % 2 === 1) {
    // 奇数位置（1,3,5...）的对手是下一个偶数位置
    opponentPosition = currentPosition + 1
  } else {
    // 偶数位置（2,4,6...）的对手是前一个奇数位置
    opponentPosition = currentPosition - 1
  }
  
  // 查找对手元素
  const opponentPlayer1Id = (opponentPosition - 1) * 2 + 1
  const opponentPlayer2Id = (opponentPosition - 1) * 2 + 2
  const opponentPlayer1Element = document.querySelector(`[data-player-id="${opponentPlayer1Id}"]`) as HTMLElement
  const opponentPlayer2Element = document.querySelector(`[data-player-id="${opponentPlayer2Id}"]`) as HTMLElement
  
  let opponentElement: HTMLElement | null = null
  if (opponentPlayer1Element || opponentPlayer2Element) {
    const searchElement = opponentPlayer1Element || opponentPlayer2Element
    let current: HTMLElement | null = searchElement.parentElement
    
    for (let i = 0; i < 4 && current; i++) {
      const memberElement = current.querySelector('.member') as HTMLElement
      if (memberElement) {
        const memberText = memberElement.textContent?.trim()
        // 检查这个member元素是否包含选手名称（不是"胜者X"）
        if (memberText && !memberText.includes('胜者') && !memberText.includes('败者') && memberText !== `胜者${opponentPosition}`) {
          opponentElement = memberElement
          break
        }
      }
      current = current.parentElement
    }
  }
  
  if (!opponentElement) {
    console.error(`[handleWinnerGroupRound1] 找不到对手元素，对手位置: ${opponentPosition}`)
    ElMessage.error('找不到对手信息')
    return
  }
  
  const opponentName = opponentElement.textContent?.trim()
  if (!opponentName) {
    console.error('[handleWinnerGroupRound1] 对手元素没有文本内容')
    return
  }
  
  const opponent = currentTournament.players.find((p: any) => p.name === opponentName)
  if (!opponent) {
    console.error(`[handleWinnerGroupRound1] 找不到对手选手信息: ${opponentName}`)
    ElMessage.error('找不到对手选手信息')
    return
  }
  
  console.log(`[handleWinnerGroupRound1] 找到对手: ${opponent.name}，当前选手位置: ${currentPosition}，对手位置: ${opponentPosition}`)
  
  // 计算配对组的data-source（用于失败者进入败者组第二轮）
  const pairIndex = Math.floor((currentPosition - 1) / 2) // 配对组索引（0-7）
  const dataSourceBase = pairIndex * 2 + 1
  const loserDataSource = `winner-${dataSourceBase}-${dataSourceBase + 1}`
  
  // 胜者组第一轮不清空位置 - 保持选手姓名显示，但改变颜色表示已完成比赛
  // 更新当前选手元素
  if (result === 'win') {
    // 胜者颜色（绿色）
    currentPlayerElement.style.backgroundColor = '#f0f9eb'
    currentPlayerElement.style.borderColor = '#16a34a'
    currentPlayerElement.style.color = '#15803d'
  } else {
    // 败者颜色（红色）
    currentPlayerElement.style.backgroundColor = '#fef2f2'
    currentPlayerElement.style.borderColor = '#dc2626'
    currentPlayerElement.style.color = '#dc2626'
  }
  currentPlayerElement.style.fontWeight = 'bold'
  currentPlayerElement.style.padding = '4px 8px'
  currentPlayerElement.style.borderRadius = '4px'
  currentPlayerElement.style.borderWidth = '2px'
  currentPlayerElement.style.opacity = '1'
  
  // 更新对手元素
  if (result === 'win') {
    // 对手是败者（红色）
    opponentElement.style.backgroundColor = '#fef2f2'
    opponentElement.style.borderColor = '#dc2626'
    opponentElement.style.color = '#dc2626'
  } else {
    // 对手是胜者（绿色）
    opponentElement.style.backgroundColor = '#f0f9eb'
    opponentElement.style.borderColor = '#16a34a'
    opponentElement.style.color = '#15803d'
  }
  opponentElement.style.fontWeight = 'bold'
  opponentElement.style.padding = '4px 8px'
  opponentElement.style.borderRadius = '4px'
  opponentElement.style.borderWidth = '2px'
  opponentElement.style.opacity = '1'
  
  // 根据比赛逻辑计算正确的位置
  // 胜者组第一轮配对：胜者1和胜者2 → 胜者组第二轮胜者1，胜者3和胜者4 → 胜者组第二轮胜者2，等等
  // 胜利者进入胜者组第二轮的位置 = Math.ceil(配对中较小位置 / 2)
  const minPosition = Math.min(currentPosition, opponentPosition)
  const winnerPosition = Math.ceil(minPosition / 2) // 配对组在第二轮的位置（1-8）
  
  // 胜者组第一轮的失败者根据预赛小组编号进入败者组第二轮（使用新的映射规则）
  // 现在通过 moveToLoserGroupByGroup 函数根据预赛小组编号自动处理
  
  // 根据data-source确定败者组第二轮位置（胜者组第一轮失败者进入败者组第一轮后，再进入败者组第二轮）
  // 根据新的映射规则，将胜者组第一轮的data-source（如winner-1-2）转换为败者组第二轮的胜者框data-source（如winner-5）
  // 新规则：
  // winner-1-2 → winner-5 (胜者2)
  // winner-3-4 → winner-6 (胜者4)
  // winner-5-6 → winner-7 (胜者6)
  // winner-7-8 → winner-8 (胜者8)
  // winner-9-10 → winner-1 (胜者10)
  // winner-11-12 → winner-2 (胜者12)
  // winner-13-14 → winner-3 (胜者14)
  // winner-15-16 → winner-4 (胜者16)
  const getLoserRound2WinnerBoxFromWinnerRound1DataSource = (dataSource: string | null): string | null => {
    console.log(`[getLoserRound2WinnerBoxFromWinnerRound1DataSource] 输入data-source: ${dataSource}`)
    
    if (!dataSource) {
      console.warn(`[getLoserRound2WinnerBoxFromWinnerRound1DataSource] data-source为空`)
      return null
    }
    
    // 映射规则：胜者组第一轮的data-source → 败者组第二轮的胜者框data-source
    // 根据用户要求：
    // 胜者1和胜者2的失败者 → 败者组第二轮胜者2
    // 胜者3和胜者4的失败者 → 败者组第二轮胜者4
    // 胜者5和胜者6的失败者 → 败者组第二轮胜者6
    // 胜者7和胜者8的失败者 → 败者组第二轮胜者8
    // 胜者9和胜者10的失败者 → 败者组第二轮胜者10
    // 胜者11和胜者12的失败者 → 败者组第二轮胜者12
    // 胜者13和胜者14的失败者 → 败者组第二轮胜者14
    // 胜者15和胜者16的失败者 → 败者组第二轮胜者16
    const mapping: { [key: string]: string } = {
      'winner-1-2': 'winner-2',   // 胜者1和胜者2的失败者 → 败者组第二轮中胜者2选手框内
      'winner-3-4': 'winner-4',   // 胜者3和胜者4的失败者 → 败者组第二轮中胜者4选手框内
      'winner-5-6': 'winner-6',   // 胜者5和胜者6的失败者 → 败者组第二轮中胜者6选手框内
      'winner-7-8': 'winner-8',   // 胜者7和胜者8的失败者 → 败者组第二轮中胜者8选手框内
      'winner-9-10': 'winner-10', // 胜者9和胜者10的失败者 → 败者组第二轮中胜者10选手框内
      'winner-11-12': 'winner-12', // 胜者11和胜者12的失败者 → 败者组第二轮中胜者12选手框内
      'winner-13-14': 'winner-14', // 胜者13和胜者14的失败者 → 败者组第二轮中胜者14选手框内
      'winner-15-16': 'winner-16'  // 胜者15和胜者16的失败者 → 败者组第二轮中胜者16选手框内
    }
    
    const result = mapping[dataSource] || null
    console.log(`[getLoserRound2WinnerBoxFromWinnerRound1DataSource] 映射结果: ${dataSource} → ${result}`)
    
    if (!result) {
      console.warn(`[getLoserRound2WinnerBoxFromWinnerRound1DataSource] 未找到映射，可用的映射键:`, Object.keys(mapping))
    }
    
    return result
  }
  
  if (result === 'win') {
    // 胜利者进入胜者组第二轮 - 使用计算的位置
    moveToWinnerGroupRound2(player, winnerPosition)
    
    // 使用之前计算的配对组data-source（loserDataSource），这是失败者所在的配对组
    console.log(`失败者${opponent.name}所在的配对组data-source: ${loserDataSource}`)
    
    // 根据新的映射规则确定败者组第二轮的胜者框位置
    const loserRound2WinnerBox = getLoserRound2WinnerBoxFromWinnerRound1DataSource(loserDataSource)
    
    console.log(`根据data-source ${loserDataSource} 映射到败者组第二轮胜者框: ${loserRound2WinnerBox}`)
    
    if (loserRound2WinnerBox !== null) {
      // 直接移动到败者组第二轮的胜者框位置
      moveToLoserGroupRound2WinnerBox(opponent, loserRound2WinnerBox)
      ElMessage.success(`${player.name} 晋级胜者组第二轮第${winnerPosition}位，${opponent.name} 进入败者组第二轮（${loserRound2WinnerBox}）`)
    } else {
      // 回退到原来的逻辑
      console.warn(`无法映射data-source ${loserDataSource}，回退到旧逻辑`)
      const loserGroup = getPlayerGroup(opponent.id)
      console.log(`胜者组第一轮失败者${opponent.name} (ID:${opponent.id}) 属于${loserGroup}组，data-source: ${loserDataSource}`)
      if (loserGroup) {
        moveToLoserGroupByGroup(opponent, loserGroup, 2, loserDataSource)
        ElMessage.success(`${player.name} 晋级胜者组第二轮第${winnerPosition}位，${opponent.name} 进入败者组第二轮`)
      } else {
        console.warn(`无法确定失败者${opponent.name}的小组`)
      }
    }
  } else {
    // 使用之前计算的配对组data-source（loserDataSource），这是当前选手（失败者）所在的配对组
    console.log(`失败者${player.name}所在的配对组data-source: ${loserDataSource}`)
    
    // 根据新的映射规则确定败者组第二轮的胜者框位置
    const loserRound2WinnerBox = getLoserRound2WinnerBoxFromWinnerRound1DataSource(loserDataSource)
    
    console.log(`根据data-source ${loserDataSource} 映射到败者组第二轮胜者框: ${loserRound2WinnerBox}`)
    
    if (loserRound2WinnerBox !== null) {
      // 直接移动到败者组第二轮的胜者框位置
      moveToLoserGroupRound2WinnerBox(player, loserRound2WinnerBox)
    } else {
      // 回退到原来的逻辑
      console.warn(`无法映射data-source ${loserDataSource}，回退到旧逻辑`)
      const loserGroup = getPlayerGroup(player.id)
      console.log(`胜者组第一轮失败者${player.name} (ID:${player.id}) 属于${loserGroup}组，data-source: ${loserDataSource}`)
      if (loserGroup) {
        moveToLoserGroupByGroup(player, loserGroup, 2, loserDataSource)
      } else {
        console.warn(`无法确定失败者${player.name}的小组`)
      }
    }
    
    // 胜利者进入胜者组第二轮 - 使用计算的位置
    moveToWinnerGroupRound2(opponent, winnerPosition)
    ElMessage.success(`${opponent.name} 晋级胜者组第二轮第${winnerPosition}位，${player.name} 进入败者组第二轮`)
  }
}

// 处理败者组第一轮比赛结果
const handleLoserGroupRound1 = (playerId: number, result: 'win' | 'lose') => {
  const player = getPlayerByIdNew(playerId)
  if (!player) return
  
  // 找到败者组第一轮中的对手
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) return
  
  // 查找所有败者组第一轮中的选手
  // 败者组第一轮的选手框有 loser-match 类，data-source 格式是 "X-Y"（如 "1-2", "3-4"）
  // 注意：败者1和败者2在 loser-round-2-item-1 容器下（data-source="1-2" 和 "3-4"）
  //      败者3和败者4在 loser-round-2-item-2 容器下（data-source="5-6" 和 "7-8"）
  const loserRound1Elements = document.querySelectorAll('.loser-match[data-source*="-"]')
  console.log(`[handleLoserGroupRound1] 找到 ${loserRound1Elements.length} 个败者组第一轮元素`)
  
  // 列出所有找到的元素供调试
  loserRound1Elements.forEach((el, index) => {
    const dataSource = el.getAttribute('data-source')
    const textContent = el.textContent?.trim()
    const parent = el.closest('li[class*="loser-round-2-item-"]')
    console.log(`[handleLoserGroupRound1] 元素${index + 1}: data-source="${dataSource}", 文本="${textContent}", 父容器="${parent?.className || '未找到'}"`)
  })
  
  const loserRound1Players: Array<{
    name: string;
    player: Player;
    element: Element;
    dataSource: string | null;
  }> = []
  
  // 查找所有败者组第一轮中的选手
  // 使用多种方法确保即使textContent被修改也能找到选手
  loserRound1Elements.forEach(element => {
    const dataSource = element.getAttribute('data-source')
    if (!dataSource) return
    
    let playerName: string | null = null
    let foundPlayer: Player | null = null
    
    // 方法1：通过映射表查找（最可靠，因为映射在选手被分配时就建立了）
    const playerIdFromMap = loserRound1DataSourceToPlayerMap.get(dataSource)
    if (playerIdFromMap) {
      const player = currentTournament.players.find((p: any) => p.id === playerIdFromMap)
      if (player) {
        playerName = player.name
        foundPlayer = player
        console.log(`[handleLoserGroupRound1] 通过映射表找到选手: ${playerName}, data-source: ${dataSource}`)
      }
    }
    
    // 方法2：如果映射表中没有，通过textContent查找（如果textContent还是选手名称）
    if (!foundPlayer) {
      const textContent = element.textContent?.trim()
      if (textContent && !textContent.includes('败者') && !textContent.includes('胜者')) {
        const player = currentTournament.players.find((p: any) => p.name === textContent)
        if (player) {
          playerName = textContent
          foundPlayer = player
          // 如果映射表中没有，添加到映射表
          loserRound1DataSourceToPlayerMap.set(dataSource, player.id)
          console.log(`[handleLoserGroupRound1] 通过textContent找到选手并添加到映射表: ${playerName}, data-source: ${dataSource}`)
        }
      }
    }
    
    // 如果找到了选手，添加到列表
    if (foundPlayer && playerName) {
      loserRound1Players.push({
        name: playerName,
        player: foundPlayer,
        element: element,
        dataSource: dataSource
      })
      console.log(`[handleLoserGroupRound1] 添加选手: ${playerName}, data-source: ${dataSource}`)
    } else {
      // 即使找不到选手，也记录这个data-source位置（可能选手已经移动）
      console.log(`[handleLoserGroupRound1] data-source ${dataSource}位置暂无选手（可能已移动）`)
    }
  })
  
  console.log(`[handleLoserGroupRound1] 总共找到 ${loserRound1Players.length} 个败者组第一轮选手`)
  
  // 辅助函数：获取元素的父容器类名（提取 loser-round-2-item-X 部分）
  const getParentContainerClass = (element: Element): string | null => {
    let parent = element.closest('li[class*="loser-round-2-item-"]')
    if (!parent) {
      let current: Element | null = element.parentElement
      while (current && !parent) {
        if (current.tagName === 'LI' && current.className && current.className.includes('loser-round-2-item-')) {
          parent = current
          break
        }
        current = current.parentElement
      }
    }
    
    if (!parent) return null
    
    // 从类名中提取 loser-round-2-item-X 部分
    // 因为类名可能包含多个类，如 "loser-round-2-item-3 loser-round-3-item-2"
    const className = parent.className
    const match = className.match(/loser-round-2-item-\d+/)
    return match ? match[0] : null
  }
  
  // 辅助函数：检查选手是否已经完成败者组第一轮比赛
  const hasCompletedLoserRound1Match = (playerId: number): boolean => {
    // 方法1：检查 matchState 中选手是否已经在败者组第二轮或更高轮次（最可靠）
    const matchStateInfo = matchState.value.loserGroupMatches.get(playerId)
    if (matchStateInfo && typeof matchStateInfo.round === 'number' && matchStateInfo.round > 1) {
      console.log(`[hasCompletedLoserRound1Match] 选手ID ${playerId} 在matchState中已进入败者组第${matchStateInfo.round}轮`)
      return true
    }
    
    // 方法2：检查选手是否已经在败者组第二轮的 DOM 中（只检查 loser-round2-X，不检查 winner-X）
    // 因为 winner-X 可能是胜者组第一轮的失败者，不是败者组第一轮的胜利者
    const loserRound2Elements = document.querySelectorAll('[data-source^="loser-round2-"]')
    for (const element of loserRound2Elements) {
      const textContent = element.textContent?.trim()
      if (textContent) {
        const candidatePlayer = currentTournament.players.find((p: any) => p.name === textContent && p.id === playerId)
        if (candidatePlayer) {
          console.log(`[hasCompletedLoserRound1Match] 选手ID ${playerId} (${candidatePlayer.name}) 已在败者组第二轮DOM中`)
          return true
        }
      }
    }
    
    // 不检查背景色，因为背景色可能因为其他原因改变，不够可靠
    // 只依赖 matchState 和 DOM 位置判断
    
    return false
  }
  
  // 找到当前选手的对手
  // 配对规则：固定的 data-source 配对，不管比赛是否进行或结束，配对关系始终保持不变
  // 1-2 和 3-4 → 配对组1（败者1和败者2）
  // 5-6 和 7-8 → 配对组2（败者3和败者4）
  // 9-10 和 11-12 → 配对组3（败者5和败者6）
  // 等等
  // 注意：排除已经完成比赛的选手
  const currentPlayerInfo = loserRound1Players.find(p => p.name === player.name)
  let opponent: Player | null = null
  
  // 首先尝试从当前选手的 data-source 获取配对信息
  let currentDataSource: string | null = null
  if (currentPlayerInfo && currentPlayerInfo.dataSource) {
    currentDataSource = currentPlayerInfo.dataSource
  } else {
    // 如果当前选手不在列表中，通过映射表查找其 data-source
    for (const [dataSource, playerId] of loserRound1DataSourceToPlayerMap.entries()) {
      if (playerId === player.id) {
        currentDataSource = dataSource
        console.log(`[handleLoserGroupRound1] 通过映射表找到当前选手的data-source: ${currentDataSource}`)
        break
      }
    }
  }
  
  if (currentDataSource) {
    console.log(`[handleLoserGroupRound1] 当前选手${player.name}的data-source: ${currentDataSource}`)
    
    // 根据固定的 data-source 配对规则确定对手的 data-source
    const dataSourceMatch = currentDataSource.match(/^(\d+)-(\d+)$/)
    if (dataSourceMatch) {
      const firstNum = parseInt(dataSourceMatch[1])
      
      // 确定配对组中的另一个 data-source（固定配对规则，不可改变）
      // 配对规则：
      // - 败者1（data-source="1-2"）和败者2（data-source="3-4"）互为对手
      // - 败者3（data-source="5-6"）和败者4（data-source="7-8"）互为对手
      // - 败者5（data-source="9-10"）和败者6（data-source="11-12"）互为对手
      // - 败者7（data-source="13-14"）和败者8（data-source="15-16"）互为对手
      // - 败者9（data-source="17-18"）和败者10（data-source="19-20"）互为对手
      // - 败者11（data-source="21-22"）和败者12（data-source="23-24"）互为对手
      // - 败者13（data-source="25-26"）和败者14（data-source="27-28"）互为对手
      // - 败者15（data-source="29-30"）和败者16（data-source="31-32"）互为对手
      // 规则：如果 firstNum 是奇数（1,3,5,7...），对手是 firstNum+2；如果 firstNum 是偶数（2,4,6,8...），对手是 firstNum-2
      // 但更简单的方法是：配对组内相邻的两个 data-source 互为对手
      // 配对组1: 1-2 和 3-4
      // 配对组2: 5-6 和 7-8
      // 配对组3: 9-10 和 11-12
      // 等等
      let opponentDataSource: string | null = null
      
      if (firstNum % 4 === 1 || firstNum % 4 === 2) {
        // 1-2, 5-6, 9-10, 13-14, 17-18, 21-22, 25-26, 29-30（配对组中的第一个）
        // 对手是配对组中的第二个：3-4, 7-8, 11-12, 15-16, 19-20, 23-24, 27-28, 31-32
        const opponentFirstNum = firstNum + 2
        const opponentSecondNum = opponentFirstNum + 1
        opponentDataSource = `${opponentFirstNum}-${opponentSecondNum}`
      } else {
        // 3-4, 7-8, 11-12, 15-16, 19-20, 23-24, 27-28, 31-32（配对组中的第二个）
        // 对手是配对组中的第一个：1-2, 5-6, 9-10, 13-14, 17-18, 21-22, 25-26, 29-30
        const opponentFirstNum = firstNum - 2
        const opponentSecondNum = opponentFirstNum + 1
        opponentDataSource = `${opponentFirstNum}-${opponentSecondNum}`
      }
      
      console.log(`[handleLoserGroupRound1] 固定配对规则（不可改变）: 当前data-source: ${currentDataSource}, 对手data-source: ${opponentDataSource}`)
      
      // 根据对手的 data-source 查找对手（优先使用映射表，因为映射表不会因为选手移动而改变）
      // 注意：配对规则固定不变，不管是否有比赛进行或结束
      // 方法1：通过映射表查找（最可靠，因为映射在选手被分配时就建立了，不会改变）
      // 配对规则固定不变，不管对手是否已完成比赛，都要匹配固定的对手
      const opponentPlayerId = loserRound1DataSourceToPlayerMap.get(opponentDataSource)
      if (opponentPlayerId) {
        const candidatePlayer = currentTournament.players.find((p: any) => p.id === opponentPlayerId)
        if (candidatePlayer && candidatePlayer.id !== player.id) {
          // 尝试找到对应的 DOM 元素
          const opponentElement = document.querySelector(`.loser-match[data-source="${opponentDataSource}"]`)
          opponent = candidatePlayer
          if (opponent) {
            console.log(`[handleLoserGroupRound1] ✅ 通过映射表找到对手: ${opponent.name} (data-source: ${opponentDataSource})`)
            
            // 如果对手不在列表中，添加到列表
            if (!loserRound1Players.find(p => p.name === opponent!.name)) {
              loserRound1Players.push({
                name: opponent.name,
                player: opponent,
                element: opponentElement || currentPlayerInfo?.element || document.createElement('div'),
                dataSource: opponentDataSource
              })
            }
          }
        }
      }
      
      // 方法2：如果映射表中没有，从已找到的选手列表中查找
      if (!opponent) {
        const opponentInfo = loserRound1Players.find(
          p => p.dataSource === opponentDataSource && p.name !== player.name
        )
        if (opponentInfo) {
          opponent = opponentInfo.player
          console.log(`[handleLoserGroupRound1] ✅ 从列表中找到对手: ${opponent.name} (data-source: ${opponentDataSource})`)
        }
      }
      
      // 方法3：如果列表中没有，通过 DOM 元素的 textContent 查找（如果元素还在）
      if (!opponent) {
        const opponentElement = document.querySelector(`.loser-match[data-source="${opponentDataSource}"]`)
        if (opponentElement) {
          const opponentTextContent = opponentElement.textContent?.trim()
          if (opponentTextContent && !opponentTextContent.includes('败者') && !opponentTextContent.includes('胜者')) {
            const candidatePlayer = currentTournament.players.find((p: any) => p.name === opponentTextContent)
            if (candidatePlayer && candidatePlayer.id !== player.id) {
              opponent = candidatePlayer
              // 添加到映射表（如果还没有）
              if (!loserRound1DataSourceToPlayerMap.has(opponentDataSource)) {
                loserRound1DataSourceToPlayerMap.set(opponentDataSource, candidatePlayer.id)
              }
              console.log(`[handleLoserGroupRound1] ✅ 通过textContent找到对手: ${opponent.name} (data-source: ${opponentDataSource})`)
            }
          }
        }
      }
      
      if (!opponent) {
        console.warn(`[handleLoserGroupRound1] 未找到data-source为${opponentDataSource}的对手（可能已进入第二轮或被淘汰）`)
        console.warn(`[handleLoserGroupRound1] 所有败者组第一轮选手:`, loserRound1Players.map(p => ({
          name: p.name,
          dataSource: p.dataSource
        })))
        console.warn(`[handleLoserGroupRound1] 映射表中的所有data-source:`, Array.from(loserRound1DataSourceToPlayerMap.entries()).map(([ds, id]) => {
          const p = currentTournament.players.find((p: any) => p.id === id)
          return { dataSource: ds, player: p?.name }
        }))
      }
    } else {
      console.warn(`[handleLoserGroupRound1] 无法解析data-source: ${currentDataSource}`)
    }
  } else {
    console.warn(`[handleLoserGroupRound1] 当前选手${player.name}未找到data-source`)
  }
  
  if (!opponent) {
    console.error(`[handleLoserGroupRound1] 找不到对手，当前选手: ${player.name}, data-source: ${currentPlayerInfo?.dataSource}`)
    // 列出所有败者组第一轮选手供调试
    console.log(`[handleLoserGroupRound1] 所有败者组第一轮选手:`, loserRound1Players.map(p => ({
      name: p.name,
      dataSource: p.dataSource
    })))
    return
  }
  
  // 败者组第一轮不清空位置 - 保持选手姓名显示，但改变颜色表示已完成比赛
  loserRound1Players.forEach(playerInfo => {
    if (playerInfo.name === player.name || playerInfo.name === opponent.name) {
      const htmlElement = playerInfo.element as HTMLElement
      
      // 改变颜色表示已完成比赛 - 使用和初赛一样的样式
      if (playerInfo.name === player.name) {
        // 当前选手的颜色（根据result决定胜者或败者颜色）
        if (result === 'win') {
          // 胜者颜色（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        } else {
          // 败者颜色（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        }
      } else {
        // 对手的颜色（与当前选手相反）
        if (result === 'win') {
          // 对手是败者（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        } else {
          // 对手是胜者（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        }
      }
      htmlElement.style.fontWeight = 'bold'
      htmlElement.style.padding = '4px 8px'
      htmlElement.style.borderRadius = '4px'
      htmlElement.style.borderWidth = '2px'
      htmlElement.style.opacity = '1'
    }
  })
  
  // 根据固定的 data-source 配对规则确定败者组第二轮位置
  // 败者组第一轮中败者1和败者2的胜利者 → loser-round2-1（败者1选手框）
  // 败者组第一轮中败者3和败者4的胜利者 → loser-round2-2（败者3选手框）
  // 败者组第一轮中败者5和败者6的胜利者 → loser-round2-3（败者5选手框）
  // 败者组第一轮中败者7和败者8的胜利者 → loser-round2-4（败者7选手框）
  // 败者组第一轮中败者9和败者10的胜利者 → loser-round2-5（败者9选手框）
  // 败者组第一轮中败者11和败者12的胜利者 → loser-round2-6（败者11选手框）
  // 败者组第一轮中败者13和败者14的胜利者 → loser-round2-7（败者13选手框）
  // 败者组第一轮中败者15和败者16的胜利者 → loser-round2-8（败者15选手框）
  // 规则：根据配对组的 data-source 确定位置
  // 配对组编号 = Math.ceil(firstNum / 4)，位置 = 配对组编号
  const getLoserRound2PositionByDataSource = (dataSource: string | null): number | null => {
    if (!dataSource) {
      console.warn(`[getLoserRound2PositionByDataSource] data-source为空`)
      return null
    }
    
    const dataSourceMatch = dataSource.match(/^(\d+)-(\d+)$/)
    if (!dataSourceMatch) {
      console.warn(`[getLoserRound2PositionByDataSource] 无法解析data-source: ${dataSource}`)
      return null
    }
    
    const firstNum = parseInt(dataSourceMatch[1])
    // 配对组编号 = Math.ceil(firstNum / 4)
    // 配对组1 (1-2, 3-4) → loser-round2-1
    // 配对组2 (5-6, 7-8) → loser-round2-2
    // 配对组3 (9-10, 11-12) → loser-round2-3
    // 等等
    const pairGroup = Math.ceil(firstNum / 4)
    console.log(`[getLoserRound2PositionByDataSource] ✅ data-source: ${dataSource}, 配对组: ${pairGroup}, 映射到 loser-round2-${pairGroup}`)
    return pairGroup
  }
  
  // 获取当前选手和对手的data-source（用于调试）
  const opponentPlayerInfo = loserRound1Players.find(p => p.name === opponent.name)
  const currentPlayerDataSource = currentPlayerInfo?.dataSource || null
  const opponentPlayerDataSource = opponentPlayerInfo?.dataSource || null
  
  console.log(`[handleLoserGroupRound1] 当前选手data-source: ${currentPlayerDataSource}`)
  console.log(`[handleLoserGroupRound1] 对手data-source: ${opponentPlayerDataSource}`)
  console.log(`[handleLoserGroupRound1] 比赛结果: ${result === 'win' ? '当前选手胜利' : '对手胜利'}`)
  
  // 确定胜利者和失败者
  const winner = result === 'win' ? player : opponent
  const loser = result === 'win' ? opponent : player
  const winnerInfo = result === 'win' ? currentPlayerInfo : opponentPlayerInfo
  const winnerDataSource = result === 'win' ? currentPlayerDataSource : opponentPlayerDataSource
  
  // 如果胜利者不在列表中，通过映射表查找其 data-source
  if (!winnerDataSource) {
    for (const [dataSource, playerId] of loserRound1DataSourceToPlayerMap.entries()) {
      if (playerId === winner.id) {
        const calculatedPosition = getLoserRound2PositionByDataSource(dataSource)
        if (calculatedPosition) {
          console.log(`[handleLoserGroupRound1] ✅ 通过映射表找到胜利者的data-source: ${dataSource}, 映射到位置${calculatedPosition}`)
          // 胜利者进入败者组第二轮
          moveToLoserGroupRound2(winner, calculatedPosition)
          // 更新 matchState，标记胜利者已进入败者组第二轮
          matchState.value.loserGroupMatches.set(winner.id, { group: 'loser', round: 2, position: calculatedPosition })
          console.log(`[handleLoserGroupRound1] ✅ 已更新matchState: ${winner.name} → 败者组第二轮第${calculatedPosition}位`)
          // 失败者被淘汰
          ElMessage.success(`${winner.name} 晋级败者组第二轮第${calculatedPosition}位，${loser.name} 被淘汰`)
          return
        }
      }
    }
  }
  
  // 根据胜利者的 data-source 确定败者组第二轮位置
  const loserRound2Position = getLoserRound2PositionByDataSource(winnerDataSource)
  
  console.log(`[handleLoserGroupRound1] 映射到的败者组第二轮位置: ${loserRound2Position}`)
  
  if (!loserRound2Position) {
    console.error(`[handleLoserGroupRound1] ❌ 无法根据data-source确定败者组第二轮位置`)
    console.error(`[handleLoserGroupRound1] 当前选手: ${player.name}, 对手: ${opponent.name}`)
    console.error(`[handleLoserGroupRound1] 当前选手data-source: ${currentPlayerDataSource}, 对手data-source: ${opponentPlayerDataSource}`)
    console.error(`[handleLoserGroupRound1] 胜利者: ${winner.name}, 胜利者data-source: ${winnerDataSource}`)
    return
  }
  
  console.log(`[handleLoserGroupRound1] ✅ 胜利者: ${winner.name}, 进入败者组第二轮位置${loserRound2Position}`)
  
  // 胜利者进入败者组第二轮 - 使用根据配对组data-source确定的位置
  moveToLoserGroupRound2(winner, loserRound2Position)
  
  // 更新 matchState，标记胜利者已进入败者组第二轮
  matchState.value.loserGroupMatches.set(winner.id, { group: 'loser', round: 2, position: loserRound2Position })
  console.log(`[handleLoserGroupRound1] ✅ 已更新matchState: ${winner.name} → 败者组第二轮第${loserRound2Position}位`)
  
  // 失败者被淘汰
  ElMessage.success(`${winner.name} 晋级败者组第二轮第${loserRound2Position}位，${loser.name} 被淘汰`)
}

// 处理败者组第二轮比赛结果
const handleLoserGroupRound2 = (playerId: number, result: 'win' | 'lose') => {
  const player = getPlayerByIdNew(playerId)
  if (!player) return
  
  // 找到败者组第二轮中的对手
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) return
  
  // 查找所有败者组第二轮中的选手
  // 败者组第二轮的选手框有 data-source="loser-round2-X" 或 data-source="winner-X"（X为1-8）
  // 重要：必须限定在 .loser-round-2-item 容器内，避免匹配到胜者组中的元素
  const loserRound2Players: Array<{
    name: string;
    player: Player;
    element: Element;
    dataSource: string | null;
    position: number; // 败者组第二轮位置（1-8）
  }> = []
  
  // 遍历所有败者组第二轮位置（1-8）
  for (let position = 1; position <= 8; position++) {
    // 查找败者框：限定在 .loser-round-2-item-${position} 容器内
    const loserBoxSelector = `.loser-round-2-item-${position} [data-source="loser-round2-${position}"]`
    const loserElement = document.querySelector(loserBoxSelector) as HTMLElement
    
    if (loserElement) {
      const playerName = loserElement.textContent?.trim()
      const dataSource = loserElement.getAttribute('data-source')
      
      // 检查是否是有效的选手名称（不是"败者X"或"胜者X"这样的占位文本）
      if (playerName && !playerName.includes('败者') && !playerName.includes('胜者') && dataSource) {
        const foundPlayer = currentTournament.players.find((p: any) => p.name === playerName)
        if (foundPlayer) {
          loserRound2Players.push({
            name: playerName,
            player: foundPlayer,
            element: loserElement,
            dataSource: dataSource,
            position: position
          })
          console.log(`[handleLoserGroupRound2] 添加选手: ${playerName}, data-source: ${dataSource}, 位置: ${position}`)
        }
      }
    }
    
    // 查找胜者框：限定在 .loser-round-2-item-${position} 容器内
    const winnerBoxSelector = `.loser-round-2-item-${position} [data-source="winner-${position}"]`
    const winnerElement = document.querySelector(winnerBoxSelector) as HTMLElement
    
    if (winnerElement) {
      const playerName = winnerElement.textContent?.trim()
      const dataSource = winnerElement.getAttribute('data-source')
      
      // 检查是否是有效的选手名称（不是"败者X"或"胜者X"这样的占位文本）
      if (playerName && !playerName.includes('败者') && !playerName.includes('胜者') && dataSource) {
        const foundPlayer = currentTournament.players.find((p: any) => p.name === playerName)
        if (foundPlayer) {
          loserRound2Players.push({
            name: playerName,
            player: foundPlayer,
            element: winnerElement,
            dataSource: dataSource,
            position: position
          })
          console.log(`[handleLoserGroupRound2] 添加选手: ${playerName}, data-source: ${dataSource}, 位置: ${position}`)
        }
      }
    }
  }
  
  console.log(`[handleLoserGroupRound2] 总共找到 ${loserRound2Players.length} 个败者组第二轮选手`)
  
  // 找到当前选手的对手
  // 败者组第二轮的配对规则：每个位置内的两个选手框（败者框和胜者框）互为对手
  // 位置1：loser-round2-1 和 winner-1 互为对手
  // 位置2：loser-round2-2 和 winner-2 互为对手
  // 位置3：loser-round2-3 和 winner-3 互为对手
  // 等等
  const currentPlayerInfo = loserRound2Players.find(p => p.name === player.name)
  
  console.log(`[handleLoserGroupRound2] 查找当前选手信息: ${player.name}`)
  console.log(`[handleLoserGroupRound2] 所有败者组第二轮选手:`, loserRound2Players.map(p => ({
    name: p.name,
    position: p.position,
    dataSource: p.dataSource
  })))
  console.log(`[handleLoserGroupRound2] 当前选手信息:`, currentPlayerInfo ? {
    name: currentPlayerInfo.name,
    position: currentPlayerInfo.position,
    dataSource: currentPlayerInfo.dataSource
  } : '未找到')
  
  let opponent: Player | null = null
  
  if (currentPlayerInfo) {
    console.log(`[handleLoserGroupRound2] 当前选手${player.name}的位置: ${currentPlayerInfo.position}, data-source: ${currentPlayerInfo.dataSource}`)
    
    // 确定对手：根据用户要求的配对规则
    // 败者1和胜者10互为对手，败者3和胜者12互为对手，败者5和胜者14互为对手，败者7和胜者16互为对手
    // 败者9和胜者2互为对手，败者11和胜者4互为对手，败者13和胜者6互为对手，败者15和胜者8互为对手
    let opponentDataSource: string | null = null
    if (currentPlayerInfo.dataSource && currentPlayerInfo.dataSource.startsWith('loser-round2-')) {
      // 当前选手在败者框，根据配对规则找到对应的胜者框
      const match = currentPlayerInfo.dataSource.match(/loser-round2-(\d+)/)
      if (match) {
        const loserPosition = parseInt(match[1])
        // 配对规则映射：败者1→胜者10, 败者3→胜者12, 败者5→胜者14, 败者7→胜者16
        // 败者9→胜者2, 败者11→胜者4, 败者13→胜者6, 败者15→胜者8
        const winnerPositionMap: { [key: number]: number } = {
          1: 10, 3: 12, 5: 14, 7: 16,
          9: 2, 11: 4, 13: 6, 15: 8
        }
        const winnerPosition = winnerPositionMap[loserPosition]
        if (winnerPosition) {
          opponentDataSource = `winner-${winnerPosition}`
        }
      }
    } else if (currentPlayerInfo.dataSource && currentPlayerInfo.dataSource.startsWith('winner-')) {
      // 当前选手在胜者框，根据配对规则找到对应的败者框
      const match = currentPlayerInfo.dataSource.match(/winner-(\d+)/)
      if (match) {
        const winnerPosition = parseInt(match[1])
        // 反向映射：胜者10→败者1, 胜者12→败者3, 胜者14→败者5, 胜者16→败者7
        // 胜者2→败者9, 胜者4→败者11, 胜者6→败者13, 胜者8→败者15
        const loserPositionMap: { [key: number]: number } = {
          10: 1, 12: 3, 14: 5, 16: 7,
          2: 9, 4: 11, 6: 13, 8: 15
        }
        const loserPosition = loserPositionMap[winnerPosition]
        if (loserPosition) {
          opponentDataSource = `loser-round2-${loserPosition}`
        }
      }
    }
    
    console.log(`[handleLoserGroupRound2] 对手应该在data-source: ${opponentDataSource}`)
    
    // 找到该位置的另一个选手作为对手
    const opponentInfo = loserRound2Players.find(
      p => p.dataSource === opponentDataSource && p.name !== player.name
    )
    
    if (opponentInfo) {
      opponent = opponentInfo.player
      console.log(`[handleLoserGroupRound2] ✅ 找到对手: ${opponent.name} (位置: ${opponentInfo.position}, data-source: ${opponentInfo.dataSource})`)
    } else {
      console.warn(`[handleLoserGroupRound2] 未找到data-source为${opponentDataSource}的对手`)
      console.warn(`[handleLoserGroupRound2] 所有败者组第二轮选手:`, loserRound2Players.map(p => ({
        name: p.name,
        position: p.position,
        dataSource: p.dataSource
      })))
    }
  } else {
    console.warn(`[handleLoserGroupRound2] 当前选手${player.name}未找到`)
  }
  
  if (!opponent) {
    console.error(`[handleLoserGroupRound2] 找不到对手，当前选手: ${player.name}`)
    console.log(`[handleLoserGroupRound2] 所有败者组第二轮选手:`, loserRound2Players.map(p => ({
      name: p.name,
      position: p.position,
      dataSource: p.dataSource
    })))
    return
  }
  
  // 败者组第二轮不清空位置 - 保持选手姓名显示，但改变颜色表示已完成比赛
  loserRound2Players.forEach(playerInfo => {
    if (playerInfo.name === player.name || playerInfo.name === opponent.name) {
      const htmlElement = playerInfo.element as HTMLElement
      
      // 改变颜色表示已完成比赛
      if (playerInfo.name === player.name) {
        // 当前选手的颜色（根据result决定胜者或败者颜色）
        if (result === 'win') {
          // 胜者颜色（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        } else {
          // 败者颜色（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        }
      } else {
        // 对手的颜色（与当前选手相反）
        if (result === 'win') {
          // 对手是败者（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        } else {
          // 对手是胜者（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        }
      }
      htmlElement.style.fontWeight = 'bold'
      htmlElement.style.padding = '4px 8px'
      htmlElement.style.borderRadius = '4px'
      htmlElement.style.borderWidth = '2px'
      htmlElement.style.opacity = '1'
    }
  })
  
  // 确定胜利者和失败者
  const winner = result === 'win' ? player : opponent
  const loser = result === 'win' ? opponent : player
  
  // 获取胜利者的信息（无论胜利者是当前选手还是对手）
  // 确保无论哪个选手胜利，都能正确获取到位置信息
  let winnerInfo = null
  if (result === 'win') {
    // 当前选手胜利，使用当前选手的信息
    winnerInfo = currentPlayerInfo
    console.log(`[handleLoserGroupRound2] 当前选手胜利: ${player.name}, 使用currentPlayerInfo`)
  } else {
    // 对手胜利，查找对手的信息
    winnerInfo = loserRound2Players.find(p => p.name === opponent.name)
    console.log(`[handleLoserGroupRound2] 对手胜利: ${opponent.name}, 查找对手信息`)
  }
  
  if (!winnerInfo) {
    console.error(`[handleLoserGroupRound2] ❌ 无法找到胜利者信息`)
    console.error(`[handleLoserGroupRound2] 当前选手: ${player.name}, 对手: ${opponent.name}, 结果: ${result}`)
    console.error(`[handleLoserGroupRound2] currentPlayerInfo:`, currentPlayerInfo)
    console.error(`[handleLoserGroupRound2] 所有败者组第二轮选手:`, loserRound2Players.map(p => ({
      name: p.name,
      position: p.position,
      dataSource: p.dataSource
    })))
    return
  }
  
  console.log(`[handleLoserGroupRound2] ✅ 胜利者信息: ${winner.name}, 位置: ${winnerInfo.position}, data-source: ${winnerInfo.dataSource}, 位置奇偶性: ${winnerInfo.position % 2 === 1 ? '奇数' : '偶数'}`)
  
  // 根据败者组第二轮的位置计算败者组第三轮位置
  // 规则（根据文档 LOSER_ROUND2_POSITION_INFO.md 第七节）：
  // - 位置1（奇数）→ loser-round3-1（败者框）
  // - 位置2（偶数）→ winner-round3-1（胜者框）
  // - 位置3（奇数）→ loser-round3-2（败者框）
  // - 位置4（偶数）→ winner-round3-2（胜者框）
  // - 位置5（奇数）→ loser-round3-3（败者框）
  // - 位置6（偶数）→ winner-round3-3（胜者框）
  // - 位置7（奇数）→ loser-round3-4（败者框）
  // - 位置8（偶数）→ winner-round3-4（胜者框）
  // 规则：奇数位置进入败者框，偶数位置进入胜者框
  const isOddPosition = winnerInfo.position % 2 === 1
  console.log(`[handleLoserGroupRound2] 位置判断: ${winnerInfo.position} 是 ${isOddPosition ? '奇数' : '偶数'}`)
  
  let round3Target: { dataSource: string, position: number, isLoserBox: boolean }
  if (isOddPosition) {
    // 奇数位置（1,3,5,7）→ 败者框 loser-round3-X（X = (position + 1) / 2）
    const round3Position = (winnerInfo.position + 1) / 2
    round3Target = {
      dataSource: `loser-round3-${round3Position}`,
      position: round3Position,
      isLoserBox: true
    }
    console.log(`[handleLoserGroupRound2] 奇数位置 → 败者框: loser-round3-${round3Position}`)
  } else {
    // 偶数位置（2,4,6,8）→ 胜者框 winner-round3-X（X = position / 2）
    const round3Position = winnerInfo.position / 2
    round3Target = {
      dataSource: `winner-round3-${round3Position}`,
      position: round3Position,
      isLoserBox: false
    }
    console.log(`[handleLoserGroupRound2] 偶数位置 → 胜者框: winner-round3-${round3Position}`)
  }
  
  console.log(`[handleLoserGroupRound2] ✅ 胜利者: ${winner.name}, 败者组第二轮位置: ${winnerInfo.position}, 进入败者组第三轮: ${round3Target.dataSource}`)
  
  // 胜利者进入败者组第三轮
  if (round3Target.isLoserBox) {
    console.log(`[handleLoserGroupRound2] 调用 moveToLoserGroupRound3(${winner.name}, ${round3Target.position})`)
    moveToLoserGroupRound3(winner, round3Target.position)
    // 失败者被淘汰
    ElMessage.success(`${winner.name} 晋级败者组第三轮败者框第${round3Target.position}位，${loser.name} 被淘汰`)
  } else {
    // 进入胜者框（winner-round3-X）
    console.log(`[handleLoserGroupRound2] 调用 moveToWinnerRound3InLoserGroup(${winner.name}, ${round3Target.position})`)
    moveToWinnerRound3InLoserGroup(winner, round3Target.position)
    // 失败者被淘汰
    ElMessage.success(`${winner.name} 晋级败者组第三轮胜者框第${round3Target.position}位，${loser.name} 被淘汰`)
  }
}

// 处理胜者组第二轮比赛结果
const handleWinnerGroupRound2 = (playerId: number, result: 'win' | 'lose') => {
  const player = getPlayerByIdNew(playerId)
  if (!player) return
  
  // 找到胜者组第二轮中的对手
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) return
  
  // 查找所有胜者组第二轮中的选手
  const winnerRound2Elements = document.querySelectorAll('[data-source^="winner-round2-"]')
  const winnerRound2Players: Array<{
    name: string;
    player: Player;
    element: Element;
    dataSource: string | null;
  }> = []
  
  winnerRound2Elements.forEach(element => {
    const playerName = element.textContent?.trim()
    if (playerName && !playerName.includes('胜者') && !playerName.includes('败者')) {
      const foundPlayer = currentTournament.players.find((p: any) => p.name === playerName)
      if (foundPlayer) {
        winnerRound2Players.push({
          name: playerName,
          player: foundPlayer,
          element: element,
          dataSource: element.getAttribute('data-source')
        })
      }
    }
  })
  
  // 找到当前选手的对手
  // 根据用户要求的配对规则：
  // 胜者1和胜者3互为对手（position 1和3）
  // 胜者5和胜者7互为对手（position 5和7）
  // 胜者9和胜者11互为对手（position 9和11）
  // 胜者13和胜者15互为对手（position 13和15）
  const currentPlayerInfo = winnerRound2Players.find(p => p.name === player.name)
  let opponent: Player | null = null
  
  if (currentPlayerInfo) {
    const currentDataSource = currentPlayerInfo.dataSource
    const getRound2Position = (dataSource: string | null): number | null => {
      if (!dataSource) return null
      const match = dataSource.match(/winner-round2-(\d+)/)
      return match ? parseInt(match[1]) : null
    }
    
    const currentPosition = getRound2Position(currentDataSource)
    if (currentPosition) {
      // 根据配对规则确定对手位置
      let opponentPosition: number | null = null
      if (currentPosition === 1) {
        opponentPosition = 3  // 胜者1的对手是胜者3
      } else if (currentPosition === 3) {
        opponentPosition = 1  // 胜者3的对手是胜者1
      } else if (currentPosition === 5) {
        opponentPosition = 7  // 胜者5的对手是胜者7
      } else if (currentPosition === 7) {
        opponentPosition = 5  // 胜者7的对手是胜者5
      } else if (currentPosition === 9) {
        opponentPosition = 11  // 胜者9的对手是胜者11
      } else if (currentPosition === 11) {
        opponentPosition = 9  // 胜者11的对手是胜者9
      } else if (currentPosition === 13) {
        opponentPosition = 15  // 胜者13的对手是胜者15
      } else if (currentPosition === 15) {
        opponentPosition = 13  // 胜者15的对手是胜者13
      }
      
      if (opponentPosition) {
        const opponentDataSource = `winner-round2-${opponentPosition}`
        const opponentInfo = winnerRound2Players.find(p => p.dataSource === opponentDataSource)
        if (opponentInfo) {
          opponent = opponentInfo.player
        }
      }
    }
  }
  
  if (!opponent) {
    console.error('找不到对手')
    return
  }
  
  // 胜者组第二轮不清空位置 - 保持选手姓名显示，但改变颜色表示已完成比赛
  winnerRound2Players.forEach(playerInfo => {
    if (playerInfo.name === player.name || playerInfo.name === opponent.name) {
      const htmlElement = playerInfo.element as HTMLElement
      
      // 改变颜色表示已完成比赛 - 使用和初赛一样的样式
      if (playerInfo.name === player.name) {
        // 当前选手的颜色（根据result决定胜者或败者颜色）
        if (result === 'win') {
          // 胜者颜色（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        } else {
          // 败者颜色（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        }
      } else {
        // 对手的颜色（与当前选手相反）
        if (result === 'win') {
          // 对手是败者（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        } else {
          // 对手是胜者（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        }
      }
      htmlElement.style.fontWeight = 'bold'
      htmlElement.style.padding = '4px 8px'
      htmlElement.style.borderRadius = '4px'
      htmlElement.style.borderWidth = '2px'
      htmlElement.style.opacity = '1'
    }
  })
  
  // 获取当前选手和对手在胜者组第二轮中的data-source和位置
  const opponentPlayerInfo = winnerRound2Players.find(p => p.name === opponent.name)
  const opponentPlayerDataSource = opponentPlayerInfo?.dataSource || null
  
  // 根据data-source确定在胜者组第二轮的位置（1-8）
  const getRound2Position = (dataSource: string | null): number | null => {
    if (!dataSource) return null
    const match = dataSource.match(/winner-round2-(\d+)/)
    return match ? parseInt(match[1]) : null
  }
  
  const currentPosition = getRound2Position(currentPlayerInfo?.dataSource || null)
  const opponentPosition = getRound2Position(opponentPlayerDataSource)
  
  // 根据新规则确定胜者组第三轮位置和败者组位置
  // 胜者1和胜者3 → 胜者组第三轮胜者1，失败者 → 败者组第四轮胜者23
  // 胜者5和胜者7 → 胜者组第三轮胜者5，失败者 → 败者组第四轮胜者22
  // 胜者9和胜者11 → 胜者组第三轮胜者9，失败者 → 败者组第四轮胜者25
  // 胜者13和胜者15 → 胜者组第三轮胜者13，失败者 → 败者组第四轮胜者24
  const getRound3PositionAndLoserTarget = (position1: number | null, position2: number | null): { round3Position: number, loserTarget: string, loserRound2Target: string } | null => {
    if (!position1 || !position2) return null
    
    // 确定配对关系（修正：按照用户要求的配对规则）
    if ((position1 === 1 && position2 === 3) || (position1 === 3 && position2 === 1)) {
      // 胜者1和胜者3（winner-round2-1和winner-round2-3）
      return { round3Position: 1, loserTarget: 'winner-round4-right-2', loserRound2Target: 'winner-23' } // 败者组第四轮胜者23，败者组第二轮胜者23
    } else if ((position1 === 5 && position2 === 7) || (position1 === 7 && position2 === 5)) {
      // 胜者5和胜者7（winner-round2-5和winner-round2-7）
      return { round3Position: 2, loserTarget: 'winner-round4-right-1', loserRound2Target: 'winner-22' } // 败者组第四轮胜者22，败者组第二轮胜者22
    } else if ((position1 === 9 && position2 === 11) || (position1 === 11 && position2 === 9)) {
      // 胜者9和胜者11（winner-round2-9和winner-round2-11）
      return { round3Position: 3, loserTarget: 'winner-round3-right-4', loserRound2Target: 'winner-25' } // 败者组第四轮胜者25，败者组第二轮胜者25
    } else if ((position1 === 13 && position2 === 15) || (position1 === 15 && position2 === 13)) {
      // 胜者13和胜者15（winner-round2-13和winner-round2-15）
      return { round3Position: 4, loserTarget: 'winner-round3-right-2', loserRound2Target: 'winner-24' } // 败者组第四轮胜者24，败者组第二轮胜者24
    }
    return null
  }
  
  const matchInfo = getRound3PositionAndLoserTarget(currentPosition, opponentPosition)
  
  if (!matchInfo) {
    console.error('无法确定配对关系')
    return
  }
  
  const { round3Position, loserTarget, loserRound2Target } = matchInfo
  
  // 移动失败者到败者组第四轮的指定位置（当胜利者选择胜利时）
  const moveLoserToRound4Target = (loser: Player, targetDataSource: string) => {
    console.log(`移动失败者${loser.name}到败者组第四轮位置: ${targetDataSource}`)
    const targetSelector = `[data-source="${targetDataSource}"]`
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    
    if (targetElement) {
      targetElement.textContent = loser.name
      targetElement.style.backgroundColor = '#fff7ed'
      targetElement.style.borderColor = '#ea580c'
      targetElement.style.color = '#ea580c'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`✅ 选手${loser.name}已移动到${targetDataSource}`)
      return true
    } else {
      console.error(`❌ 未找到目标位置: ${targetSelector}`)
      return false
    }
  }
  
  // 移动失败者到败者组第二轮的指定位置（当失败者选择失败时）
  const moveLoserToRound2Target = (loser: Player, targetDataSource: string) => {
    console.log(`移动失败者${loser.name}到败者组第二轮位置: ${targetDataSource}`)
    const targetSelector = `[data-source="${targetDataSource}"]`
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    
    if (targetElement) {
      targetElement.textContent = loser.name
      targetElement.style.backgroundColor = '#fff7ed'
      targetElement.style.borderColor = '#ea580c'
      targetElement.style.color = '#ea580c'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`✅ 选手${loser.name}已移动到${targetDataSource}`)
      return true
    } else {
      console.error(`❌ 未找到目标位置: ${targetSelector}`)
      return false
    }
  }
  
  if (result === 'win') {
    // 胜利者进入胜者组第三轮
    moveToWinnerGroupRound3(player, round3Position)
    
    // 失败者进入败者组第四轮的指定位置
    if (moveLoserToRound4Target(opponent, loserTarget)) {
      ElMessage.success(`${player.name} 晋级胜者组第三轮第${round3Position}位，${opponent.name} 进入败者组第四轮`)
    }
  } else {
    // 失败者进入败者组第四轮的指定位置（当失败者选择失败时，也应该进入败者组第四轮）
    moveLoserToRound4Target(player, loserTarget)
    
    // 胜利者进入胜者组第三轮
    moveToWinnerGroupRound3(opponent, round3Position)
    ElMessage.success(`${opponent.name} 晋级胜者组第三轮第${round3Position}位，${player.name} 进入败者组第四轮`)
  }
}

// 处理胜者组第三轮比赛结果
const handleWinnerGroupRound3 = (playerId: number, result: 'win' | 'lose') => {
  const player = getPlayerByIdNew(playerId)
  if (!player) return
  
  // 找到胜者组第三轮中的对手
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) return
  
  // 查找所有胜者组第三轮中的选手
  const winnerRound3Elements = document.querySelectorAll('[data-source^="winner-round3-"]')
  const winnerRound3Players: Array<{
    name: string;
    player: Player;
    element: Element;
    dataSource: string | null;
  }> = []
  
  winnerRound3Elements.forEach(element => {
    const playerName = element.textContent?.trim()
    if (playerName && !playerName.includes('胜者') && !playerName.includes('败者')) {
      const foundPlayer = currentTournament.players.find((p: any) => p.name === playerName)
      if (foundPlayer) {
        winnerRound3Players.push({
          name: playerName,
          player: foundPlayer,
          element: element,
          dataSource: element.getAttribute('data-source')
        })
      }
    }
  })
  
  // 找到当前选手的对手
  // 根据用户要求的配对规则：
  // 胜者1和胜者5互为对手（position 1和5）
  // 胜者9和胜者13互为对手（position 9和13）
  const currentPlayerInfo = winnerRound3Players.find(p => p.name === player.name)
  let opponent: Player | null = null
  
  if (currentPlayerInfo) {
    const currentDataSource = currentPlayerInfo.dataSource
    const getRound3Position = (dataSource: string | null): number | null => {
      if (!dataSource) return null
      const match = dataSource.match(/winner-round3-(\d+)/)
      return match ? parseInt(match[1]) : null
    }
    
    const currentPosition = getRound3Position(currentDataSource)
    if (currentPosition) {
      // 根据配对规则确定对手位置
      let opponentPosition: number | null = null
      if (currentPosition === 1) {
        opponentPosition = 5  // 胜者1的对手是胜者5
      } else if (currentPosition === 5) {
        opponentPosition = 1  // 胜者5的对手是胜者1
      } else if (currentPosition === 9) {
        opponentPosition = 13  // 胜者9的对手是胜者13
      } else if (currentPosition === 13) {
        opponentPosition = 9  // 胜者13的对手是胜者9
      }
      
      if (opponentPosition) {
        const opponentDataSource = `winner-round3-${opponentPosition}`
        const opponentInfo = winnerRound3Players.find(p => p.dataSource === opponentDataSource)
        if (opponentInfo) {
          opponent = opponentInfo.player
        }
      }
    }
  }
  
  if (!opponent) {
    console.error('找不到对手')
    return
  }
  
  // 胜者组第三轮不清空位置 - 保持选手姓名显示，但改变颜色表示已完成比赛
  winnerRound3Players.forEach(playerInfo => {
    if (playerInfo.name === player.name || playerInfo.name === opponent.name) {
      const htmlElement = playerInfo.element as HTMLElement
      
      // 改变颜色表示已完成比赛 - 使用和初赛一样的样式
      if (playerInfo.name === player.name) {
        // 当前选手的颜色（根据result决定胜者或败者颜色）
        if (result === 'win') {
          // 胜者颜色（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        } else {
          // 败者颜色（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        }
      } else {
        // 对手的颜色（与当前选手相反）
        if (result === 'win') {
          // 对手是败者（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        } else {
          // 对手是胜者（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        }
      }
      htmlElement.style.fontWeight = 'bold'
      htmlElement.style.padding = '4px 8px'
      htmlElement.style.borderRadius = '4px'
      htmlElement.style.borderWidth = '2px'
      htmlElement.style.opacity = '1'
    }
  })
  
  // 根据配对关系确定第四轮位置和败者组第六轮位置
  // 胜者1和胜者5 → 胜利→胜者组第四轮半决赛1，失败→败者组第六轮胜者27
  // 胜者9和胜者13 → 胜利→胜者组第四轮半决赛2，失败→败者组第六轮胜者26
  const getRound3Position = (dataSource: string | null): number | null => {
    if (!dataSource) return null
    const match = dataSource.match(/winner-round3-(\d+)/)
    return match ? parseInt(match[1]) : null
  }
  
  const getRound4PositionAndLoserTarget = (position1: number | null, position2: number | null): { round4Position: number, loserTarget: string } | null => {
    if (!position1 || !position2) return null
    
    if ((position1 === 1 && position2 === 5) || (position1 === 5 && position2 === 1)) {
      // 胜者1和胜者5
      return { round4Position: 1, loserTarget: 'winner-round6-27' } // 败者组第六轮胜者27
    } else if ((position1 === 9 && position2 === 13) || (position1 === 13 && position2 === 9)) {
      // 胜者9和胜者13
      return { round4Position: 2, loserTarget: 'winner-round6-26' } // 败者组第六轮胜者26
    }
    return null
  }
  
  const currentPosition = getRound3Position(currentPlayerInfo?.dataSource || null)
  const opponentInfo = winnerRound3Players.find(p => p.name === opponent.name)
  const opponentPosition = getRound3Position(opponentInfo?.dataSource || null)
  
  const matchInfo = getRound4PositionAndLoserTarget(currentPosition, opponentPosition)
  if (!matchInfo) {
    console.error('无法确定配对关系')
    return
  }
  
  const { round4Position, loserTarget } = matchInfo
  
  // 移动失败者到败者组第六轮的指定位置
  const moveLoserToRound6Target = (loser: Player, targetDataSource: string) => {
    console.log(`移动失败者${loser.name}到败者组第六轮位置: ${targetDataSource}`)
    const targetSelector = `[data-source="${targetDataSource}"]`
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    
    if (targetElement) {
      targetElement.textContent = loser.name
      targetElement.style.backgroundColor = '#fff7ed'
      targetElement.style.borderColor = '#ea580c'
      targetElement.style.color = '#ea580c'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`✅ 选手${loser.name}已移动到${targetDataSource}`)
      return true
    } else {
      console.error(`❌ 未找到目标位置: ${targetSelector}`)
      return false
    }
  }
  
  if (result === 'win') {
    // 胜利者进入胜者组第四轮 - 使用计算的位置
    moveToWinnerGroupRound4(player, round4Position)
    
    // 失败者进入败者组第六轮的指定位置
    if (moveLoserToRound6Target(opponent, loserTarget)) {
      ElMessage.success(`${player.name} 晋级胜者组第四轮第${round4Position}位（半决赛${round4Position}），${opponent.name} 进入败者组第六轮`)
    }
  } else {
    // 失败者进入败者组第六轮的指定位置
    moveLoserToRound6Target(player, loserTarget)
    
    // 胜利者进入胜者组第四轮 - 使用计算的位置
    moveToWinnerGroupRound4(opponent, round4Position)
    ElMessage.success(`${opponent.name} 晋级胜者组第四轮第${round4Position}位（半决赛${round4Position}），${player.name} 进入败者组第六轮`)
  }
}

// 处理胜者组第四轮比赛结果（决赛）
const handleWinnerGroupRound4 = (playerId: number, result: 'win' | 'lose') => {
  const player = getPlayerByIdNew(playerId)
  if (!player) return
  
  // 找到胜者组第四轮中的对手
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId || 0)
  if (!currentTournament) return
  
  // 查找所有胜者组第四轮中的选手
  const winnerRound4Elements = document.querySelectorAll('[data-source^="winner-round4-"]')
  const winnerRound4Players: Array<{
    name: string;
    player: Player;
    element: Element;
    dataSource: string | null;
  }> = []
  
  winnerRound4Elements.forEach(element => {
    const playerName = element.textContent?.trim()
    if (playerName && !playerName.includes('胜者') && !playerName.includes('败者')) {
      const foundPlayer = currentTournament.players.find((p: any) => p.name === playerName)
      if (foundPlayer) {
        winnerRound4Players.push({
          name: playerName,
          player: foundPlayer,
          element: element,
          dataSource: element.getAttribute('data-source')
        })
      }
    }
  })
  
  // 找到当前选手的对手
  const currentPlayerIndex = winnerRound4Players.findIndex(p => p.name === player.name)
  let opponent: Player | null = null
  
  if (currentPlayerIndex !== -1) {
    let opponentIndex = -1
    if (currentPlayerIndex % 2 === 0) {
      // 偶数位置（0,2,4...）的对手是下一个位置
      opponentIndex = currentPlayerIndex + 1
    } else {
      // 奇数位置（1,3,5...）的对手是前一个位置
      opponentIndex = currentPlayerIndex - 1
    }
    
    if (opponentIndex >= 0 && opponentIndex < winnerRound4Players.length) {
      opponent = winnerRound4Players[opponentIndex].player
    }
  }
  
  if (!opponent) {
    console.error('找不到对手')
    return
  }
  
  // 胜者组第四轮不清空位置 - 保持选手姓名显示，但改变颜色表示已完成比赛
  winnerRound4Players.forEach(playerInfo => {
    if (playerInfo.name === player.name || playerInfo.name === opponent.name) {
      const htmlElement = playerInfo.element as HTMLElement
      
      // 改变颜色表示已完成比赛 - 使用和初赛一样的样式
      if (playerInfo.name === player.name) {
        // 当前选手的颜色（根据result决定胜者或败者颜色）
        if (result === 'win') {
          // 胜者颜色（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        } else {
          // 败者颜色（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        }
      } else {
        // 对手的颜色（与当前选手相反）
        if (result === 'win') {
          // 对手是败者（红色）
          htmlElement.style.backgroundColor = '#fef2f2'
          htmlElement.style.borderColor = '#dc2626'
          htmlElement.style.color = '#dc2626'
        } else {
          // 对手是胜者（绿色）
          htmlElement.style.backgroundColor = '#f0f9eb'
          htmlElement.style.borderColor = '#16a34a'
          htmlElement.style.color = '#15803d'
        }
      }
      htmlElement.style.fontWeight = 'bold'
      htmlElement.style.padding = '4px 8px'
      htmlElement.style.borderRadius = '4px'
      htmlElement.style.borderWidth = '2px'
      htmlElement.style.opacity = '1'
    }
  })
  
  if (result === 'win') {
    // 胜利者成为胜者组冠军
    moveToWinnerGroupChampion(player)
    
    // 失败者进入败者组第八轮中的胜者27位置
    moveToWinner27Position(opponent)
    ElMessage.success(`${player.name} 成为胜者组冠军！${opponent.name} 进入败者组第八轮`)
  } else {
    // 失败者进入败者组第八轮中的胜者27位置
    moveToWinner27Position(player)
    
    // 胜利者成为胜者组冠军
    moveToWinnerGroupChampion(opponent)
    ElMessage.success(`${opponent.name} 成为胜者组冠军！${player.name} 进入败者组第八轮`)
  }
}

// 更新选手框状态
const updatePlayerBox = (playerId: number, player: Player, type: 'winner' | 'loser') => {
  const element = document.querySelector(`[data-player-id="${playerId}"]`) as HTMLElement
  if (!element) return
  
  if (type === 'winner') {
    element.style.backgroundColor = '#f0f9eb'
    element.style.borderColor = '#16a34a'
    element.style.color = '#15803d'
    element.style.borderWidth = '3px'
    element.style.fontWeight = 'bold'
    element.innerHTML = `<div style="font-size: 10px; color: #16a34a; margin-bottom: 2px;">✓</div><div>${player.name}</div>`
  } else {
    element.style.backgroundColor = '#fef2f2'
    element.style.borderColor = '#dc2626'
    element.style.color = '#dc2626'
    element.style.borderWidth = '3px'
    element.style.opacity = '0.7'
    element.innerHTML = `<div style="font-size: 10px; color: #dc2626; margin-bottom: 2px;">✗</div><div>${player.name}</div>`
  }
}

// 移动胜者到胜者组第一轮（通过DOM结构定位）
const moveToWinnerGroupRound1 = async (player: Player, position: number) => {
  console.log(`正在查找胜者组第一轮的胜者${position}位置...`)
  
  // 根据位置查找对应的胜者框
  // 胜者组第一轮的位置映射：胜者1-2, 胜者3-4, 胜者5-6, ..., 胜者31-32
  const player1Id = (position - 1) * 2 + 1
  const player2Id = (position - 1) * 2 + 2
  
  // 方法1：通过包含对应选手ID的元素向上查找
  // 找到包含选手1或选手2的元素，然后向上查找包含"胜者X"的元素
  let targetElement: HTMLElement | null = null
  
  // 使用重试机制，最多重试3次
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) {
      await nextTick()
      // 等待一小段时间让 DOM 更新
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    // 方法1：通过选手ID查找父元素
    const player1Element = document.querySelector(`[data-player-id="${player1Id}"]`) as HTMLElement
    const player2Element = document.querySelector(`[data-player-id="${player2Id}"]`) as HTMLElement
    
    if (player1Element || player2Element) {
      // 向上查找包含"胜者X"的元素（胜者组第一轮）
      // DOM结构：<li><div class="member">胜者1</div><ul><li><div data-player-id="1">...</div></li></ul></li>
      const searchElement = player1Element || player2Element
      let current: HTMLElement | null = searchElement.parentElement // li
      
      // 向上查找3层：li -> ul -> li -> div.member (胜者X)
      for (let i = 0; i < 3 && current; i++) {
        current = current.parentElement
        if (current) {
          // 在当前层级查找包含"胜者X"的.member元素
          const winnerText = `胜者${position}`
          const memberElements = current.querySelectorAll('.member')
          
          for (const member of Array.from(memberElements)) {
            const text = member.textContent?.trim()
            if (text === winnerText) {
              // 验证这个元素是否包含对应的选手ID
              const hasPlayer1 = member.parentElement?.querySelector(`[data-player-id="${player1Id}"]`)
              const hasPlayer2 = member.parentElement?.querySelector(`[data-player-id="${player2Id}"]`)
              
              if (hasPlayer1 || hasPlayer2) {
                targetElement = member as HTMLElement
                break
              }
            }
          }
          
          if (targetElement) break
        }
      }
      
      if (targetElement) break
    }
    
    // 方法2：直接通过文本内容和DOM结构查找（备用方法）
    if (!targetElement) {
      const winnerText = `胜者${position}`
      const allMembers = document.querySelectorAll('.winners-bracket .member')
      
      for (const member of Array.from(allMembers)) {
        const text = member.textContent?.trim()
        // 查找包含"胜者X"文本的元素
        if (text === winnerText) {
          // 检查这个元素的父元素是否包含对应的选手ID
          const parent = member.parentElement
          if (parent) {
            const hasPlayer1 = parent.querySelector(`[data-player-id="${player1Id}"]`)
            const hasPlayer2 = parent.querySelector(`[data-player-id="${player2Id}"]`)
            
            if (hasPlayer1 || hasPlayer2) {
              targetElement = member as HTMLElement
              break
            }
          }
        }
      }
    }
    
    if (targetElement) break
  }
  
  if (targetElement) {
    targetElement.textContent = player.name
    targetElement.style.backgroundColor = '#f0f9eb'
    targetElement.style.borderColor = '#16a34a'
    targetElement.style.color = '#15803d'
    targetElement.style.fontWeight = 'bold'
    targetElement.style.padding = '4px 8px'
    targetElement.style.borderRadius = '4px'
    targetElement.style.borderWidth = '2px'
    targetElement.style.opacity = '1'
    console.log(`✅ 胜者 ${player.name} 已移动到胜者组第一轮第${position}位`)
    
    // 更新 matchState
    matchState.value.winnerGroupMatches.set(player.id, { group: 'winner', round: 1, position: position })
  } else {
    console.error(`❌ 未找到胜者组第一轮的胜者${position}位置`)
    // 输出调试信息
    console.log('调试信息:')
    console.log('- 位置:', position)
    console.log('- 计算出的 player1Id:', player1Id, 'player2Id:', player2Id)
    console.log('- 选手1元素:', document.querySelector(`[data-player-id="${player1Id}"]`))
    console.log('- 选手2元素:', document.querySelector(`[data-player-id="${player2Id}"]`))
    
    // 尝试查找所有包含"胜者"的元素
    const allWinnerElements = document.querySelectorAll('.winners-bracket .member')
    console.log('- 所有胜者组元素:', Array.from(allWinnerElements).slice(0, 20).map(el => ({
      textContent: el.textContent?.trim(),
      className: el.className
    })))
    
    ElMessage.error(`无法找到胜者组第一轮第${position}位，请检查对阵图是否正确加载`)
  }
}

// 移动败者到败者组第一轮（修复版本）
const moveToLoserGroupRound1 = (player: Player, position: number) => {
  console.log(`正在查找败者组第一轮的败者${position}位置...`)
  
  // 查找败者组第一轮对应的选手框
  const selectors = [
    '[data-source="1-2"]',
    '[data-source="3-4"]',
    '[data-source="5-6"]',
    '[data-source="7-8"]',
    '[data-source="9-10"]',
    '[data-source="11-12"]',
    '[data-source="13-14"]',
    '[data-source="15-16"]',
    '[data-source="17-18"]',
    '[data-source="19-20"]',
    '[data-source="21-22"]',
    '[data-source="23-24"]',
    '[data-source="25-26"]',
    '[data-source="27-28"]',
    '[data-source="29-30"]',
    '[data-source="31-32"]'
  ]
  
  const targetSelector = selectors[position - 1]
  if (targetSelector) {
    const targetElement = document.querySelector(targetSelector) as HTMLElement
    if (targetElement) {
      const dataSource = targetElement.getAttribute('data-source')
      
      // 记录data-source到选手的映射（这个映射不会因为选手移动而改变）
      if (dataSource) {
        loserRound1DataSourceToPlayerMap.set(dataSource, player.id)
        console.log(`[moveToLoserGroupRound1] 记录映射: data-source="${dataSource}" → 选手ID=${player.id} (${player.name})`)
      }
      
      targetElement.textContent = player.name
      targetElement.style.backgroundColor = '#fef2f2'
      targetElement.style.borderColor = '#dc2626'
      targetElement.style.color = '#dc2626'
      targetElement.style.fontWeight = 'bold'
      targetElement.style.padding = '4px 8px'
      targetElement.style.borderRadius = '4px'
      targetElement.style.borderWidth = '2px'
      targetElement.style.opacity = '1'
      console.log(`败者 ${player.name} 已移动到败者组第一轮第${position}位`)
    } else {
      console.warn(`未找到败者组第一轮的败者${position}位置: ${targetSelector}`)
    }
  } else {
    console.warn(`未找到败者组第一轮的败者${position}位置的选择器`)
  }
}

// 这部分代码已在前面定义

// 这部分代码已在前面定义
</script>

<template>
  <div class="tournament-container">
    <!-- 正赛控制面板 -->
    <el-card class="control-card">
      <template #header>
        <div class="card-header">
          <h2>正赛控制面板</h2>
        </div>
      </template>
      
      <div class="control-buttons">
        <el-button 
          type="success" 
          @click="importQualifiedPlayers"
          :disabled="qualifiedPlayers.length < 32"
        >
          导入晋级选手
        </el-button>
        
        <el-button 
          type="warning" 
          @click="initializeTestData"
        >
          初始化测试数据
        </el-button>
        
        <el-button 
          type="info" 
          @click="resetBracketView"
        >
          重置视图
        </el-button>
        
        <el-button 
          type="primary" 
          @click="debugInfo"
          size="small"
        >
          调试信息
        </el-button>
        
        <el-button 
          type="warning" 
          @click="testWinnerGroupLogic"
          size="small"
        >
          测试胜者组逻辑
        </el-button>
        
        <el-button 
          type="success" 
          @click="testTournamentLogicFix"
          size="small"
        >
          测试比赛逻辑修复
        </el-button>
        
        <el-button 
          type="primary" 
          @click="startTournament" 
          :disabled="tournamentStarted || !preliminaryFinished || qualifiedPlayers.length < 4"
        >
          开始正赛
        </el-button>
        
      </div>
      
      <!-- 使用说明 -->
      <div class="usage-instructions">
        <el-alert
          title="使用说明"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
             <div class="instruction-content">
               <p><strong>1. 初始化测试数据：</strong>点击"初始化测试数据"按钮，系统将生成32个测试选手并在对阵图中显示真实姓名。</p>
               <p><strong>2. 开始比赛：</strong>点击对阵图中的选手框，会弹出比赛对话框。可以设置比分，也可以直接选择获胜者。</p>
               <p><strong>3. 比赛结果：</strong>胜者会显示绿色标识，败者显示红色标识。</p>
               <p><strong>4. 重新选择：</strong>点击已完成的选手框可以重新设置比分和比赛结果。</p>
             </div>
          </template>
        </el-alert>
      </div>
      
      <!-- 正赛状态 -->
      <el-descriptions border>
        <el-descriptions-item label="正赛状态">{{ tournamentStarted ? '已开始' : '未开始' }}</el-descriptions-item>
        <el-descriptions-item label="当前轮次">{{ tournamentStarted ? currentRound : '未开始' }}</el-descriptions-item>
        <el-descriptions-item label="晋级选手">{{ qualifiedPlayers.length }}</el-descriptions-item>
        <el-descriptions-item label="冠军">{{ champion ? champion.name : '未产生' }}</el-descriptions-item>
      </el-descriptions>
      
      <!-- 比赛进度状态 -->
      <div v-if="tournamentStarted && !champion" class="match-progress">
        <h3>比赛进度</h3>
        <el-progress 
          :percentage="getTournamentProgress()" 
          :status="getTournamentProgress() === 100 ? 'success' : undefined"
          :stroke-width="20"
        >
          <template #default="{ percentage }">
            <span class="percentage-value">{{ percentage }}%</span>
          </template>
        </el-progress>
        
        <!-- 当前活跃选手 -->
        <div v-if="getActivePlayers().length > 0" class="active-players">
          <h4>当前活跃选手 ({{ getActivePlayers().length }}名)</h4>
          <el-tag 
            v-for="player in getActivePlayers().slice(0, 8)" 
            :key="player.id" 
            :type="getPlayerTagType(player)"
            class="player-tag"
          >
            {{ player.name }}
          </el-tag>
          <el-tag v-if="getActivePlayers().length > 8" type="info">
            +{{ getActivePlayers().length - 8 }} 更多
          </el-tag>
        </div>
        
        <!-- 已淘汰选手 -->
        <div v-if="matchState.eliminatedPlayers.size > 0" class="eliminated-players">
          <h4>已淘汰选手 ({{ matchState.eliminatedPlayers.size }}名)</h4>
          <el-tag 
            v-for="playerId in Array.from(matchState.eliminatedPlayers).slice(0, 6)" 
            :key="playerId" 
            type="danger"
            class="player-tag"
          >
            {{ getPlayerNameById(playerId as number) }}
          </el-tag>
          <el-tag v-if="matchState.eliminatedPlayers.size > 6" type="info">
            +{{ matchState.eliminatedPlayers.size - 6 }} 更多
          </el-tag>
        </div>
      </div>
    </el-card>
    
    <!-- 晋级选手列表 -->
    <el-card v-if="preliminaryFinished && !tournamentStarted" class="players-card">
      <template #header>
        <div class="card-header">
          <h2>晋级选手名单</h2>
        </div>
      </template>
      
      <el-table :data="qualifiedPlayers" style="width: 100%">
        <el-table-column prop="id" label="编号" width="60"></el-table-column>
        <el-table-column prop="name" label="姓名" width="120"></el-table-column>
        <el-table-column prop="group" label="小组"></el-table-column>
        <el-table-column prop="score" label="预赛得分"></el-table-column>
      </el-table>
    </el-card>
    
    <!-- 当前轮次比赛 -->
    <el-card v-if="tournamentStarted && currentRoundMatches.length > 0" class="matches-card">
      <template #header>
        <div class="card-header">
          <h2>第 {{ currentRound }} 轮比赛</h2>
        </div>
      </template>
      
      <el-table :data="currentRoundMatches" style="width: 100%">
        <el-table-column label="比赛编号" width="80">
          <template #default="scope">{{ scope.row.id }}</template>
        </el-table-column>
        
        <el-table-column label="选手1" width="120">
          <template #default="scope">
            {{ getPlayerById(scope.row.player1Id)?.name }}
          </template>
        </el-table-column>
        
        <el-table-column label="比分" width="200">
          <template #default="scope">
            <div class="score-input">
              <el-input-number 
                v-model="scope.row.score1" 
                :min="0" 
                :max="10"
                size="small"
                :disabled="scope.row.winnerId !== undefined"
              ></el-input-number>
              <span>:</span>
              <el-input-number 
                v-model="scope.row.score2" 
                :min="0" 
                :max="10"
                size="small"
                :disabled="scope.row.winnerId !== undefined"
              ></el-input-number>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="选手2" width="120">
          <template #default="scope">
            {{ getPlayerById(scope.row.player2Id)?.name || '轮空' }}
          </template>
        </el-table-column>
        
        <el-table-column label="获胜者" width="120">
          <template #default="scope">
            {{ scope.row.winnerId ? getPlayerById(scope.row.winnerId)?.name : '未决定' }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="updateMatchResult(scope.row)"
              :disabled="scope.row.winnerId !== undefined"
            >
              提交结果
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 对阵图 -->
    <el-card class="bracket-card">
      <template #header>
        <div class="card-header">
          <h2>正赛对阵图</h2>
          <div class="bracket-controls">
            <el-button type="primary" size="small" @click="showBracketFullscreen">
              全屏查看
            </el-button>
          </div>
        </div>
      </template>
      
      <TournamentBracket />
      </el-card>
      
    <!-- 比赛详情对话框 -->
    <el-dialog v-model="matchDialogVisible" title="比赛详情" width="30%">
      <div v-if="selectedMatch">
        <el-descriptions border :column="1">
          <el-descriptions-item label="比赛编号">{{ selectedMatch.id }}</el-descriptions-item>
          <el-descriptions-item label="轮次">{{ selectedMatch.round || '未知' }}</el-descriptions-item>
          <el-descriptions-item label="选手1">{{ selectedMatch.player1?.name || '轮空' }}</el-descriptions-item>
          <el-descriptions-item label="选手2">{{ selectedMatch.player2?.name || '轮空' }}</el-descriptions-item>
          <el-descriptions-item label="比分">
            {{ selectedMatch.score1 !== undefined ? selectedMatch.score1 : '-' }} : 
            {{ selectedMatch.score2 !== undefined ? selectedMatch.score2 : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="获胜者">
            {{ selectedMatch.winner ? selectedMatch.winner.name : '未决定' }}
          </el-descriptions-item>
        </el-descriptions>
          </div>
    </el-dialog>
    
    <!-- 比赛对话框 -->
    <el-dialog
      v-model="matchDialog.visible"
      :title="matchDialog.isReplay ? '重新选择比赛结果' : '比赛结果'"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="matchDialog.player1 && matchDialog.player2" class="match-dialog-content">
            <div class="players-info">
          <div class="player-card">
            <div class="player-name">{{ matchDialog.player1.name }}</div>
              </div>
              
              <div class="vs-section">
                <div class="vs">VS</div>
            <div class="score-section">
              <div class="score-input-group">
                <label>比分</label>
                <div class="score-inputs">
                  <el-input-number
                    v-model="matchDialog.score1"
                    :min="0"
                    :max="10"
                    size="small"
                    placeholder="分数"
                  />
                  <span class="score-separator">:</span>
                  <el-input-number
                    v-model="matchDialog.score2"
                    :min="0"
                    :max="10"
                    size="small"
                    placeholder="分数"
                  />
                </div>
                </div>
              </div>
            </div>
            
          <div class="player-card">
            <div class="player-name">{{ matchDialog.player2.name }}</div>
              </div>
            </div>
        
         <div class="action-buttons">
           <el-button
             type="success"
             @click="submitMatchResult(matchDialog.player1Id)"
             :disabled="matchDialog.score1 === matchDialog.score2 && matchDialog.score1 > 0"
             size="large"
           >
             {{ matchDialog.player1.name }} 胜利
           </el-button>
           
            <el-button 
             type="danger"
             @click="submitMatchResult(matchDialog.player2Id)"
             :disabled="matchDialog.score1 === matchDialog.score2 && matchDialog.score1 > 0"
             size="large"
           >
             {{ matchDialog.player2.name }} 胜利
            </el-button>
          </div>
          
         <div v-if="matchDialog.score1 === matchDialog.score2 && matchDialog.score1 > 0" class="warning-message">
           <el-alert
             title="比分不能相同"
             type="warning"
             :closable="false"
             show-icon
           />
            </div>
         
         <div class="score-note">
           <el-alert
             title="提示：可以设置比分，也可以直接选择获胜者"
             type="info"
             :closable="false"
             show-icon
           />
            </div>
          </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="matchDialog.visible = false">取消</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 冠军展示 -->
    <el-card v-if="champion" class="champion-card">
      <template #header>
        <div class="card-header">
          <h2>比赛冠军</h2>
        </div>
      </template>
      
      <div class="champion-display">
        <el-result
          icon="success"
          :title="`恭喜 ${champion?.name} 获得冠军！`"
          sub-title="台球比赛冠军"
        >
          <template #extra>
            <el-descriptions title="冠军信息" :column="1" border>
              <el-descriptions-item label="姓名">{{ champion?.name }}</el-descriptions-item>
              <el-descriptions-item label="编号">{{ champion?.id }}</el-descriptions-item>
              <el-descriptions-item label="预赛小组">第 {{ champion?.group }} 组</el-descriptions-item>
              <el-descriptions-item label="预赛得分">{{ champion?.score }}</el-descriptions-item>
            </el-descriptions>
          </template>
        </el-result>
      </div>
    </el-card>
  </div>

  <!-- Full screen bracket dialog -->
  <el-dialog
    v-model="bracketFullscreen"
    title="比赛对阵图"
    fullscreen
    :show-close="false"
    :destroy-on-close="false"
    class="fullscreen-bracket-dialog"
    :append-to-body="true"
  >
    <template #header>
      <div class="fullscreen-bracket-header">
        <el-button type="primary" size="large" @click="bracketFullscreen = false" class="return-button">
          <el-icon><ArrowLeft /></el-icon> 返回比赛页面
        </el-button>
        <h2 class="dialog-title">比赛对阵图</h2>
      </div>
    </template>
    <div class="fullscreen-bracket-container">
    <TournamentBracket />
    </div>
    <template #footer>
      <!-- 移除底部区域 -->
    </template>
  </el-dialog>
</template>

<style scoped>
.tournament-container {
  max-width: 1200px;
  margin: 0 auto;
}

.control-card,
.players-card,
.matches-card,
.bracket-card,
.champion-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
}

.control-buttons {
  margin-bottom: 20px;
}

/* 使用说明样式 */
.usage-instructions {
  margin-bottom: 20px;
}

.instruction-content p {
  margin: 8px 0;
  line-height: 1.6;
  color: #606266;
}

.instruction-content strong {
  color: #303133;
}

/* 比赛进度样式 */
.match-progress {
  margin-top: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.match-progress h3 {
  margin: 0 0 15px 0;
  color: #495057;
  font-size: 18px;
}

.match-progress h4 {
  margin: 15px 0 10px 0;
  color: #6c757d;
  font-size: 14px;
}

.percentage-value {
  font-weight: bold;
  color: #495057;
}

.active-players,
.eliminated-players {
  margin-top: 15px;
}

.player-tag {
  margin: 2px 4px 2px 0;
  font-size: 12px;
}

.score-input {
  display: flex;
  align-items: center;
  justify-content: center;
}

.score-input span {
  margin: 0 10px;
  font-weight: bold;
}

/* 对阵图样式 */
.tournament-bracket-container {
  position: relative;
  width: 100%;
  height: 800px;
  overflow: auto;
  padding: 20px 0;
  cursor: grab;
}

.tournament-bracket-container:active {
  cursor: grabbing;
}

.bracket-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.tournament-bracket {
  position: relative;
  width: 2000px;
  height: 1200px;
  margin: 0 auto;
  transition: transform 0.1s ease;
}

.bracket-match {
  position: absolute;
  width: 94px;
  background-color: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 5px;
  z-index: 2;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.bracket-match:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.bracket-match.round1 {
  height: 90px;
}

.bracket-match.round2,
.bracket-match.round3,
.bracket-match.final {
  height: 38px;
}

.bracket-player {
  padding: 8px;
  margin: 5px 0;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bracket-player.winner {
  background-color: #f0f9eb;
  color: #67c23a;
  font-weight: bold;
}

.score {
  font-weight: bold;
  margin-left: 5px;
}

/* 连接线样式 */
.bracket-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.vertical-line {
  position: absolute;
  width: 1px;
  background-color: #000;
}

.horizontal-line {
  position: absolute;
  height: 1px;
  background-color: #000;
}

.champion-display {
  text-align: center;
  padding: 20px;
}

/* 比赛对话框样式 */
.match-dialog-content {
  padding: 20px 0;
}

.players-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  gap: 20px;
}

.player-card {
  flex: 1;
  text-align: center;
  padding: 20px;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  background-color: #f8f9fa;
  transition: all 0.3s ease;
}

.player-card:hover {
  border-color: #3b82f6;
  background-color: #f0f9ff;
}

.player-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.player-id {
  font-size: 14px;
  color: #909399;
}

.vs-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.vs {
  font-size: 24px;
  font-weight: bold;
  color: #3b82f6;
}

.score-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.score-input-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.score-input-group label {
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.score-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.score-separator {
  font-size: 18px;
  font-weight: bold;
  color: #606266;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

.action-buttons .el-button {
  min-width: 120px;
}

.warning-message {
  margin-top: 15px;
}

.score-note {
  margin-top: 10px;
}

.zoom-controls {
  display: flex;
  gap: 10px;
}

/* 网络图样式 */
.network-diagram-wrapper {
  width: 100%;
  height: 600px;
  overflow: auto;
  position: relative;
}

.network-diagram-wrapper.fullscreen {
  height: calc(100vh - 120px);
}

.bracket-controls {
  display: flex;
  gap: 10px;
}

/* 对阵图样式 */
.empty-bracket-message {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  text-align: center;
  color: #909399;
  font-size: 16px;
}

/* 全屏对阵图样式 */
.fullscreen-bracket-dialog :deep(.el-dialog__body) {
  height: calc(100vh - 70px);
  padding: 0;
  overflow: hidden;
  margin-bottom: 0;
  margin-top: 70px;
}

.fullscreen-bracket-dialog :deep(.el-dialog__header) {
  padding: 0;
  margin: 0;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 20;
}

.fullscreen-bracket-dialog :deep(.el-dialog__headerbtn) {
  display: none;
}

.fullscreen-bracket-container {
  width: 100%;
  height: calc(100% - 70px); /* 减去返回按钮区域高度 */
  overflow: hidden;
  position: absolute;
  top: 70px; /* 返回按钮区域高度 */
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 5;
}

.fullscreen-bracket-header {
  padding: 15px 25px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  z-index: 10;
  position: relative;
}

.dialog-title {
  font-size: 18px;
  margin: 0;
  color: #303133;
}

.return-button {
  font-size: 16px;
  padding: 12px 20px;
  font-weight: bold;
  height: auto;
}

.fullscreen-bracket-container :deep(.tournament-bracket-container) {
  width: 100%;
  height: calc(100vh - 110px); /* 减去头部高度和返回按钮区域 */
  max-height: none;
  border: none;
  border-radius: 0;
}
</style> 