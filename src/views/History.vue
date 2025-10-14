<template>
  <div class="history-container">
    <h2>历史比赛</h2>
    <el-table :data="tournaments" style="width: 100%" v-if="tournaments.length">
      <el-table-column prop="name" label="比赛名称" width="180" />
      <el-table-column prop="createdAt" label="创建时间" width="180" />
      <el-table-column prop="code" label="邀请码" width="120" />
      <el-table-column label="参赛选手">
        <template #default="scope">
          <span v-for="p in scope.row.players" :key="p.id">{{ p.name }} </span>
        </template>
      </el-table-column>
      <el-table-column label="比赛状态">
        <template #default="scope">
          <el-tag v-if="scope.row.tournamentStarted && !scope.row.preliminaryFinished">进行中</el-tag>
          <el-tag type="success" v-else-if="scope.row.preliminaryFinished">已完成</el-tag>
          <el-tag type="info" v-else>未开始</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button size="small" @click="viewDetail(scope.row.id)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div v-else>暂无历史比赛</div>

    <el-dialog v-model="showDetail" title="比赛详情" width="60%">
      <div v-if="currentTournament">
        <div>比赛名称：{{ currentTournament.name }}</div>
        <div>创建时间：{{ currentTournament.createdAt }}</div>
        <div>邀请码：{{ currentTournament.code }}</div>
        <div>参赛选手：
          <span v-for="p in currentTournament.players" :key="p.id">{{ p.name }} </span>
        </div>
        <div style="margin-top: 10px;">对阵信息：</div>
        <el-table :data="currentTournament.matches" size="small">
          <el-table-column label="轮次" prop="round" width="60" />
          <el-table-column label="选手1">
            <template #default="scope">
              {{ getPlayerName(scope.row.player1Id) }}
            </template>
          </el-table-column>
          <el-table-column label="选手2">
            <template #default="scope">
              {{ getPlayerName(scope.row.player2Id) }}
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
          <el-table-column label="胜者">
            <template #default="scope">
              {{ getPlayerName(scope.row.winnerId) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTournamentStore } from '../stores/tournament'
import type { Tournament } from '../stores/tournament'

const tournamentStore = useTournamentStore()
const tournaments = computed(() => tournamentStore.tournaments)

onMounted(() => {
  console.log('History page mounted', tournaments.value)
  tournamentStore.loadFromLocalStorage()
})

const showDetail = ref(false)
const currentTournament = ref<Tournament | null>(null)

function viewDetail(id: number) {
  currentTournament.value = tournamentStore.getTournamentById(id) || null
  showDetail.value = true
}

function getPlayerName(id?: number) {
  if (!id || !currentTournament.value) return ''
  const p = currentTournament.value.players.find(p => p.id === id)
  return p ? p.name : ''
}
</script>

<style scoped>
.history-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 30px 10px;
}
</style> 