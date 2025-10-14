<template>
  <div class="join-container">
    <h2>邀请码报名</h2>
    <el-input v-model="code" maxlength="6" placeholder="请输入6位邀请码" style="width:220px" />
    <el-button type="primary" @click="handleJoin" style="margin-left:10px">进入报名</el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTournamentStore } from '../stores/tournament'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const code = ref('')
const tournamentStore = useTournamentStore()
const router = useRouter()

onMounted(() => {
  console.log('JoinByCode page mounted')
})

function handleJoin() {
  if (code.value.length !== 6) {
    ElMessage.warning('请输入6位邀请码')
    return
  }
  const t = tournamentStore.getTournamentByCode(code.value)
  if (!t) {
    ElMessage.error('邀请码无效或比赛不存在')
    return
  }
  tournamentStore.setCurrentTournament(t.id)
  router.push('/registration')
}
</script>

<style scoped>
.join-container {
  max-width: 400px;
  margin: 80px auto;
  padding: 40px 20px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.08);
  text-align: center;
}
</style> 