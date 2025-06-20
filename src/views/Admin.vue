<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '../stores/user'
import { useTournamentStore } from '../stores/tournament'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Setting, Delete, Edit, Plus, Trophy, UserFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { generateTestPlayers } from '../utils/generateTestData'

const userStore = useUserStore()
const tournamentStore = useTournamentStore()
const router = useRouter()

// 确保用户已登录且是管理员
if (!userStore.isLoggedIn || !userStore.isAdmin) {
  router.push('/login')
}

// 获取所有比赛
const tournaments = computed(() => tournamentStore.tournaments)

// 创建比赛对话框
const createDialogVisible = ref(false)
const newTournamentName = ref('')

// 创建新比赛
const createTournament = () => {
  if (newTournamentName.value.trim()) {
    const tournament = tournamentStore.createTournament(newTournamentName.value.trim())
    ElMessage.success(`比赛 "${tournament.name}" 创建成功，邀请码：${tournament.code}`)
    createDialogVisible.value = false
    newTournamentName.value = ''
  } else {
    ElMessage.warning('请输入比赛名称')
  }
}

// 删除比赛
const deleteTournament = (id: number) => {
  ElMessageBox.confirm('确定要删除该比赛吗？此操作不可恢复！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = tournamentStore.tournaments.findIndex(t => t.id === id)
    if (index !== -1) {
      tournamentStore.tournaments.splice(index, 1)
      tournamentStore.saveToLocalStorage()
      
      // 如果删除的是当前比赛，清除当前比赛ID
      if (tournamentStore.currentTournamentId === id) {
        tournamentStore.currentTournamentId = null
      }
      
      ElMessage.success('比赛已删除')
    }
  }).catch(() => {})
}

// 选择比赛
const selectTournament = (id: number) => {
  tournamentStore.setCurrentTournament(id)
  ElMessage.success('已选择当前比赛')
}

// 管理比赛
const manageTournament = (id: number, type: string) => {
  tournamentStore.setCurrentTournament(id)
  router.push(`/${type}`)
}

// 测试数据相关
const testPlayerCount = ref(100)
const generateTestPlayerDialogVisible = ref(false)
const testDataLoading = ref(false)
const testDataProgress = ref(0)

const addTestPlayers = (tournamentId: number) => {
  tournamentStore.setCurrentTournament(tournamentId)
  generateTestPlayerDialogVisible.value = true
  testDataProgress.value = 0
}

const confirmAddTestPlayers = () => {
  if (testPlayerCount.value > 0) {
    testDataLoading.value = true
    
    // 使用进度回调函数
    generateTestPlayers(
      testPlayerCount.value,
      undefined,
      (current, total) => {
        testDataProgress.value = Math.floor((current / total) * 100)
      }
    )
    .then((count) => {
      ElMessage.success(`成功添加 ${count} 名测试选手`)
      generateTestPlayerDialogVisible.value = false
      testDataLoading.value = false
    })
    .catch((error) => {
      ElMessage.error(`添加测试选手失败: ${error.message}`)
      console.error(error)
      testDataLoading.value = false
    })
  } else {
    ElMessage.warning('请输入有效的选手数量')
  }
}
</script>

