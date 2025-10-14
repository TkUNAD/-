<script setup lang="ts">
import { HomeFilled, UserFilled, List, Trophy, Histogram, Document, Menu as IconMenu, Lock, Unlock, Key } from '@element-plus/icons-vue'
import { onMounted, ref, computed, watch } from 'vue'
import { useTournamentStore } from './stores/tournament'
import { useUserStore } from './stores/user'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import TournamentBracket from './components/TournamentBracket.vue'

// 初始化数据
const tournamentStore = useTournamentStore()
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()
const isCollapsed = ref(false)
const isMobileMenuOpen = ref(false)

// 计算属性
const isLoggedIn = computed(() => userStore.isLoggedIn)
const isAdmin = computed(() => userStore.isAdmin)
const username = computed(() => userStore.currentUser?.username)

// 登出方法
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/')
  }).catch(() => {})
}

// 菜单选择处理
const handleMenuSelect = (index: string) => {
  // 关闭移动端菜单
  isMobileMenuOpen.value = false
}

// 监听路由变化
watch(
  () => route.path,
  (newPath, oldPath) => {
    // 重置页面状态，确保路由切换时内容正确显示
    if (oldPath === '/tournament' || oldPath === '/bracket') {
      // 给浏览器一点时间来完成DOM更新
      setTimeout(() => {
        window.scrollTo(0, 0)
        // 强制重新渲染
        document.body.style.overflow = 'auto'
      }, 100)
    }
    // 关闭移动端菜单
    isMobileMenuOpen.value = false
    // 滚动到顶部
    window.scrollTo(0, 0)
  }
)

onMounted(() => {
  // 确保数据已加载
  tournamentStore.loadFromLocalStorage()
  userStore.loadFromLocalStorage()
  
  // 响应式导航栏处理
  const handleResize = () => {
    isCollapsed.value = window.innerWidth < 768
  }
  
  window.addEventListener('resize', handleResize)
  handleResize() // 初始化
  
  return () => {
    window.removeEventListener('resize', handleResize)
  }
})
</script>

<template>
  <el-container class="layout-container">
    <el-header>
      <div class="header-content">
        <div class="logo-container">
          <el-icon class="logo-icon"><Trophy /></el-icon>
          <h1>台球比赛管理系统</h1>
        </div>
        
        <!-- 移动端菜单按钮 -->
        <div class="mobile-menu-button" v-if="isCollapsed" @click="isMobileMenuOpen = !isMobileMenuOpen">
          <el-icon><IconMenu /></el-icon>
        </div>
        
        <!-- 导航菜单 -->
        <el-menu 
          mode="horizontal" 
          router 
          :default-active="$route.path" 
          class="main-menu"
          :class="{'mobile-hidden': isCollapsed}"
          background-color="transparent"
          text-color="rgba(255, 255, 255, 0.85)"
          active-text-color="#ffffff"
          @select="handleMenuSelect"
        >
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/registration" v-if="isAdmin">
            <el-icon><UserFilled /></el-icon>
            <span>报名系统</span>
          </el-menu-item>
          <el-menu-item index="/preliminary" v-if="isAdmin">
            <el-icon><List /></el-icon>
            <span>预赛系统</span>
          </el-menu-item>
          <el-menu-item index="/tournament" v-if="isAdmin">
            <el-icon><Trophy /></el-icon>
            <span>正赛系统</span>
          </el-menu-item>
          <el-menu-item index="/bracket">
            <el-icon><Trophy /></el-icon>
            <span>比赛对阵图</span>
          </el-menu-item>
          <el-menu-item index="/history">
            <el-icon><Document /></el-icon>
            <span>历史比赛</span>
          </el-menu-item>
          <el-menu-item index="/join-by-code">
            <el-icon><Histogram /></el-icon>
            <span>邀请码报名</span>
          </el-menu-item>
          
          <!-- 用户菜单 -->
          <el-sub-menu index="user" class="user-menu" v-if="isLoggedIn">
            <template #title>
              <el-icon><UserFilled /></el-icon>
              <span>{{ username }}</span>
            </template>
            <el-menu-item index="/admin" v-if="isAdmin">
              <el-icon><Key /></el-icon>
              <span>管理面板</span>
            </el-menu-item>
            <el-menu-item @click="handleLogout">
              <el-icon><Unlock /></el-icon>
              <span>退出登录</span>
            </el-menu-item>
          </el-sub-menu>
          
          <el-menu-item index="/login" v-else>
            <el-icon><Lock /></el-icon>
            <span>管理员登录</span>
          </el-menu-item>
        </el-menu>
      </div>
      
      <!-- 移动端下拉菜单 -->
      <div class="mobile-dropdown" v-if="isCollapsed && isMobileMenuOpen">
        <el-menu mode="vertical" router :default-active="$route.path" @select="handleMenuSelect">
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/registration" v-if="isAdmin">
            <el-icon><UserFilled /></el-icon>
            <span>报名系统</span>
          </el-menu-item>
          <el-menu-item index="/preliminary" v-if="isAdmin">
            <el-icon><List /></el-icon>
            <span>预赛系统</span>
          </el-menu-item>
          <el-menu-item index="/tournament" v-if="isAdmin">
            <el-icon><Trophy /></el-icon>
            <span>正赛系统</span>
          </el-menu-item>
          <el-menu-item index="/bracket">
            <el-icon><Trophy /></el-icon>
            <span>比赛对阵图</span>
          </el-menu-item>
          <el-menu-item index="/history">
            <el-icon><Document /></el-icon>
            <span>历史比赛</span>
          </el-menu-item>
          <el-menu-item index="/join-by-code">
            <el-icon><Histogram /></el-icon>
            <span>邀请码报名</span>
          </el-menu-item>
          <el-menu-item index="/login" v-if="!isLoggedIn">
            <el-icon><Lock /></el-icon>
            <span>管理员登录</span>
          </el-menu-item>
          <el-menu-item @click="handleLogout" v-else>
            <el-icon><Unlock /></el-icon>
            <span>退出登录</span>
          </el-menu-item>
        </el-menu>
      </div>
    </el-header>
    
    <el-main>
      <router-view v-slot="{ Component }">
        <component :is="Component" v-if="Component" :key="$route.fullPath" />
      </router-view>
    </el-main>
    
    <el-footer>
      <div class="footer-content">
        <div class="footer-links">
          <a href="#" class="footer-link">关于我们</a>
          <a href="#" class="footer-link">使用帮助</a>
          <a href="#" class="footer-link">联系我们</a>
        </div>
        <p class="copyright">台球比赛管理系统 &copy; 2025 版权所有</p>
      </div>
    </el-footer>
  </el-container>
