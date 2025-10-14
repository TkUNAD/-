const express = require('express');
const router = express.Router();
const db = require('../db/database.cjs');

// 获取指定比赛的所有对阵
router.get('/tournament/:tournamentId', (req, res) => {
  try {
    const { tournamentId } = req.params;
    const matches = db.prepare('SELECT * FROM matches WHERE tournament_id = ? ORDER BY round, match_number').all(tournamentId);
    res.json(matches.map(mapMatchFromDB));
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: '获取对阵列表失败' });
  }
});

// 获取指定比赛的预赛对阵
router.get('/preliminary/:tournamentId', (req, res) => {
  try {
    const { tournamentId } = req.params;
    const matches = db.prepare('SELECT * FROM preliminary_matches WHERE tournament_id = ? ORDER BY player_group').all(tournamentId);
    res.json(matches.map(mapPreliminaryMatchFromDB));
  } catch (error) {
    console.error('Get preliminary matches error:', error);
    res.status(500).json({ error: '获取预赛对阵列表失败' });
  }
});

// 创建对阵
router.post('/', (req, res) => {
  try {
    const { tournamentId, round, matchNumber, player1Id, player2Id, score1, score2, winnerId } = req.body;
    
    if (!tournamentId || round === undefined || matchNumber === undefined) {
      return res.status(400).json({ error: '比赛ID、轮次和对阵编号不能为空' });
    }
    
    const result = db.prepare(`
      INSERT INTO matches (tournament_id, round, match_number, player1_id, player2_id, score1, score2, winner_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      tournamentId,
      round,
      matchNumber,
      player1Id || null,
      player2Id || null,
      score1 || null,
      score2 || null,
      winnerId || null
    );
    
    res.json({
      success: true,
      match: {
        id: result.lastInsertRowid,
        round,
        matchNumber,
        player1Id,
        player2Id,
        score1,
        score2,
        winnerId
      }
    });
  } catch (error) {
    console.error('Create match error:', error);
    res.status(500).json({ error: '创建对阵失败' });
  }
});

// 创建预赛对阵
router.post('/preliminary', (req, res) => {
  try {
    const { tournamentId, group, player1Id, player2Id, score1, score2, winnerId, isFinished } = req.body;
    
    if (!tournamentId || group === undefined) {
      return res.status(400).json({ error: '比赛ID和小组编号不能为空' });
    }
    
    const result = db.prepare(`
      INSERT INTO preliminary_matches (tournament_id, player_group, player1_id, player2_id, score1, score2, winner_id, is_finished)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      tournamentId,
      group,
      player1Id || null,
      player2Id || null,
      score1 || null,
      score2 || null,
      winnerId || null,
      isFinished ? 1 : 0
    );
    
    res.json({
      success: true,
      match: {
        id: result.lastInsertRowid,
        group,
        player1Id,
        player2Id,
        score1,
        score2,
        winnerId,
        isFinished: isFinished || false
      }
    });
  } catch (error) {
    console.error('Create preliminary match error:', error);
    res.status(500).json({ error: '创建预赛对阵失败' });
  }
});

// 更新对阵
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { player1Id, player2Id, score1, score2, winnerId } = req.body;
    
    const updates = [];
    const values = [];
    
    if (player1Id !== undefined) {
      updates.push('player1_id = ?');
      values.push(player1Id);
    }
    if (player2Id !== undefined) {
      updates.push('player2_id = ?');
      values.push(player2Id);
    }
    if (score1 !== undefined) {
      updates.push('score1 = ?');
      values.push(score1);
    }
    if (score2 !== undefined) {
      updates.push('score2 = ?');
      values.push(score2);
    }
    if (winnerId !== undefined) {
      updates.push('winner_id = ?');
      values.push(winnerId);
    }
    
    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);
      db.prepare(`UPDATE matches SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Update match error:', error);
    res.status(500).json({ error: '更新对阵失败' });
  }
});

// 更新预赛对阵
router.put('/preliminary/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { score1, score2, winnerId, isFinished } = req.body;
    
    const updates = [];
    const values = [];
    
    if (score1 !== undefined) {
      updates.push('score1 = ?');
      values.push(score1);
    }
    if (score2 !== undefined) {
      updates.push('score2 = ?');
      values.push(score2);
    }
    if (winnerId !== undefined) {
      updates.push('winner_id = ?');
      values.push(winnerId);
    }
    if (isFinished !== undefined) {
      updates.push('is_finished = ?');
      values.push(isFinished ? 1 : 0);
    }
    
    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);
      db.prepare(`UPDATE preliminary_matches SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Update preliminary match error:', error);
    res.status(500).json({ error: '更新预赛对阵失败' });
  }
});

