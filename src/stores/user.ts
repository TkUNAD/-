import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  username: string
  isAdmin: boolean
  token: string
}

export const useUserStore = defineStore('user', () => {
  // 状态
  const currentUser = ref<User | null>(null)
  const isLoggedIn = computed(() => !!currentUser.value)
  const isAdmin = computed(() => currentUser.value?.isAdmin || false)

  // 默认管理员账号
  const adminCredentials = {
    username: 'admin',
    password: '123456'
  }

  // 方法
  function login(username: string, password: string): boolean {
    // 简单的身份验证逻辑
    if (username === adminCredentials.username && password === adminCredentials.password) {
      currentUser.value = {
        username,
        isAdmin: true,
        token: generateToken()
      }
      saveToLocalStorage()
      return true
    }
    return false
  }

  function logout() {
    currentUser.value = null
    localStorage.removeItem('user')
  }

  function generateToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  }

  function saveToLocalStorage() {
    if (currentUser.value) {
      localStorage.setItem('user', JSON.stringify(currentUser.value))
    }
  }

  function loadFromLocalStorage() {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        currentUser.value = JSON.parse(savedUser)
      } catch (e) {
        console.error('Failed to parse user data from localStorage')
      }
    }
  }

  return {
    currentUser,
    isLoggedIn,
    isAdmin,
    login,
    logout,
    loadFromLocalStorage
  }
}) 