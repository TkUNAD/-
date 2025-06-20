import { defineStore } from 'pinia'

export interface Player {
  id: number
  name: string
  age: number
  contact: string
  cardSuit?: string // 花色: 黑桃(spade)、红桃(heart)、梅花(club)、方块(diamond)
  cardValue?: number // 点数: 1-13
  group?: number // 抽签后分组
  preDrawGroup?: number // 抽签前分组
  score?: number // 比赛得分
  rank?: number // 排名
  hasDrawn: boolean // 是否已抽签
}

export const usePlayerStore = defineStore('player', {
  state: () => ({
    players: [] as Player[],
    nextId: 1,
    groups: [] as Player[][]
  }),
  
  actions: {
    addPlayer(name: string, age: number, contact: string) {
      const player: Player = {
        id: this.nextId++,
        name,
        age,
        contact,
        hasDrawn: false
      }
      this.players.push(player)
      return player
    },
    
    // 手动分配扑克牌
    assignCard(playerId: number, cardSuit: string, cardValue: number) {
      const player = this.players.find(p => p.id === playerId)
      if (player) {
        player.cardSuit = cardSuit
        player.cardValue = cardValue
        player.hasDrawn = true
        return true
      }
      return false
    },
    
    // 自动抽签
    autoDrawCard(playerId: number, existingCards: Array<{suit: string, value: number}> = []) {
      const player = this.players.find(p => p.id === playerId)
      if (!player) return false
      
      const suits = ['spade', 'heart', 'club', 'diamond']
      const values = Array.from({length: 13}, (_, i) => i + 1)
      
      // 尝试生成不重复的牌
      let suit = suits[0]
      let value = values[0]
      let isUnique = false
      let attempts = 0
      const maxAttempts = 100 // 防止无限循环
      
      while (!isUnique && attempts < maxAttempts) {
        attempts++
        suit = suits[Math.floor(Math.random() * suits.length)]
        value = values[Math.floor(Math.random() * values.length)]
        
        // 检查是否重复
        isUnique = !existingCards.some(card => card.suit === suit && card.value === value)
      }
      
      if (isUnique) {
        player.cardSuit = suit
        player.cardValue = value
        player.hasDrawn = true
        return true
      }
      
      return false
    },
    
    generateGroups() {
      // 确保所有选手都已抽签
      const undrawnPlayers = this.players.filter(p => !p.hasDrawn || !p.cardSuit || !p.cardValue)
      if (undrawnPlayers.length > 0) {
        return { success: false, message: '有选手尚未抽签' }
      }
      
      // 根据花色和点数进行分组
      const sortedPlayers = [...this.players].sort((a, b) => {
        // 先按花色排序
        const suitOrder = { 'spade': 0, 'heart': 1, 'club': 2, 'diamond': 3 }
        if (a.cardSuit && b.cardSuit && 
            suitOrder[a.cardSuit as keyof typeof suitOrder] !== suitOrder[b.cardSuit as keyof typeof suitOrder]) {
          return suitOrder[a.cardSuit as keyof typeof suitOrder] - suitOrder[b.cardSuit as keyof typeof suitOrder]
        }
        // 再按点数排序
        return (a.cardValue || 0) - (b.cardValue || 0)
      })
      
      // 分成4组，每组人数尽量平均
      const groupCount = 4
      const playerCount = sortedPlayers.length
      const playersPerGroup = Math.ceil(playerCount / groupCount)
      
      this.groups = []
      
      for (let i = 0; i < groupCount; i++) {
        const startIdx = i * playersPerGroup
        const endIdx = Math.min(startIdx + playersPerGroup, playerCount)
        if (startIdx < playerCount) {
          const group = sortedPlayers.slice(startIdx, endIdx)
          // 为每个选手设置组号
          group.forEach(player => {
            const actualPlayer = this.players.find(p => p.id === player.id)
            if (actualPlayer) {
              actualPlayer.group = i + 1
            }
          })
          this.groups.push(group)
        }
      }
      
      return { success: true, groups: this.groups }
    },
    
    updatePlayerScore(playerId: number, score: number) {
      const player = this.players.find(p => p.id === playerId)
      if (player) {
        player.score = score
      }
    },
    
    getGroupPlayers(groupId: number) {
      return this.players.filter(p => p.group === groupId)
    },
    
    // 获取所有已分配的扑克牌
    getAllAssignedCards() {
      return this.players
        .filter(p => p.hasDrawn && p.cardSuit && p.cardValue)
        .map(p => ({ 
          suit: p.cardSuit as string, 
          value: p.cardValue as number 
        }))
    }
  }
}) 