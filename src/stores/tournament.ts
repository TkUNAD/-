import { defineStore } from 'pinia'
import type { Player } from './player'

export interface Match {
  id: number
  round: number
  player1Id?: number
  player2Id?: number
  winnerId?: number
  score1?: number
  score2?: number
}

export interface Tournament {
  id: number
  name: string
  code: string // 6位邀请码
  createdAt: string
  date?: string // 比赛时间
  location?: string // 比赛地点
  players: Player[]
  matches: Match[]
  nextMatchId: number
  currentRound: number
  tournamentStarted: boolean
  preliminaryFinished: boolean
}

function generateInviteCode() {
  return Math.random().toString().slice(2, 8).padEnd(6, '0')
}

export const useTournamentStore = defineStore('tournament', {
  state: () => ({
    tournaments: [] as Tournament[],
    nextTournamentId: 1,
    currentTournamentId: null as number | null
  }),
  
  actions: {
    // 新建比赛
    createTournament(name: string, date?: string, location?: string) {
      // 生成不重复的邀请码
      let code = generateInviteCode()
      while (this.getTournamentByCode(code)) {
        code = generateInviteCode()
      }
      
      const tournament: Tournament = {
        id: this.nextTournamentId++,
        name,
        code,
        createdAt: new Date().toISOString(),
        date,
        location,
        players: [],
        matches: [],
        nextMatchId: 1,
        currentRound: 0,
        tournamentStarted: false,
        preliminaryFinished: false
      }
      this.tournaments.push(tournament)
      this.currentTournamentId = tournament.id
      
      // 持久化数据到localStorage
      this.saveToLocalStorage()
      
      return tournament
    },
    
    // 通过邀请码查找比赛
    getTournamentByCode(code: string) {
      return this.tournaments.find(t => t.code === code)
    },
    
    // 通过id查找比赛
    getTournamentById(id: number) {
      return this.tournaments.find(t => t.id === id)
    },
    
    // 设置当前比赛
    setCurrentTournament(id: number) {
      this.currentTournamentId = id
      this.saveToLocalStorage()
    },
    
    // 初始化预赛对阵
    initializePreliminaryMatches(tournamentId: number) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return []
      
      tournament.matches = []
      tournament.currentRound = 0
      tournament.tournamentStarted = true
      tournament.preliminaryFinished = false
      
      // 按组内进行循环赛
      const groups: {[key: number]: Player[]} = {}
      
      tournament.players.forEach(player => {
        if (player.group) {
          if (!groups[player.group]) {
            groups[player.group] = []
          }
          groups[player.group].push(player)
        }
      })
      
      // 为每个组创建循环赛对阵
      Object.values(groups).forEach(groupPlayers => {
        for (let i = 0; i < groupPlayers.length; i++) {
          for (let j = i + 1; j < groupPlayers.length; j++) {
            tournament.matches.push({
              id: tournament.nextMatchId++,
              round: 0, // 预赛
              player1Id: groupPlayers[i].id,
              player2Id: groupPlayers[j].id
            })
          }
        }
      })
      
      this.saveToLocalStorage()
      return tournament.matches
    },
    
    // 更新比赛结果
    updateMatchResult(tournamentId: number, matchId: number, score1: number, score2: number) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return
      
      const match = tournament.matches.find(m => m.id === matchId)
      if (match) {
        match.score1 = score1
        match.score2 = score2
        match.winnerId = score1 > score2 ? match.player1Id : match.player2Id
        this.saveToLocalStorage()
      }
    },
    
    // 获取预赛结果，返回每组晋级的选手
    getPreliminaryResults(tournamentId: number) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return []
      
      // 计算每个选手的得分
      const playerScores: {[key: number]: number} = {}
      
      tournament.matches.forEach(match => {
        if (match.round === 0 && match.winnerId && match.player1Id && match.player2Id) {
          if (!playerScores[match.player1Id]) playerScores[match.player1Id] = 0
          if (!playerScores[match.player2Id]) playerScores[match.player2Id] = 0
          
          if (match.winnerId === match.player1Id) {
            playerScores[match.player1Id] += 1
          } else {
            playerScores[match.player2Id] += 1
          }
        }
      })
      
      // 按组获取晋级选手
      const groups: {[key: number]: Player[]} = {}
      tournament.players.forEach(player => {
        if (player.group) {
          if (!groups[player.group]) {
            groups[player.group] = []
          }
          // 添加得分信息
          player.score = playerScores[player.id] || 0
          groups[player.group].push({...player})
        }
      })
      
      // 每组选出前两名晋级
      const qualifiedPlayers: Player[] = []
      
      Object.values(groups).forEach(groupPlayers => {
        // 按得分排序
        const sortedPlayers = [...groupPlayers].sort((a, b) => {
          return (b.score || 0) - (a.score || 0)
        })
        
        // 取前两名
        if (sortedPlayers.length > 0) qualifiedPlayers.push(sortedPlayers[0])
        if (sortedPlayers.length > 1) qualifiedPlayers.push(sortedPlayers[1])
      })
      
      tournament.preliminaryFinished = true
      this.saveToLocalStorage()
      return qualifiedPlayers
    },
    
    // 初始化正赛对阵
    initializeTournamentMatches(tournamentId: number, qualifiedPlayers: Player[]) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return []
      
      // 清除之前的正赛对阵
      tournament.matches = tournament.matches.filter(match => match.round === 0)
      tournament.currentRound = 1
      
      // 打乱选手顺序
      const shuffledPlayers = [...qualifiedPlayers].sort(() => Math.random() - 0.5)
      
      // 创建第一轮比赛
      for (let i = 0; i < shuffledPlayers.length; i += 2) {
        if (i + 1 < shuffledPlayers.length) {
          tournament.matches.push({
            id: tournament.nextMatchId++,
            round: 1,
            player1Id: shuffledPlayers[i].id,
            player2Id: shuffledPlayers[i + 1].id
          })
        } else {
          // 如果是奇数，最后一个选手轮空直接晋级
          tournament.matches.push({
            id: tournament.nextMatchId++,
            round: 1,
            player1Id: shuffledPlayers[i].id,
            winnerId: shuffledPlayers[i].id
          })
        }
      }
      
      this.saveToLocalStorage()
      return tournament.matches.filter(match => match.round === 1)
    },
    
    // 进入下一轮比赛
    advanceToNextRound(tournamentId: number) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return null
      
      const currentRoundMatches = tournament.matches.filter(m => m.round === tournament.currentRound)
      const winners = currentRoundMatches
        .filter(m => m.winnerId)
        .map(m => m.winnerId as number)
      
      if (winners.length < 2) {
        // 比赛结束，只有一个冠军
        return null
      }
      
      tournament.currentRound++
      const nextRoundMatches: Match[] = []
      
      // 创建下一轮比赛
      for (let i = 0; i < winners.length; i += 2) {
        if (i + 1 < winners.length) {
          nextRoundMatches.push({
            id: tournament.nextMatchId++,
            round: tournament.currentRound,
            player1Id: winners[i],
            player2Id: winners[i + 1]
          })
        } else {
          // 如果是奇数，最后一个选手轮空直接晋级
          nextRoundMatches.push({
            id: tournament.nextMatchId++,
            round: tournament.currentRound,
            player1Id: winners[i],
            winnerId: winners[i]
          })
        }
      }
      
      tournament.matches.push(...nextRoundMatches)
      this.saveToLocalStorage()
      return nextRoundMatches
    },
    
    // 获取当前轮次的比赛
    getCurrentRoundMatches(tournamentId: number) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return []
      
      return tournament.matches.filter(m => m.round === tournament.currentRound)
    },
    
    // 获取所有正赛比赛
    getTournamentMatches(tournamentId: number) {
      const tournament = this.getTournamentById(tournamentId)
      if (!tournament) return []
      
      return tournament.matches.filter(m => m.round > 0)
    },
    
    // 获取冠军
    getChampion(players: Player[]) {
      // 这个方法需要当前比赛的id
      if (!this.currentTournamentId) return null
      const tournament = this.getTournamentById(this.currentTournamentId)
      if (!tournament) return null
      
      const finalMatch = tournament.matches.find(m => {
        const roundMatches = tournament.matches.filter(rm => rm.round === m.round)
        return m.round > 0 && roundMatches.length === 1 && m.winnerId
      })
      
      if (finalMatch && finalMatch.winnerId) {
        return players.find(p => p.id === finalMatch.winnerId)
      }
      return null
    },
    
    // 保存数据到localStorage
    saveToLocalStorage() {
      try {
        localStorage.setItem('tournaments', JSON.stringify(this.tournaments))
        localStorage.setItem('nextTournamentId', String(this.nextTournamentId))
        localStorage.setItem('currentTournamentId', String(this.currentTournamentId))
      } catch (e) {
        console.error('保存数据到localStorage失败:', e)
      }
    },
    
    // 从localStorage加载数据
    loadFromLocalStorage() {
      try {
        const tournaments = localStorage.getItem('tournaments')
        const nextTournamentId = localStorage.getItem('nextTournamentId')
        const currentTournamentId = localStorage.getItem('currentTournamentId')
        
        if (tournaments) {
          this.tournaments = JSON.parse(tournaments)
        }
        if (nextTournamentId) {
          this.nextTournamentId = Number(nextTournamentId)
        }
        if (currentTournamentId && currentTournamentId !== 'null') {
          this.currentTournamentId = Number(currentTournamentId)
        }
      } catch (e) {
        console.error('从localStorage加载数据失败:', e)
      }
    },
    
    // 更新比赛信息
    updateTournament(id: number, data: {name?: string, date?: string, location?: string}) {
      const tournament = this.getTournamentById(id)
      if (tournament) {
        if (data.name !== undefined) tournament.name = data.name
        if (data.date !== undefined) tournament.date = data.date
        if (data.location !== undefined) tournament.location = data.location
        this.saveToLocalStorage()
        return true
      }
      return false
    },
    
    // 删除比赛
    deleteTournament(id: number) {
      const index = this.tournaments.findIndex(t => t.id === id)
      if (index !== -1) {
        this.tournaments.splice(index, 1)
        
        // 如果删除的是当前比赛，则重置当前比赛ID
        if (this.currentTournamentId === id) {
          this.currentTournamentId = this.tournaments.length > 0 ? this.tournaments[0].id : null
        }
        
        this.saveToLocalStorage()
        return true
      }
      return false
    }
  }
}) 