<template>
  <div class="admin-container">
    <div class="admin-header">
      <h1>
        <el-icon class="header-icon"><Setting /></el-icon>
        管理员控制面板
      </h1>
      <p class="admin-description">管理比赛、选手和系统设置</p>
    </div>
    
    <el-card class="admin-card">
      <template #header>
        <div class="card-header">
          <h2>比赛管理</h2>
          <el-button type="primary" :icon="Plus" @click="createDialogVisible = true">
            创建比赛
          </el-button>
        </div>
      </template>
      
      <el-table :data="tournaments" style="width: 100%" border stripe>
        <el-table-column prop="id" label="ID" width="60"></el-table-column>
        <el-table-column prop="name" label="比赛名称"></el-table-column>
        <el-table-column prop="code" label="邀请码" width="100"></el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="scope">
            {{ new Date(scope.row.createdAt).toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="players" label="选手数量" width="100">
          <template #default="scope">
            {{ scope.row.players.length }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.tournamentStarted && scope.row.preliminaryFinished" type="success">
              正赛阶段
            </el-tag>
            <el-tag v-else-if="scope.row.tournamentStarted" type="warning">
              预赛阶段
            </el-tag>
            <el-tag v-else type="info">
              报名阶段
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前比赛" width="100">
          <template #default="scope">
            <el-tag v-if="tournamentStore.currentTournamentId === scope.row.id" type="success">
              当前选中
            </el-tag>
            <el-button 
              v-else 
              type="primary" 
              size="small" 
              plain
              @click="selectTournament(scope.row.id)"
            >
              选择
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              :icon="Plus"
              @click="manageTournament(scope.row.id, 'registration')"
              title="管理选手"
            >
              选手
            </el-button>
            <el-button 
              type="warning" 
              size="small" 
              :icon="Trophy"
              @click="manageTournament(scope.row.id, 'preliminary')"
              :disabled="!scope.row.players.length"
              title="预赛管理"
            >
              预赛
            </el-button>
            <el-button 
              type="success" 
              size="small" 
              :icon="Trophy"
              @click="manageTournament(scope.row.id, 'tournament')"
              :disabled="!scope.row.preliminaryFinished"
              title="正赛管理"
            >
              正赛
            </el-button>
            <el-button 
              type="info" 
              size="small" 
              :icon="UserFilled"
              @click="addTestPlayers(scope.row.id)"
              title="添加测试选手"
            >
              测试数据
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              :icon="Delete"
              @click="deleteTournament(scope.row.id)"
              title="删除比赛"
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty description="暂无比赛" v-if="tournaments.length === 0"></el-empty>
    </el-card>
    
    <!-- 创建比赛对话框 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建新比赛"
      width="400px"
    >
      <el-form>
        <el-form-item label="比赛名称">
          <el-input 
            v-model="newTournamentName" 
            placeholder="请输入比赛名称"
            maxlength="30"
            show-word-limit
          ></el-input>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="createTournament">创建</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 添加测试选手对话框 -->
    <el-dialog
      v-model="generateTestPlayerDialogVisible"
      title="添加测试选手"
      width="400px"
      :close-on-click-modal="!testDataLoading"
      :close-on-press-escape="!testDataLoading"
      :show-close="!testDataLoading"
    >
      <el-form>
        <el-form-item label="选手数量">
          <el-input-number 
            v-model="testPlayerCount" 
            :min="1" 
            :max="200"
            controls-position="right"
            :disabled="testDataLoading"
          ></el-input-number>
          <div class="dialog-tip">
            将随机生成姓名、年龄、联系方式和扑克牌，不会与现有选手重复
          </div>
        </el-form-item>
        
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
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            @click="generateTestPlayerDialogVisible = false"
            :disabled="testDataLoading"
          >
            取消
          </el-button>
          <el-button 
            type="primary" 
            @click="confirmAddTestPlayers"
            :loading="testDataLoading"
            :disabled="testDataLoading"
          >
            确定添加
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.admin-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
}

.admin-header h1 {
  display: flex;
  align-items: center;
  font-size: 1.8rem;
  margin: 0 0 10px 0;
  color: var(--text-color);
}

.header-icon {
  margin-right: 10px;
  font-size: 1.5rem;
  color: var(--primary-color);
}

.admin-description {
  color: var(--text-color-secondary);
  font-size: 1rem;
  margin: 0;
}

.admin-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 1.2rem;
}

.dialog-tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}

.progress-container {
  margin-top: 20px;
  text-align: center;
}

.progress-text {
  margin-top: 10px;
  color: #606266;
  font-size: 14px;
}
</style> 