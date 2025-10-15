L<script setup lang="ts">
import { ref, computed, onMounted, reactive, onBeforeUnmount } from 'vue'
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
  try {
    console.log('开始初始化测试数据...')
    
    // 生成32个测试选手
    const count = await generateTestPlayers(32)
    console.log(`成功生成 ${count} 个测试选手`)
    
    // 更新对阵图中的选手名称
    updateBracketPlayerNames()
    
    console.log('测试数据初始化完成')
    ElMessage.success('测试数据初始化成功！已添加32个测试选手到对阵图中。')
  } catch (error) {
    console.error('初始化测试数据失败:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    ElMessage.error('初始化测试数据失败: ' + errorMessage)
  }
}

// 重置对阵图视图
const resetBracketView = () => {
  // 通过事件或全局方式重置对阵图视图
  console.log('重置对阵图视图')
  ElMessage.success('对阵图视图已重置')
  
  // 可以在这里添加重置逻辑，比如刷新页面或发送事件
  // window.location.reload() // 简单粗暴的方式
}

// 更新对阵图中的选手名称
const updateBracketPlayerNames = () => {
  if (!tournamentStore.currentTournamentId) return
  const currentTournament = tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
  if (!currentTournament) return
  
  const players = currentTournament.players
  
  // 更新选手1-32的名称
  for (let i = 0; i < Math.min(32, players.length); i++) {
    const playerElement = document.querySelector(`[data-player-id="${i + 1}"]`)
    if (playerElement) {
      playerElement.textContent = players[i].name
    }
  }
  
  // 更新选手33（总冠军）的名称
  const championElement = document.querySelector('.extra-player')
  if (championElement && players[32]) {
    championElement.textContent = players[32].name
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

// 为选手框添加点击事件监听器
const addPlayerClickListeners = () => {
  for (let i = 1; i <= 32; i++) {
    const playerElement = document.querySelector(`[data-player-id="${i}"]`)
    if (playerElement) {
      // 移除之前的事件监听器
      playerElement.removeEventListener('click', handlePlayerClick as EventListener)
      // 添加新的事件监听器
      playerElement.addEventListener('click', (e) => handlePlayerClick(e, i))
    }
  }
}

// 处理选手点击事件
const handlePlayerClick = (event: Event, playerId: number) => {
  event.stopPropagation()
  
  ElMessageBox.confirm(
    '请选择该选手的比赛结果',
    '比赛结果',
    {
      confirmButtonText: '胜利',
      cancelButtonText: '失败',
      distinguishCancelAndClose: true,
      type: 'info',
      showClose: false
    }
  ).then(() => {
    // 选择胜利
    handlePlayerResult(playerId, 'win')
  }).catch((action) => {
    if (action === 'cancel') {
      // 选择失败
      handlePlayerResult(playerId, 'lose')
    }
    // 如果是close，则不执行任何操作
  })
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
    handleWinnerRound1(playerId, result)
  } else if (stage.round === 2) {
    // 胜者组第二轮（8进4）
    handleWinnerRound2(playerId, result)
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

// 胜者组第一轮处理（16进8）
const handleWinnerRound1 = (playerId: number, result: 'win' | 'lose') => {
  const player = qualifiedPlayers.value.find(p => p.id === playerId)
  if (!player) return
  
  // 获取选手在胜者组第一轮的位置
  const currentPosition = matchState.value.winnerGroupMatches.get(playerId)?.position
  if (!currentPosition) return
  
  // 确定对手（胜者1vs胜者2, 胜者3vs胜者4, ..., 胜者15vs胜者16）
  const opponentId = getWinnerRound1Opponent(playerId, currentPosition)
  const opponent = qualifiedPlayers.value.find(p => p.id === opponentId)
  
  if (result === 'win') {
    // 胜利者进入胜者组第二轮
    const nextPosition = getWinnerRound2Position(currentPosition)
    matchState.value.winnerGroupMatches.set(playerId, { group: 'winner', round: 2, position: nextPosition })
    
    // 失败者进入败者组第二轮
    if (opponent && opponentId !== null) {
      const loserPosition = getLoserRound2Position(currentPosition)
      matchState.value.loserGroupMatches.set(opponentId, { group: 'loser', round: 2, position: loserPosition })
      
      ElMessage.success(`${player.name} 胜利！${opponent.name} 进入败者组第二轮`)
    }
  } else {
    // 失败者进入败者组第二轮
    const loserPosition = getLoserRound2Position(currentPosition)
    matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 2, position: loserPosition })
    
    // 胜利者进入胜者组第二轮
    if (opponent && opponentId !== null) {
      const nextPosition = getWinnerRound2Position(currentPosition)
      matchState.value.winnerGroupMatches.set(opponentId, { group: 'winner', round: 2, position: nextPosition })
      
      ElMessage.success(`${opponent.name} 胜利！${player.name} 进入败者组第二轮`)
    }
  }
}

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
    
    // 失败者进入败者组第六轮
    if (opponent && opponentId !== null) {
      const loserPosition = getLoserRound6Position(currentPosition)
      matchState.value.loserGroupMatches.set(opponentId, { group: 'loser', round: 6, position: loserPosition })
      
      ElMessage.success(`${player.name} 胜利！${opponent.name} 进入败者组第六轮`)
    }
  } else {
    // 失败者进入败者组第六轮
    const loserPosition = getLoserRound6Position(currentPosition)
    matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 6, position: loserPosition })
    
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
    // 失败者进入败者组第八轮（败者组决赛）
    const loserPosition = getLoserRound8Position()
    matchState.value.loserGroupMatches.set(playerId, { group: 'loser', round: 8, position: loserPosition })
    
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

// 获取败者组第二轮位置
const getLoserRound2Position = (winnerPosition: number): number => {
  // 根据胜者组第一轮位置确定败者组第二轮位置
  // 胜者1,2 -> 胜者2; 胜者3,4 -> 胜者4; ...; 胜者15,16 -> 胜者16
  return winnerPosition
}

// 获取胜者组第二轮对手
const getWinnerRound2Opponent = (playerId: number, position: number): number | null => {
  // 胜者1vs胜者3, 胜者5vs胜者7, 胜者9vs胜者11, 胜者13vs胜者15
  if (position % 2 === 1) {
    return position + 1
  } else {
    return position - 1
  }
}

// 获取胜者组第三轮位置
const getWinnerRound3Position = (currentPosition: number): number => {
  // 胜者1,2 -> 胜者1; 胜者3,4 -> 胜者2; 胜者5,6 -> 胜者3; 胜者7,8 -> 胜者4
  return Math.ceil(currentPosition / 2)
}

// 获取胜者组第三轮对手
const getWinnerRound3Opponent = (playerId: number, position: number): number | null => {
  // 胜者1vs胜者2, 胜者3vs胜者4
  if (position % 2 === 1) {
    return position + 1
  } else {
    return position - 1
  }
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
const getLoserRound2NextPosition = (currentPosition: number): number => {
  // 败者组第一轮胜利者进入败者组第二轮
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
          @click="startTournament" 
          :disabled="tournamentStarted || !preliminaryFinished || qualifiedPlayers.length < 4"
        >
          开始正赛
        </el-button>
        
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