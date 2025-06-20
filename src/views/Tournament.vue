<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePlayerStore } from '../stores/player'
import { useTournamentStore } from '../stores/tournament'
import type { Player } from '../stores/player'
import type { Match } from '../stores/tournament'

const playerStore = usePlayerStore()
const tournamentStore = useTournamentStore()

// 比赛状态
const preliminaryFinished = computed(() => tournamentStore.preliminaryFinished)
const tournamentStarted = computed(() => tournamentStore.currentRound > 0)
const currentRound = computed(() => tournamentStore.currentRound)

// 获取晋级选手
const qualifiedPlayers = computed(() => {
  if (!preliminaryFinished.value) return []
  
  // 从预赛结果中获取晋级选手
  const results: Player[] = []
  const groups: {[key: number]: Player[]} = {}
  
  playerStore.players.forEach(player => {
    if (player.group && player.score !== undefined) {
      if (!groups[player.group]) {
        groups[player.group] = []
      }
      groups[player.group].push({...player})
    }
  })
  
  Object.values(groups).forEach(players => {
    // 按得分排序
    const sortedPlayers = [...players].sort((a, b) => {
      return (b.score || 0) - (a.score || 0)
    })
    
    // 每组前两名晋级
    if (sortedPlayers.length > 0) results.push(sortedPlayers[0])
    if (sortedPlayers.length > 1) results.push(sortedPlayers[1])
  })
  
  return results
})

// 开始正赛
const startTournament = () => {
  if (!preliminaryFinished.value) {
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
    tournamentStore.initializeTournamentMatches(qualifiedPlayers.value)
    ElMessage.success('正赛已开始')
  }).catch(() => {})
}

// 获取选手信息
const getPlayerById = (playerId?: number): Player | undefined => {
  if (!playerId) return undefined
  return playerStore.players.find(p => p.id === playerId)
}

// 更新比赛结果
const updateMatchResult = (match: Match) => {
  if (match.score1 === undefined || match.score2 === undefined) {
    ElMessage.warning('请输入比分')
    return
  }
  
  tournamentStore.updateMatchResult(match.id, match.score1, match.score2)
  ElMessage.success('比赛结果已更新')
}

// 进入下一轮
const advanceToNextRound = () => {
  // 检查当前轮次是否所有比赛都已完成
  const currentRoundMatches = tournamentStore.getCurrentRoundMatches()
  const unfinishedMatches = currentRoundMatches.filter(m => m.winnerId === undefined)
  
  if (unfinishedMatches.length > 0) {
    ElMessage.warning(`还有 ${unfinishedMatches.length} 场比赛未完成`)
    return
  }
  
  const nextRoundMatches = tournamentStore.advanceToNextRound()
  
  if (!nextRoundMatches) {
    ElMessage.success('比赛已结束，冠军已产生！')
    return
  }
  
  ElMessage.success(`已进入第 ${tournamentStore.currentRound} 轮比赛`)
}

// 获取当前轮次比赛
const currentRoundMatches = computed(() => {
  return tournamentStore.getCurrentRoundMatches()
})

// 获取所有正赛比赛（用于对阵图）
const tournamentMatches = computed(() => {
  return tournamentStore.getTournamentMatches()
})

// 获取冠军
const champion = computed(() => {
  return tournamentStore.getChampion(playerStore.players)
})

// 生成对阵图数据
const bracketData = computed(() => {
  if (!tournamentStarted.value) return []
  
  const matches = tournamentMatches.value
  const rounds: any[] = []
  
  // 获取最大轮次
  const maxRound = Math.max(...matches.map(m => m.round))
  
  // 按轮次组织比赛
  for (let round = 1; round <= maxRound; round++) {
    const roundMatches = matches
      .filter(m => m.round === round)
      .map(match => {
        return {
          id: match.id,
          player1: getPlayerById(match.player1Id),
          player2: getPlayerById(match.player2Id),
          score1: match.score1,
          score2: match.score2,
          winner: getPlayerById(match.winnerId)
        }
      })
    
    rounds.push(roundMatches)
  }
  
  return rounds
})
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
    <el-card v-if="tournamentStarted" class="bracket-card">
      <template #header>
        <div class="card-header">
          <h2>正赛对阵图</h2>
        </div>
      </template>
      
      <div class="tournament-bracket">
        <div 
          v-for="(round, roundIndex) in bracketData" 
          :key="roundIndex"
          class="bracket-round"
        >
          <h3>第 {{ roundIndex + 1 }} 轮</h3>
          <div class="bracket-matches">
            <div 
              v-for="match in round" 
              :key="match.id"
              class="bracket-match"
              :class="{ 'match-completed': match.winner }"
            >
              <div class="bracket-player" :class="{ 'winner': match.winner && match.player1 && match.winner.id === match.player1.id }">
                {{ match.player1 ? match.player1.name : '轮空' }}
                <span v-if="match.score1 !== undefined" class="score">{{ match.score1 }}</span>
              </div>
              <div class="bracket-player" :class="{ 'winner': match.winner && match.player2 && match.winner.id === match.player2.id }">
                {{ match.player2 ? match.player2.name : '轮空' }}
                <span v-if="match.score2 !== undefined" class="score">{{ match.score2 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    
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
          :title="`恭喜 ${champion.name} 获得冠军！`"
          sub-title="台球比赛冠军"
        >
          <template #extra>
            <el-descriptions title="冠军信息" :column="1" border>
              <el-descriptions-item label="姓名">{{ champion.name }}</el-descriptions-item>
              <el-descriptions-item label="编号">{{ champion.id }}</el-descriptions-item>
              <el-descriptions-item label="预赛小组">第 {{ champion.group }} 组</el-descriptions-item>
              <el-descriptions-item label="预赛得分">{{ champion.score }}</el-descriptions-item>
            </el-descriptions>
          </template>
        </el-result>
      </div>
    </el-card>
  </div>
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
.tournament-bracket {
  display: flex;
  overflow-x: auto;
  padding: 20px 0;
}

.bracket-round {
  flex: 1;
  min-width: 200px;
  margin-right: 40px;
}

.bracket-round h3 {
  text-align: center;
  margin-bottom: 20px;
}

.bracket-matches {
  display: flex;
  flex-direction: column;
}

.bracket-match {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f5f7fa;
}

.match-completed {
  background-color: #f0f9eb;
}

.bracket-player {
  padding: 8px;
  margin: 5px 0;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bracket-player.winner {
  background-color: #f0f9eb;
  color: #67c23a;
  font-weight: bold;
}

.score {
  font-weight: bold;
}

.champion-display {
  text-align: center;
  padding: 20px;
}
</style> 