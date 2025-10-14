<script setup lang="ts">
import { ref, computed, onMounted, reactive, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePlayerStore } from '../stores/player'
import { useTournamentStore } from '../stores/tournament'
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

// 进入下一轮
const advanceToNextRound = () => {
  if (!currentTournamentId.value) return
  
  // 检查当前轮次是否所有比赛都已完成
  const currentRoundMatches = tournamentStore.getCurrentRoundMatches(currentTournamentId.value)
  const unfinishedMatches = currentRoundMatches.filter(m => m.winnerId === undefined)
  
  if (unfinishedMatches.length > 0) {
    ElMessage.warning(`还有 ${unfinishedMatches.length} 场比赛未完成`)
    return
  }
  
  const nextRoundMatches = tournamentStore.advanceToNextRound(currentTournamentId.value)
  
  if (!nextRoundMatches) {
    ElMessage.success('比赛已结束，冠军已产生！')
    return
  }
  
  ElMessage.success(`已进入第 ${currentTournament.value?.currentRound} 轮比赛`)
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

// 初始化测试数据
const initializeTestData = () => {
  console.log('Initializing test data')
  
  // 创建一个新的比赛
  const tournament = tournamentStore.createTournament('测试比赛', '2023-06-01', '测试地点')
  console.log('Created tournament:', tournament)
  
  // 设置为当前比赛
  if (tournament) {
    tournamentStore.currentTournamentId = tournament.id
    console.log('Set current tournament ID:', tournamentStore.currentTournamentId)
    
    // 创建一些测试选手
    const testPlayers = []
    for (let i = 1; i <= 16; i++) {
      const player = playerStore.addPlayer(`测试选手${i}`, 20 + i, `联系方式${i}`)
      testPlayers.push(player)
    }
    console.log('Created test players:', testPlayers)
    
    // 初始化正赛
    if (testPlayers.length >= 4) {
      tournamentStore.initializeTournamentMatches(tournament.id, testPlayers)
      console.log('Initialized tournament matches')
      ElMessage.success('测试数据初始化成功')
    }
  }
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
          type="primary" 
          @click="startTournament" 
          :disabled="tournamentStarted || !preliminaryFinished || qualifiedPlayers.length < 4"
        >
          开始正赛
        </el-button>
        
        <el-button 
          type="success" 
          @click="advanceToNextRound" 
          :disabled="!tournamentStarted || currentRoundMatches.length === 0"
        >
          进入下一轮
        </el-button>
        
        <!-- 调试按钮 -->
        <el-button 
          type="warning" 
          @click="initializeTestData"
        >
          初始化测试数据
        </el-button>
      </div>
      
      <!-- 正赛状态 -->
      <el-descriptions border>
        <el-descriptions-item label="正赛状态">{{ tournamentStarted ? '已开始' : '未开始' }}</el-descriptions-item>
        <el-descriptions-item label="当前轮次">{{ tournamentStarted ? currentRound : '未开始' }}</el-descriptions-item>
        <el-descriptions-item label="晋级选手">{{ qualifiedPlayers.length }}</el-descriptions-item>
        <el-descriptions-item label="冠军">{{ champion ? champion.name : '未产生' }}</el-descriptions-item>
      </el-descriptions>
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