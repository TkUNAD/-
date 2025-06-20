<template>
  <div class="tournament-view-container">
    <div class="page-header">
      <h1>比赛详情</h1>
      <div v-if="tournament" class="tournament-info">
        <el-tag type="success">{{ tournament.name }}</el-tag>
        <el-tag type="info" style="margin-left: 10px">邀请码：{{ tournament.code }}</el-tag>
        <el-tag :type="getStatusType(tournament)" style="margin-left: 10px">
          {{ getStatusText(tournament) }}
        </el-tag>
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>
    
    <div v-else-if="!tournament" class="error-container">
      <el-result
        icon="error"
        title="比赛未找到"
        sub-title="请检查邀请码是否正确"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
        </template>
      </el-result>
    </div>
    
    <div v-else class="tournament-content">
      <!-- 参赛选手 -->
      <el-card class="section-card">
        <template #header>
          <div class="card-header">
            <h2>参赛选手</h2>
            <el-tag>共 {{ tournament.players.length }} 人</el-tag>
          </div>
        </template>
        
        <el-table :data="tournament.players" style="width: 100%" :stripe="true">
          <el-table-column prop="id" label="编号" width="80" />
          <el-table-column prop="name" label="姓名" />
          <el-table-column label="扑克牌">
            <template #default="scope">
              <div class="card-display">
                <span :class="['card-suit', getSuitClass(scope.row.cardSuit)]">
                  {{ getSuitIcon(scope.row.cardSuit) }}
                </span>
                <span class="card-value">{{ getCardValue(scope.row.cardValue) }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="group" label="分组">
            <template #default="scope">
              <el-tag v-if="scope.row.group" type="success">
                第 {{ scope.row.group }} 组
              </el-tag>
              <span v-else>未分组</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
      
      <!-- 分组结果 -->
      <el-card class="section-card" v-if="hasGroups">
        <template #header>
          <div class="card-header">
            <h2>分组结果</h2>
          </div>
        </template>
        
        <el-tabs type="border-card">
          <el-tab-pane 
            v-for="(group, index) in groupedPlayers" 
            :key="index"
            :label="`第${index + 1}组`"
          >
            <el-table :data="group" style="width: 100%" :stripe="true">
              <el-table-column prop="id" label="编号" width="80" />
              <el-table-column prop="name" label="姓名" />
              <el-table-column label="扑克牌">
                <template #default="scope">
                  <div class="card-display">
                    <span :class="['card-suit', getSuitClass(scope.row.cardSuit)]">
                      {{ getSuitIcon(scope.row.cardSuit) }}
                    </span>
                    <span class="card-value">{{ getCardValue(scope.row.cardValue) }}</span>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-card>
      
      <!-- 比赛进程 -->
      <el-card class="section-card" v-if="tournament.matches.length > 0">
        <template #header>
          <div class="card-header">
            <h2>比赛进程</h2>
          </div>
        </template>
        
        <el-tabs type="border-card">
          <el-tab-pane label="预赛">
            <el-table :data="preliminaryMatches" style="width: 100%" :stripe="true">
              <el-table-column label="选手1">
                <template #default="scope">
                  {{ getPlayerName(scope.row.player1Id) }}
                </template>
              </el-table-column>
              <el-table-column label="比分">
                <template #default="scope">
                  <span v-if="scope.row.score1 !== undefined && scope.row.score2 !== undefined">
                    {{ scope.row.score1 }} : {{ scope.row.score2 }}
                  </span>
                  <span v-else>未完成</span>
                </template>
              </el-table-column>
              <el-table-column label="选手2">
                <template #default="scope">
                  {{ getPlayerName(scope.row.player2Id) }}
                </template>
              </el-table-column>
              <el-table-column label="胜者">
                <template #default="scope">
                  <el-tag v-if="scope.row.winnerId" type="success">
                    {{ getPlayerName(scope.row.winnerId) }}
                  </el-tag>
                  <span v-else>-</span>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          
          <el-tab-pane label="淘汰赛" v-if="tournamentMatches.length > 0">
            <el-table :data="tournamentMatches" style="width: 100%" :stripe="true">
              <el-table-column label="轮次">
                <template #default="scope">
                  {{ getRoundName(scope.row.round) }}
                </template>
              </el-table-column>
              <el-table-column label="选手1">
                <template #default="scope">
                  {{ getPlayerName(scope.row.player1Id) }}
                </template>
              </el-table-column>
              <el-table-column label="比分">
                <template #default="scope">
                  <span v-if="scope.row.score1 !== undefined && scope.row.score2 !== undefined">
                    {{ scope.row.score1 }} : {{ scope.row.score2 }}
                  </span>
                  <span v-else>未完成</span>
                </template>
              </el-table-column>
              <el-table-column label="选手2">
                <template #default="scope">
                  {{ getPlayerName(scope.row.player2Id) }}
                </template>
              </el-table-column>
              <el-table-column label="胜者">
                <template #default="scope">
                  <el-tag v-if="scope.row.winnerId" type="success">
                    {{ getPlayerName(scope.row.winnerId) }}
                  </el-tag>
                  <span v-else>-</span>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-card>
      
      <!-- 冠军展示 -->
      <el-card class="section-card" v-if="champion">
        <template #header>
          <div class="card-header">
            <h2>比赛冠军</h2>
          </div>
        </template>
        
        <div class="champion-card">
          <div class="champion-trophy">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="champion-info">
            <div class="champion-name">{{ champion.name }}</div>
            <div class="champion-title">台球比赛冠军</div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTournamentStore } from '../stores/tournament'