</template>

<style>
body {
  margin: 0;
  padding: 0;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background-color: var(--background-color);
  color: var(--text-color);
}

.layout-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.el-header {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
  padding: 0;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 16px;
}

.logo-container {
  display: flex;
  align-items: center;
  height: 100%;
}

.logo-icon {
  font-size: 24px;
  margin-right: 10px;
  color: #fff;
}

.logo-container h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  white-space: nowrap;
}

.main-menu {
  border-bottom: none;
  background-color: transparent;
}

.el-menu.el-menu--horizontal {
  border-bottom: none;
  background-color: transparent;
}

.el-menu--horizontal .el-menu-item {
  color: rgba(255, 255, 255, 0.85);
  height: 60px;
  line-height: 60px;
  border-bottom: 2px solid transparent;
  font-weight: 500;
  font-size: 14px;
  padding: 0 16px;
}

.el-menu--horizontal .el-sub-menu__title {
  color: rgba(255, 255, 255, 0.85);
  height: 60px;
  line-height: 60px;
  border-bottom: 2px solid transparent;
  font-weight: 500;
  font-size: 14px;
}

.user-menu {
  margin-left: auto;
}

.el-menu--horizontal .el-menu-item:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.1);
}

.el-menu--horizontal .el-menu-item.is-active {
  color: #ffffff;
  border-bottom-color: #ffffff;
  background-color: rgba(255, 255, 255, 0.15);
}

.el-main {
  flex: 1;
  padding: 20px;
  background-color: var(--background-color);
}

.el-footer {
  background-color: #001529;
  color: rgba(255, 255, 255, 0.65);
  padding: 24px 0;
  text-align: center;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.footer-links {
  margin-bottom: 16px;
}

.footer-link {
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  margin: 0 12px;
  transition: color 0.3s;
}

.footer-link:hover {
  color: #fff;
}

.copyright {
  margin: 0;
  font-size: 14px;
}

/* 移动端适配 */
.mobile-menu-button {
  display: none;
  font-size: 24px;
  cursor: pointer;
}

.mobile-dropdown {
  position: absolute;
  top: 60px;
  left: 0;
  right: 0;
  background-color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 999;
}

@media (max-width: 768px) {
  .mobile-menu-button {
    display: block;
  }
  
  .mobile-hidden {
    display: none;
  }
  
  .logo-container h1 {
    font-size: 1.2rem;
  }
  
  .el-main {
    padding: 16px;
  }
  
  .el-footer {
    padding: 16px 0;
  }
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
