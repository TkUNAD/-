<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePlayerStore } from '../stores/player'
import { useTournamentStore } from '../stores/tournament'
import type { Player } from '../stores/player'
import type { Match } from '../stores/tournament'

const playerStore = usePlayerStore()
const tournamentStore = useTournamentStore()

onMounted(() => {
  console.log('Preliminary page mounted')
  tournamentStore.loadFromLocalStorage()
})

// 获取当前比赛
const currentTournament = computed(() => {
  if (!tournamentStore.currentTournamentId) return null
  try {
    return tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
  } catch (error) {
    console.error('Error getting current tournament:', error)
    return null
  }
})

// 比赛状态
const preliminaryStarted = computed(() => currentTournament.value?.tournamentStarted || false)
const preliminaryFinished = computed(() => currentTournament.value?.preliminaryFinished || false)

// 分组信息
const groupedPlayers = computed(() => {
  try {
    if (!currentTournament.value || !currentTournament.value.players) return []
    
    const groups: Record<number, Player[]> = {}
    currentTournament.value.players.forEach(player => {
      if (player.group) {
        if (!groups[player.group]) {
          groups[player.group] = []
        }
        groups[player.group].push(player)
      }
    })
    
    return Object.entries(groups).map(([groupId, players]) => ({
      groupId: Number(groupId),
      players
    }))
  } catch (error) {
    console.error('Error getting grouped players:', error)
    return []
  }
})

// 开始预赛
const startPreliminary = () => {
  if (playerStore.groups.length === 0) {
    ElMessage.warning('请先在报名系统中完成分组')
    return
  }
  
  ElMessageBox.confirm('确定要开始预赛吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (!tournamentStore.currentTournamentId) {
      ElMessage.error('请先创建比赛')
      return
    }
    tournamentStore.initializePreliminaryMatches(tournamentStore.currentTournamentId)
    ElMessage.success('预赛已开始')
  }).catch(() => {})
}

// 获取小组内的比赛
const getGroupMatches = (groupId: number) => {
  if (!currentTournament.value) return []
  const groupPlayers = playerStore.getGroupPlayers(groupId)
  const playerIds = groupPlayers.map(p => p.id)
  
  return currentTournament.value.matches.filter((match: Match) => 
    match.round === 0 && 
    match.player1Id && playerIds.includes(match.player1Id) &&
    match.player2Id && playerIds.includes(match.player2Id)
  )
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
  
  if (!tournamentStore.currentTournamentId) {
    ElMessage.error('请先创建比赛')
    return
  }
  
  tournamentStore.updateMatchResult(tournamentStore.currentTournamentId, match.id, match.score1, match.score2)
  ElMessage.success('比赛结果已更新')
}

// 完成预赛
const finishPreliminary = () => {
  if (!currentTournament.value) {
    ElMessage.error('请先创建比赛')
    return
  }
  
  // 检查是否所有比赛都已完成
  const unfinishedMatches = currentTournament.value.matches.filter(
    (m: Match) => m.round === 0 && m.winnerId === undefined
  )
  
  if (unfinishedMatches.length > 0) {
    ElMessage.warning(`还有 ${unfinishedMatches.length} 场比赛未完成`)
    return
  }
  
  ElMessageBox.confirm('确定要结束预赛并生成晋级名单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (!tournamentStore.currentTournamentId) {
      ElMessage.error('请先创建比赛')
      return
    }
    const qualifiedPlayers = tournamentStore.getPreliminaryResults(tournamentStore.currentTournamentId)
    ElMessage.success(`预赛已结束，共有 ${qualifiedPlayers.length} 名选手晋级`)
  }).catch(() => {})
}

// 获取预赛结果
const preliminaryResults = computed(() => {
  if (!preliminaryFinished.value) return []
  
  // 按组获取选手及其得分
  const groups: {[key: number]: Player[]} = {}
  playerStore.players.forEach(player => {
    if (player.group) {
      if (!groups[player.group]) {
        groups[player.group] = []
      }
      groups[player.group].push({...player})
    }
  })
  
  // 每组按得分排序
  return Object.entries(groups).map(([groupId, players]) => {
    return {
      groupId: parseInt(groupId),
      players: players.sort((a, b) => {
        return (b.score || 0) - (a.score || 0)
      })
    }
  }).sort((a, b) => a.groupId - b.groupId)
})

