<template>
  <div class="dynamic-bracket-container">
    <!-- 预赛对阵图 -->
    <div v-if="showPreliminaryBracket" class="preliminary-bracket">
      <div class="bracket-header">
        <h2>预赛对阵图</h2>
        <el-tag type="warning">预赛进行中</el-tag>
      </div>
      <div class="preliminary-content">
        <!-- 分组排名 -->
        <el-card class="section-card">
          <template #header>
            <div class="card-header">
              <h3>分组排名</h3>
              <el-tag type="info">每组前2名晋级正赛</el-tag>
            </div>
          </template>
          <el-tabs type="border-card">
            <el-tab-pane 
              v-for="(group, index) in groupedPlayers" 
              :key="index"
              :label="`第${index + 1}组`"
            >
              <el-table :data="group.players" style="width: 100%" :stripe="true">
                <el-table-column type="index" label="排名" width="80" />
                <el-table-column prop="name" label="选手姓名" />
                <el-table-column label="当前得分" width="120">
                  <template #default="scope">
                    <el-tag :type="getScoreType(scope.row.id)">
                      {{ getPlayerScore(scope.row.id) }} 分
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="晋级状态" width="120">
                  <template #default="scope">
                    <el-tag v-if="scope.$index < 2" type="success">已晋级</el-tag>
                    <el-tag v-else type="info">未晋级</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </el-card>
        
        <!-- 预赛比赛记录 -->
        <el-card class="section-card" v-if="preliminaryMatches.length > 0">
          <template #header>
            <div class="card-header">
              <h3>预赛比赛记录</h3>
            </div>
          </template>
          <el-table :data="preliminaryMatches" style="width: 100%" :stripe="true">
            <el-table-column label="选手1">
              <template #default="scope">
                {{ getPlayerName(scope.row.player1Id) }}
              </template>
            </el-table-column>
            <el-table-column label="比分" width="120">
              <template #default="scope">
                <span v-if="scope.row.score1 !== undefined && scope.row.score2 !== undefined">
                  {{ scope.row.score1 }} : {{ scope.row.score2 }}
                </span>
                <el-tag v-else type="warning">未完成</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="选手2">
              <template #default="scope">
                {{ getPlayerName(scope.row.player2Id) }}
              </template>
            </el-table-column>
            <el-table-column label="胜者" width="120">
              <template #default="scope">
                <el-tag v-if="scope.row.winnerId" type="success">
                  {{ getPlayerName(scope.row.winnerId) }}
                </el-tag>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
    
    <!-- 正赛对阵图 -->
    <div v-else-if="showTournamentBracket" class="tournament-bracket">
      <div class="bracket-header">
        <h2>正赛对阵图</h2>
        <el-tag type="success">正赛进行中</el-tag>
      </div>
      <TournamentBracket />
    </div>
    
    <!-- 没有比赛数据 -->
    <div v-else class="no-data">
      <el-empty description="暂无比赛数据">
        <el-button type="primary" @click="$router.push('/registration')">
          创建新比赛
        </el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useTournamentStore } from '../stores/tournament'
import { usePlayerStore } from '../stores/player'
import TournamentBracket from './TournamentBracket.vue'

const tournamentStore = useTournamentStore()
const playerStore = usePlayerStore()

// 当前比赛
const currentTournament = computed(() => {
  if (!tournamentStore.currentTournamentId) return null
  return tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
})

// 比赛状态
const isPreliminary = computed(() => {
  return currentTournament.value?.tournamentStarted && !currentTournament.value?.preliminaryFinished
})

const isTournament = computed(() => {
  return currentTournament.value?.preliminaryFinished && currentTournament.value?.currentRound > 0
})

// 显示预赛对阵图
const showPreliminaryBracket = computed(() => {
  return isPreliminary.value
})

// 显示正赛对阵图
const showTournamentBracket = computed(() => {
  return isTournament.value
})

// 分组信息
const groupedPlayers = computed(() => {
  if (!currentTournament.value || !currentTournament.value.players) return []
  
  const groups: Record<number, any[]> = {}
  currentTournament.value.players.forEach(player => {
    if (player.group) {
      if (!groups[player.group]) {
        groups[player.group] = []
      }
      groups[player.group].push(player)
    }
  })
  
  // 按得分排序
  return Object.entries(groups).map(([groupId, players]) => ({
    groupId: Number(groupId),
    players: players.sort((a, b) => {
      const scoreA = getPlayerScore(a.id)
      const scoreB = getPlayerScore(b.id)
      return scoreB - scoreA
    })
  }))
})

// 预赛比赛列表
const preliminaryMatches = computed(() => {
  if (!currentTournament.value) return []
  return currentTournament.value.matches.filter(match => match.round === 0)
})

// 获取选手姓名
const getPlayerName = (playerId?: number) => {
  if (!currentTournament.value || !playerId) return '未知选手'
  const player = currentTournament.value.players.find(p => p.id === playerId)
  return player ? player.name : '未知选手'
}

// 获取选手得分
const getPlayerScore = (playerId: number) => {
  if (!currentTournament.value) return 0
  
  let score = 0
  currentTournament.value.matches.forEach(match => {
    if (match.round === 0 && match.winnerId) {
      if (match.player1Id === playerId && match.winnerId === playerId) {
        score += 1
      } else if (match.player2Id === playerId && match.winnerId === playerId) {
        score += 1
      }
    }
  })
  
  return score
}

// 获取得分标签类型
const getScoreType = (playerId: number) => {
  const score = getPlayerScore(playerId)
  if (score >= 3) return 'success'
  if (score >= 2) return 'warning'
  return 'info'
}

// 获取排名类型
const getRankType = (index: number) => {
  if (index === 0) return 'success' // 第一名
  if (index === 1) return 'warning' // 第二名
  return 'info'
}

onMounted(() => {
  tournamentStore.loadFromLocalStorage()
  playerStore.loadFromLocalStorage()
})
</script>

<style scoped>
.dynamic-bracket-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.bracket-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.bracket-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.preliminary-content {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.section-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.tournament-bracket {
  width: 100%;
}
</style>

