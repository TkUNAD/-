<script setup lang="ts">
import { usePlayerStore } from '../stores/player'
import { useTournamentStore } from '../stores/tournament'
import { computed, ref, onMounted } from 'vue'
import { HomeFilled, UserFilled, List, Trophy, ArrowRight, Histogram, DataAnalysis, View } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const playerStore = usePlayerStore()
const tournamentStore = useTournamentStore()
const router = useRouter()

onMounted(() => {
  console.log('Home page mounted')
  // 确保数据已加载
  tournamentStore.loadFromLocalStorage()
})

const currentTournament = computed(() => {
  try {
    if (!tournamentStore.currentTournamentId) return null
    return tournamentStore.getTournamentById(tournamentStore.currentTournamentId)
  } catch (error) {
    console.error('Error getting current tournament:', error)
    return null
  }
})

const systemStatus = computed(() => {
  try {
    return {
      playerCount: currentTournament.value?.players?.length || 0,
      hasGroups: currentTournament.value?.players?.some(p => p.group) || false,
      preliminaryStarted: currentTournament.value?.tournamentStarted || false,
      preliminaryFinished: currentTournament.value?.preliminaryFinished || false,
      tournamentStarted: (currentTournament.value?.currentRound || 0) > 0,
      champion: currentTournament.value ? tournamentStore.getChampion(currentTournament.value.players) : null
    }
  } catch (error) {
    console.error('Error getting system status:', error)
    return {
      playerCount: 0,
      hasGroups: false,
      preliminaryStarted: false,
      preliminaryFinished: false,
      tournamentStarted: false,
      champion: null
    }
  }
})

const showCreateDialog = ref(false)
const newTournamentName = ref('')
const createdCode = ref('')
const showCodeDialog = ref(false)
const showViewDialog = ref(false)
const viewTournamentCode = ref('')

function handleCreateTournament() {
  if (!newTournamentName.value) {
    ElMessage.warning('请输入比赛名称')
    return
  }
  const t = tournamentStore.createTournament(newTournamentName.value)
  createdCode.value = t.code
  showCreateDialog.value = false
  showCodeDialog.value = true
  newTournamentName.value = ''
}

function gotoHistory() {
  router.push('/history')
}

function handleViewTournament() {
  if (!viewTournamentCode.value || viewTournamentCode.value.length !== 6) {
    ElMessage.warning('请输入6位邀请码')
    return
  }
  
  const tournament = tournamentStore.getTournamentByCode(viewTournamentCode.value)
  if (!tournament) {
    ElMessage.error('邀请码无效或比赛不存在')
    return
  }
  
  router.push(`/tournament-view/${viewTournamentCode.value}`)
  showViewDialog.value = false
  viewTournamentCode.value = ''
}

// 模块数据
const modules = computed(() => {
  const status = systemStatus.value
  return [
    {
      title: '报名系统',
      icon: UserFilled,
      description: '选手报名及扑克牌抽取分组功能',
      path: '/registration',
      color: '#1976d2',
      status: status.playerCount > 0 ? `已报名 ${status.playerCount} 人` : '未开始报名'
    },
    {
      title: '预赛系统',
      icon: Histogram,
      description: '小组循环赛管理及结果统计',
      path: '/preliminary',
      color: '#e6a23c',
      status: status.preliminaryFinished ? '已完成' : 
             status.preliminaryStarted ? '进行中' : '未开始'
    },
    {
      title: '正赛系统',
      icon: Trophy,
      description: '淘汰赛对阵图及比赛管理',
      path: '/tournament',
      color: '#67c23a',
      status: status.champion ? '已完成' : 
             status.tournamentStarted ? '进行中' : '未开始'
    }
  ]
})
</script>