// 获取晋级选手
const qualifiedPlayers = computed(() => {
  if (!preliminaryFinished.value) return []
  
  const results: Player[] = []
  
  preliminaryResults.value.forEach(group => {
    // 每组前两名晋级
    if (group.players.length > 0) results.push(group.players[0])
    if (group.players.length > 1) results.push(group.players[1])
  })
  
  return results
})
</script>

<template>
  <div class="preliminary-container">
    <!-- 预赛控制面板 -->
    <el-card class="control-card">
      <template #header>
        <div class="card-header">
          <h2>预赛控制面板</h2>
        </div>
      </template>
      
      <div class="control-buttons">
        <el-button 
          type="primary" 
          @click="startPreliminary" 
          :disabled="preliminaryStarted || playerStore.groups.length === 0"
        >
          开始预赛
        </el-button>
        
        <el-button 
          type="success" 
          @click="finishPreliminary" 
          :disabled="!preliminaryStarted || preliminaryFinished"
        >
          完成预赛
        </el-button>
      </div>
      
      <!-- 预赛状态 -->
      <el-descriptions border>
        <el-descriptions-item label="预赛状态">{{ preliminaryStarted ? '已开始' : '未开始' }}</el-descriptions-item>
        <el-descriptions-item label="分组数量">{{ playerStore.groups.length }}</el-descriptions-item>
        <el-descriptions-item label="参赛选手">{{ playerStore.players.length }}</el-descriptions-item>
        <el-descriptions-item label="预赛完成">{{ preliminaryFinished ? '是' : '否' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>
    
    <!-- 分组比赛管理 -->
    <div v-if="preliminaryStarted && !preliminaryFinished">
      <el-tabs type="border-card" class="group-tabs">
        <el-tab-pane
          v-for="group in groupedPlayers"
          :key="group.groupId"
          :label="`第${group.groupId}组`"
        >
          <h3>小组成员</h3>
          <el-table :data="group.players" style="width: 100%; margin-bottom: 20px">
            <el-table-column prop="id" label="编号" width="60"></el-table-column>
            <el-table-column prop="name" label="姓名" width="120"></el-table-column>
          </el-table>
          
          <h3>小组比赛</h3>
          <el-table :data="getGroupMatches(group.groupId)" style="width: 100%">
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
                {{ getPlayerById(scope.row.player2Id)?.name }}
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
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 预赛结果 -->
    <el-card v-if="preliminaryFinished" class="results-card">
      <template #header>
        <div class="card-header">
          <h2>预赛结果</h2>
        </div>
      </template>
      
      <el-tabs type="border-card">
        <el-tab-pane
          v-for="group in preliminaryResults"
          :key="group.groupId"
          :label="`第${group.groupId}组结果`"
        >
          <el-table :data="group.players" style="width: 100%">
            <el-table-column prop="id" label="编号" width="60"></el-table-column>
            <el-table-column prop="name" label="姓名" width="120"></el-table-column>
            <el-table-column prop="score" label="得分"></el-table-column>
            <el-table-column label="晋级状态">
              <template #default="scope">
                <el-tag 
                  :type="scope.$index < 2 ? 'success' : 'info'"
                >
                  {{ scope.$index < 2 ? '晋级' : '未晋级' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      
      <div class="qualified-players">
        <h3>晋级选手名单</h3>
        <el-table :data="qualifiedPlayers" style="width: 100%">
          <el-table-column prop="id" label="编号" width="60"></el-table-column>
          <el-table-column prop="name" label="姓名" width="120"></el-table-column>
          <el-table-column prop="group" label="小组"></el-table-column>
          <el-table-column prop="score" label="预赛得分"></el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.preliminary-container {
  max-width: 1200px;
  margin: 0 auto;
}

.control-card {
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

.group-tabs {
  margin-top: 20px;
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

.results-card {
  margin-top: 20px;
}

.qualified-players {
  margin-top: 20px;
}
</style> 