// 批量创建对阵
router.post('/batch', (req, res) => {
  try {
    const { matches } = req.body;
    
    if (!Array.isArray(matches)) {
      return res.status(400).json({ error: '无效的请求数据' });
    }
    
    const insertStmt = db.prepare(`
      INSERT INTO matches (tournament_id, round, match_number, player1_id, player2_id, score1, score2, winner_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const transaction = db.transaction((matchesToCreate) => {
      const createdMatches = [];
      for (const match of matchesToCreate) {
        const result = insertStmt.run(
          match.tournamentId,
          match.round,
          match.matchNumber,
          match.player1Id || null,
          match.player2Id || null,
          match.score1 || null,
          match.score2 || null,
          match.winnerId || null
        );
        createdMatches.push({ id: result.lastInsertRowid, ...match });
      }
      return createdMatches;
    });
    
    const created = transaction(matches);
    
    res.json({ success: true, matches: created });
  } catch (error) {
    console.error('Batch create matches error:', error);
    res.status(500).json({ error: '批量创建对阵失败' });
  }
});

// 批量创建预赛对阵
router.post('/preliminary/batch', (req, res) => {
  try {
    const { matches } = req.body;
    
    if (!Array.isArray(matches)) {
      return res.status(400).json({ error: '无效的请求数据' });
    }
    
    const insertStmt = db.prepare(`
      INSERT INTO preliminary_matches (tournament_id, player_group, player1_id, player2_id, score1, score2, winner_id, is_finished)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const transaction = db.transaction((matchesToCreate) => {
      const createdMatches = [];
      for (const match of matchesToCreate) {
        const result = insertStmt.run(
          match.tournamentId,
          match.group,
          match.player1Id || null,
          match.player2Id || null,
          match.score1 || null,
          match.score2 || null,
          match.winnerId || null,
          match.isFinished ? 1 : 0
        );
        createdMatches.push({ id: result.lastInsertRowid, ...match });
      }
      return createdMatches;
    });
    
    const created = transaction(matches);
    
    res.json({ success: true, matches: created });
  } catch (error) {
    console.error('Batch create preliminary matches error:', error);
    res.status(500).json({ error: '批量创建预赛对阵失败' });
  }
});

// 删除对阵
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM matches WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete match error:', error);
    res.status(500).json({ error: '删除对阵失败' });
  }
});

// 辅助函数
function mapMatchFromDB(dbMatch) {
  return {
    id: dbMatch.id,
    round: dbMatch.round,
    matchNumber: dbMatch.match_number,
    player1Id: dbMatch.player1_id,
    player2Id: dbMatch.player2_id,
    score1: dbMatch.score1,
    score2: dbMatch.score2,
    winnerId: dbMatch.winner_id
  };
}

function mapPreliminaryMatchFromDB(dbMatch) {
  return {
    id: dbMatch.id,
    group: dbMatch.player_group,
    player1Id: dbMatch.player1_id,
    player2Id: dbMatch.player2_id,
    score1: dbMatch.score1,
    score2: dbMatch.score2,
    winnerId: dbMatch.winner_id,
    isFinished: Boolean(dbMatch.is_finished)
  };
}

module.exports = router;