<template>
  <div class="home-container">
    <!-- 顶部横幅 -->
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">台球比赛管理系统</h1>
        <p class="hero-subtitle">专业、高效、简洁的比赛管理解决方案</p>
        <div class="hero-actions">
          <el-button type="primary" size="large" @click="$router.push('/registration')">
            开始使用
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
          <el-button type="success" size="large" style="margin-left: 16px;" @click="showCreateDialog = true">
            新建比赛
          </el-button>
          <el-button type="info" size="large" style="margin-left: 16px;" @click="gotoHistory">
            历史比赛
          </el-button>
          <el-button type="warning" size="large" style="margin-left: 16px;" @click="$router.push('/join-by-code')">
            邀请码报名
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 新建比赛弹窗 -->
    <el-dialog v-model="showCreateDialog" title="新建比赛" width="400px">
      <el-input v-model="newTournamentName" placeholder="请输入比赛名称" />
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreateTournament">创建</el-button>
      </template>
    </el-dialog>
    <!-- 显示邀请码弹窗 -->
    <el-dialog v-model="showCodeDialog" title="比赛邀请码" width="300px" :show-close="false">
      <div style="text-align:center;font-size:2rem;letter-spacing:4px;">{{ createdCode }}</div>
      <div style="margin-top:10px;text-align:center;">选手可通过此邀请码报名参赛</div>
      <template #footer>
        <el-button type="primary" @click="showCodeDialog = false">知道了</el-button>
      </template>
    </el-dialog>
    
    <!-- 查看比赛弹窗 -->
    <el-dialog v-model="showViewDialog" title="查看比赛" width="400px">
      <el-input v-model="viewTournamentCode" placeholder="请输入6位邀请码" maxlength="6" />
      <template #footer>
        <el-button @click="showViewDialog = false">取消</el-button>
        <el-button type="primary" @click="handleViewTournament">查看</el-button>
      </template>
    </el-dialog>
    
    <!-- 系统状态卡片 -->
    <div class="status-section">
      <div class="status-container">
        <div class="status-item" :class="{'status-active': systemStatus.playerCount > 0}">
          <div class="status-icon">
            <el-icon><UserFilled /></el-icon>
          </div>
          <div class="status-text">
            <div class="status-label">选手</div>
            <div class="status-value">{{ systemStatus.playerCount }} 人</div>
          </div>
        </div>
        
        <div class="status-item" :class="{'status-active': systemStatus.hasGroups}">
          <div class="status-icon">
            <el-icon><DataAnalysis /></el-icon>
          </div>
          <div class="status-text">
            <div class="status-label">分组</div>
            <div class="status-value">{{ systemStatus.hasGroups ? '已完成' : '未分组' }}</div>
          </div>
        </div>
        
        <div class="status-item" :class="{'status-active': systemStatus.preliminaryStarted, 'status-completed': systemStatus.preliminaryFinished}">
          <div class="status-icon">
            <el-icon><Histogram /></el-icon>
          </div>
          <div class="status-text">
            <div class="status-label">预赛</div>
            <div class="status-value">
              {{ systemStatus.preliminaryFinished ? '已完成' : systemStatus.preliminaryStarted ? '进行中' : '未开始' }}
            </div>
          </div>
        </div>
        
        <div class="status-item" :class="{'status-active': systemStatus.tournamentStarted, 'status-completed': systemStatus.champion}">
          <div class="status-icon">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="status-text">
            <div class="status-label">正赛</div>
            <div class="status-value">
              {{ systemStatus.champion ? '已完成' : systemStatus.tournamentStarted ? '进行中' : '未开始' }}
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 功能模块卡片 -->
    <div class="modules-section">
      <div class="section-title">系统功能</div>
      <div class="modules-grid">
        <div 
          v-for="(module, index) in modules" 
          :key="index"
          class="module-card"
          @click="$router.push(module.path)"
          :style="{'--module-color': module.color}"
        >
          <div class="module-icon">
            <el-icon><component :is="module.icon" /></el-icon>
          </div>
          <div class="module-content">
            <h3 class="module-title">{{ module.title }}</h3>
            <p class="module-description">{{ module.description }}</p>
            <div class="module-status">
              <el-tag size="small" :type="module.status.includes('未开始') ? 'info' : module.status.includes('进行中') ? 'warning' : 'success'">
                {{ module.status }}
              </el-tag>
            </div>
          </div>
          <div class="module-action">
            <el-button text :icon="ArrowRight">进入</el-button>
          </div>
        </div>
        
        <!-- 邀请码查看比赛 -->
        <div 
          class="module-card"
          @click="showViewDialog = true"
          style="--module-color: #409EFF"
        >
          <div class="module-icon">
            <el-icon><View /></el-icon>
          </div>
          <div class="module-content">
            <h3 class="module-title">查看比赛</h3>
            <p class="module-description">输入邀请码查看比赛详情、比分和结果</p>
            <div class="module-status">
              <el-tag size="small" type="info">无需登录</el-tag>
            </div>
          </div>
          <div class="module-action">
            <el-button text :icon="ArrowRight">进入</el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 冠军展示 -->
    <div v-if="systemStatus.champion" class="champion-section">
      <div class="section-title">比赛冠军</div>
      <div class="champion-card">
        <div class="champion-trophy">
          <el-icon><Trophy /></el-icon>
        </div>
        <div class="champion-info">
          <div class="champion-name">{{ systemStatus.champion.name }}</div>
          <div class="champion-title">台球比赛冠军</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
}

