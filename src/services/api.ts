import axios from 'axios'
import type { Player } from '../stores/player'
import type { Tournament } from '../stores/tournament'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// ==================== 认证API ====================

export const authAPI = {
  login: (username: string, password: string) => {
    return api.post('/auth/login', { username, password })
  },
  
  register: (username: string, password: string, isAdmin: boolean = false) => {
    return api.post('/auth/register', { username, password, isAdmin })
  }
}

// ==================== 比赛API ====================

export const tournamentAPI = {
  getAll: (): Promise<Tournament[]> => {
    return api.get('/tournaments')
  },
  
  getById: (id: number): Promise<Tournament> => {
    return api.get(`/tournaments/${id}`)
  },
  
  getByCode: (code: string): Promise<Tournament> => {
    return api.get(`/tournaments/code/${code}`)
  },
  
  create: (name: string, code: string) => {
    return api.post('/tournaments', { name, code })
  },
  
  update: (id: number, data: Partial<Tournament>) => {
    return api.put(`/tournaments/${id}`, data)
  },
  
  delete: (id: number) => {
    return api.delete(`/tournaments/${id}`)
  }
}

// ==================== 选手API ====================

export const playerAPI = {
  getByTournamentId: (tournamentId: number): Promise<Player[]> => {
    return api.get(`/players/tournament/${tournamentId}`)
  },
  
  create: (tournamentId: number, player: Omit<Player, 'id'>) => {
    return api.post('/players', { tournamentId, ...player })
  },
  
  update: (id: number, data: Partial<Player>) => {
    return api.put(`/players/${id}`, data)
  },
  
  batchUpdate: (players: Player[]) => {
    return api.put('/players/batch/update', { players })
  },
  
  delete: (id: number) => {
    return api.delete(`/players/${id}`)
  }
}

// ==================== 对阵API ====================

export const matchAPI = {
  getByTournamentId: (tournamentId: number) => {
    return api.get(`/matches/tournament/${tournamentId}`)
  },
  
  getPreliminaryByTournamentId: (tournamentId: number) => {
    return api.get(`/matches/preliminary/${tournamentId}`)
  },
  
  create: (matchData: any) => {
    return api.post('/matches', matchData)
  },
  
  createPreliminary: (matchData: any) => {
    return api.post('/matches/preliminary', matchData)
  },
  
  update: (id: number, data: any) => {
    return api.put(`/matches/${id}`, data)
  },
  
  updatePreliminary: (id: number, data: any) => {
    return api.put(`/matches/preliminary/${id}`, data)
  },
  
  batchCreate: (matches: any[]) => {
    return api.post('/matches/batch', { matches })
  },
  
  batchCreatePreliminary: (matches: any[]) => {
    return api.post('/matches/preliminary/batch', { matches })
  },
  
  delete: (id: number) => {
    return api.delete(`/matches/${id}`)
  }
}

export default api



