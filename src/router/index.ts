import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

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
      component: () => import('../views/Tournament.vue')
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

export default router 