/* 顶部横幅 */
.hero-section {
  position: relative;
  height: 300px;
  background: linear-gradient(135deg, #1976d2, #2196f3);
  border-radius: 12px;
  margin-bottom: 30px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.hero-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="rgba(255,255,255,0.05)"/></svg>');
  background-size: 150px;
  opacity: 0.3;
}

.hero-content {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  text-align: center;
  padding: 0 20px;
  color: white;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 10px;
  letter-spacing: 1px;
}

.hero-subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0 0 30px;
}

.hero-actions {
  margin-top: 20px;
}

/* 状态部分 */
.status-section {
  margin-bottom: 30px;
}

.status-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.status-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.status-active {
  border-left: 3px solid #2196f3;
}

.status-completed {
  border-left: 3px solid #67c23a;
}

.status-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #f2f6fc;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: #909399;
  font-size: 24px;
}

.status-active .status-icon {
  background-color: #ecf5ff;
  color: #409eff;
}

.status-completed .status-icon {
  background-color: #f0f9eb;
  color: #67c23a;
}

.status-text {
  flex: 1;
}

.status-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}

.status-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

/* 模块部分 */
.modules-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 20px;
  color: #303133;
  position: relative;
  padding-left: 15px;
}

.section-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 5px;
  height: 20px;
  background-color: #409eff;
  border-radius: 3px;
}

.modules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.module-card {
  position: relative;
  display: flex;
  background-color: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: pointer;
  overflow: hidden;
  --module-color: #409eff;
}

.module-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.module-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 5px;
  height: 100%;
  background-color: var(--module-color);
}

.module-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: rgba(64, 158, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  color: var(--module-color);
  font-size: 24px;
}

.module-content {
  flex: 1;
}

.module-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 10px;
  color: #303133;
}

.module-description {
  font-size: 14px;
  color: #606266;
  margin: 0 0 15px;
}

.module-status {
  margin-top: 10px;
}

.module-action {
  align-self: flex-end;
  margin-top: 10px;
}

/* 冠军部分 */
.champion-section {
  margin-bottom: 30px;
}

.champion-card {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  background-color: white;
  border-radius: 10px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  text-align: center;
}

.champion-trophy {
  font-size: 60px;
  color: #e6a23c;
  margin-bottom: 20px;
}

.champion-name {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 5px;
}

.champion-title {
  font-size: 16px;
  color: #909399;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .hero-section {
    height: 250px;
  }
  
  .hero-title {
    font-size: 2rem;
  }
  
  .modules-grid {
    grid-template-columns: 1fr;
  }
}
</style> 