import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import TournamentBracket from '../components/TournamentBracket.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home.vue')
    },
    {
      path: '/registration',
      name: 'registration',
      component: () => import('../views/Registration.vue'),
      meta: { requiresAuth: true, adminOnly: true }
    },
    {
      path: '/preliminary',
      name: 'preliminary',
      component: () => import('../views/Preliminary.vue'),
      meta: { requiresAuth: true, adminOnly: true }
    },
    {
      path: '/tournament',
      name: 'tournament',
      component: () => import('../views/Tournament.vue'),
      meta: { requiresAuth: true, adminOnly: true }
    },
    {
      path: '/history',
      name: 'history',
      component: () => import('../views/History.vue')
    },
    {
      path: '/join-by-code',
      name: 'join-by-code',
      component: () => import('../views/JoinByCode.vue')
    },
    {
      path: '/tournament-view/:code',
      name: 'tournament-view',
      component: () => import('../views/TournamentView.vue')
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/Admin.vue'),
      meta: { requiresAuth: true, adminOnly: true }
    },
    {
      path: '/bracket',
      name: 'bracket',
      component: () => import('../components/DynamicBracket.vue')
    }
  ]
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
  // 检查用户是否需要登录
  if (to.matched.some(record => record.meta.requiresAuth)) {
    const userStore = useUserStore()
    
    // 确保从本地存储加载用户信息
    userStore.loadFromLocalStorage()
    
    if (!userStore.isLoggedIn) {
      // 未登录，重定向到登录页
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
    } else if (to.matched.some(record => record.meta.adminOnly) && !userStore.isAdmin) {
      // 需要管理员权限但用户不是管理员
      next({ path: '/' })
    } else {
      // 已登录，继续
      next()
    }
  } else {
    // 不需要登录，继续
    next()
  }
})

// 全局后置钩子
router.afterEach((to, from) => {
  // 在路由切换完成后执行的操作
  if (from.path === '/tournament' || from.path === '/bracket') {
    // 从全屏对阵图页面切换出来时，确保清理任何可能的全局状态
    document.body.style.overflow = 'auto' // 恢复滚动
    // 强制重新计算布局
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'))
    }, 100)
  }
})

export default router 