import { Trophy } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { Tournament } from '../stores/tournament'

const route = useRoute()
const router = useRouter()
const tournamentStore = useTournamentStore()

const loading = ref(true)
const tournament = ref<Tournament | null>(null)

onMounted(() => {
  const code = route.params.code as string
  if (!code) {
    ElMessage.error('邀请码不能为空')
    router.push('/')
    return
  }
  
  // 查找比赛
  const foundTournament = tournamentStore.getTournamentByCode(code)
  tournament.value = foundTournament || null
  loading.value = false
})

// 获取分组后的选手
const groupedPlayers = computed(() => {
  if (!tournament.value || !tournament.value.players.length) return []
  
  const groups: {[key: number]: any[]} = {}
  tournament.value.players.forEach(player => {
    if (player.group) {
      if (!groups[player.group]) {
        groups[player.group] = []
      }
      groups[player.group].push(player)
    }
  })
  
  return Object.values(groups)
})

const hasGroups = computed(() => {
  return groupedPlayers.value.length > 0
})

// 获取预赛比赛
const preliminaryMatches = computed(() => {
  if (!tournament.value) return []
  return tournament.value.matches.filter(m => m.round === 0)
})

// 获取淘汰赛比赛
const tournamentMatches = computed(() => {
  if (!tournament.value) return []
  return tournament.value.matches.filter(m => m.round > 0)
})

// 获取冠军
const champion = computed(() => {
  if (!tournament.value) return null
  
  const finalMatch = tournament.value.matches.find(m => {
    const roundMatches = tournament.value!.matches.filter(rm => rm.round === m.round)
    return m.round > 0 && roundMatches.length === 1 && m.winnerId
  })
  
  if (finalMatch && finalMatch.winnerId) {
    return tournament.value.players.find(p => p.id === finalMatch.winnerId)
  }
  
  return null
})

// 辅助函数
function getPlayerName(id?: number) {
  if (!id || !tournament.value) return '-'
  const player = tournament.value.players.find(p => p.id === id)
  return player ? player.name : '-'
}

function getSuitIcon(suit: string) {
  switch(suit) {
    case 'spade': return '♠'
    case 'heart': return '♥'
    case 'club': return '♣'
    case 'diamond': return '♦'
    default: return ''
  }
}

function getSuitClass(suit: string) {
  return {
    'text-black': suit === 'spade' || suit === 'club',
    'text-red': suit === 'heart' || suit === 'diamond'
  }
}

function getCardValue(value: number) {
  if (value === 1) return 'A'
  if (value === 11) return 'J'
  if (value === 12) return 'Q'
  if (value === 13) return 'K'
  return value.toString()
}

function getRoundName(round: number) {
  if (round === 1) return '第一轮'
  if (round === 2) return '第二轮'
  if (round === 3) return '四分之一决赛'
  if (round === 4) return '半决赛'
  if (round === 5) return '决赛'
  return `第${round}轮`
}

function getStatusText(t: Tournament) {
  if (t.preliminaryFinished) return '已完成'
  if (t.tournamentStarted) return '进行中'
  return '未开始'
}

function getStatusType(t: Tournament) {
  if (t.preliminaryFinished) return 'success'
  if (t.tournamentStarted) return 'warning'
  return 'info'
}
</script>

<style scoped>
.tournament-view-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px 10px;
}

.page-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.page-header h1 {
  margin: 0 0 10px 0;
  font-size: 24px;
}

.tournament-info {
  margin-top: 10px;
}

.loading-container, .error-container {
  padding: 40px 0;
}

.section-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
}

.text-red {
  color: #f56c6c;
}

.text-black {
  color: #333;
}

.card-display {
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-suit {
  font-size: 1.2rem;
  margin-right: 5px;
}

.card-value {
  font-weight: 500;
}

/* 冠军样式 */
.champion-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.champion-trophy {
  font-size: 60px;
  color: #e6a23c;
  margin-bottom: 20px;
}

.champion-name {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 5px;
}

.champion-title {
  font-size: 16px;
  color: #909399;
}
</style> 