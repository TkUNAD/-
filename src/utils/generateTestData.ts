import { useTournamentStore } from '../stores/tournament'
import type { Player } from '../stores/player'

// 姓氏列表
const familyNames = [
  '张', '王', '李', '赵', '陈', '刘', '杨', '黄', '周', '吴', 
  '徐', '孙', '马', '朱', '胡', '林', '郭', '何', '高', '罗'
]

// 名字列表
const givenNames = [
  '伟', '芳', '娜', '秀英', '敏', '静', '强', '磊', '洋', '艳', 
  '勇', '军', '杰', '娟', '涛', '明', '超', '秀兰', '霞', '平', 
  '刚', '桂英', '玉兰', '建华', '文', '斌', '玲', '桂兰', '丽', '华'
]

/**
 * 生成随机姓名
 */
function generateRandomName(): string {
  const familyName = familyNames[Math.floor(Math.random() * familyNames.length)]
  const givenName = givenNames[Math.floor(Math.random() * givenNames.length)]
  return familyName + givenName
}

/**
 * 生成随机年龄 (18-67岁)
 */
function generateRandomAge(): number {
  return Math.floor(Math.random() * 50) + 18
}

/**
 * 生成随机联系方式 (手机号)
 */
function generateRandomContact(): string {
  return `1${Math.floor(Math.random() * 9000000000) + 1000000000}`
}

/**
 * 生成随机扑克牌
 * 确保不重复
 */
function generateRandomCard(existingCards: Array<{suit: string, value: number}>): {suit: string, value: number} {
  const suits = ['spade', 'heart', 'club', 'diamond']
  const values = Array.from({length: 13}, (_, i) => i + 1)
  
  let suit = suits[0]
  let value = values[0]
  let isUnique = false
  let attempts = 0
  const maxAttempts = 200 // 增加尝试次数，防止无限循环
  
  // 尝试生成不重复的牌
  while (!isUnique && attempts < maxAttempts) {
    attempts++
    suit = suits[Math.floor(Math.random() * suits.length)]
    value = values[Math.floor(Math.random() * values.length)]
    
    // 检查是否重复
    isUnique = !existingCards.some(card => card.suit === suit && card.value === value)
  }
  
  if (!isUnique) {
    console.warn('无法生成不重复的扑克牌，可能需要增加牌值范围')
  }
  
  return { suit, value }
}

/**
 * 生成测试选手数据（异步版本）
 * @param count 要生成的选手数量
 * @param tournamentId 比赛ID
 * @param onProgress 进度回调函数
 * @returns Promise 返回生成的选手数量
 */
export function generateTestPlayers(
  count: number, 
  tournamentId?: number, 
  onProgress?: (current: number, total: number) => void
): Promise<number> {
  return new Promise((resolve, reject) => {
    try {
      const tournamentStore = useTournamentStore()
      
      // 如果没有指定比赛ID，使用当前比赛
      const targetTournamentId = tournamentId || tournamentStore.currentTournamentId
      if (!targetTournamentId) {
        reject(new Error('没有选择比赛，无法添加测试选手'))
        return
      }
      
      const tournament = tournamentStore.getTournamentById(targetTournamentId)
      if (!tournament) {
        reject(new Error('找不到指定的比赛'))
        return
      }
      // 已存在的卡牌，用于避免重复
      const existingCards: Array<{suit: string, value: number}> = tournament.players
        .filter(p => p.cardSuit !== undefined && p.cardValue !== undefined)
        .map(p => ({
          suit: p.cardSuit as string,
          value: p.cardValue as number
        }))
      // 已存在的名字，用于避免重复
      const existingNames = new Set(tournament.players.map(p => p.name))
      
      // 生成新选手
      const newPlayers: Player[] = []
      
      // 分批处理，每批次处理的选手数量
      const batchSize = 20
      let processedCount = 0
      
      // 使用setTimeout进行分批处理，避免阻塞主线程
      function processBatch() {
        // 确保tournament仍然有效
        if (!tournament) {
          reject(new Error('比赛对象无效'))
          return
        }

        // 计算当前批次需要处理的数量
        const currentBatchSize = Math.min(batchSize, count - processedCount)
        
        if (currentBatchSize <= 0) {
          // 所有选手都已处理完毕
          // 添加到比赛中
          tournament.players.push(...newPlayers)
          
          // 保存到本地存储
          tournamentStore.saveToLocalStorage()
          
          console.log(`成功添加 ${newPlayers.length} 名测试选手到比赛 "${tournament.name}"`)
          resolve(newPlayers.length)
          return
        }
        
        // 处理当前批次
        for (let i = 0; i < currentBatchSize; i++) {
          // 生成不重复的姓名
          let name = generateRandomName()
          while (existingNames.has(name)) {
            name = generateRandomName()
          }
          existingNames.add(name)
          
          // 生成随机年龄和联系方式
          const age = generateRandomAge()
          const contact = generateRandomContact()
          
          // 生成不重复的扑克牌
          const card = generateRandomCard(existingCards)
          existingCards.push(card)
          
          // 创建新选手
          newPlayers.push({
            id: Date.now() + processedCount + i,
            name,
            cardSuit: card.suit,
            cardValue: card.value,
            age: age,
            contact: contact,
            hasDrawn: true // 设置为已抽签状态
          })
        }
        
        // 更新已处理的数量
        processedCount += currentBatchSize
        
        // 调用进度回调
        if (onProgress) {
          onProgress(processedCount, count)
        }
        
        // 继续处理下一批次
        setTimeout(processBatch, 0)
      }
      
      // 开始处理第一批次
      processBatch()
      
    } catch (error) {
      reject(error)
    }
  })
} 