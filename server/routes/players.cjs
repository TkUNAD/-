const express = require('express');
const router = express.Router();
const db = require('../db/database.cjs');

// 获取指定比赛的所有选手
router.get('/tournament/:tournamentId', (req, res) => {
  try {
    const { tournamentId } = req.params;
    const players = db.prepare('SELECT * FROM players WHERE tournament_id = ?').all(tournamentId);
    res.json(players.map(mapPlayerFromDB));
  } catch (error) {
    console.error('Get players error:', error);
    res.status(500).json({ error: '获取选手列表失败' });
  }
});

// 创建选手
router.post('/', (req, res) => {
  try {
    const { tournamentId, name, age, contact, cardSuit, cardValue, group, preDrawGroup, score, rank, hasDrawn } = req.body;
    
    if (!tournamentId || !name) {
      return res.status(400).json({ error: '比赛ID和选手姓名不能为空' });
    }
    
    const result = db.prepare(`
      INSERT INTO players (tournament_id, name, age, contact, card_suit, card_value, player_group, pre_draw_group, score, player_rank, has_drawn)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      tournamentId,
      name,
      age || null,
      contact || null,
      cardSuit || null,
      cardValue || null,
      group || null,
      preDrawGroup || null,
      score || 0,
      rank || null,
      hasDrawn ? 1 : 0
    );
    
    res.json({
      success: true,
      player: {
        id: result.lastInsertRowid,
        name,
        age,
        contact,
        cardSuit,
        cardValue,
        group,
        preDrawGroup,
        score: score || 0,
        rank,
        hasDrawn: hasDrawn || false
      }
    });
  } catch (error) {
    console.error('Create player error:', error);
    res.status(500).json({ error: '创建选手失败' });
  }
});

// 更新选手
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, age, contact, cardSuit, cardValue, group, preDrawGroup, score, rank, hasDrawn } = req.body;
    
    const updates = [];
    const values = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (age !== undefined) {
      updates.push('age = ?');
      values.push(age);
    }
    if (contact !== undefined) {
      updates.push('contact = ?');
      values.push(contact);
    }
    if (cardSuit !== undefined) {
      updates.push('card_suit = ?');
      values.push(cardSuit);
    }
    if (cardValue !== undefined) {
      updates.push('card_value = ?');
      values.push(cardValue);
    }
    if (group !== undefined) {
      updates.push('player_group = ?');
      values.push(group);
    }
    if (preDrawGroup !== undefined) {
      updates.push('pre_draw_group = ?');
      values.push(preDrawGroup);
    }
    if (score !== undefined) {
      updates.push('score = ?');
      values.push(score);
    }
    if (rank !== undefined) {
      updates.push('player_rank = ?');
      values.push(rank);
    }
    if (hasDrawn !== undefined) {
      updates.push('has_drawn = ?');
      values.push(hasDrawn ? 1 : 0);
    }
    
    if (updates.length > 0) {
      values.push(id);
      db.prepare(`UPDATE players SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Update player error:', error);
    res.status(500).json({ error: '更新选手失败' });
  }
});

// 批量更新选手
router.put('/batch/update', (req, res) => {
  try {
    const { players } = req.body;
    
    if (!Array.isArray(players)) {
      return res.status(400).json({ error: '无效的请求数据' });
    }
    
    const updateStmt = db.prepare(`
      UPDATE players 
      SET name = ?, age = ?, contact = ?, card_suit = ?, card_value = ?, 
          player_group = ?, pre_draw_group = ?, score = ?, player_rank = ?, has_drawn = ?
      WHERE id = ?
    `);
    
    const transaction = db.transaction((playersToUpdate) => {
      for (const player of playersToUpdate) {
        updateStmt.run(
          player.name,
          player.age || null,
          player.contact || null,
          player.cardSuit || null,
          player.cardValue || null,
          player.group || null,
          player.preDrawGroup || null,
          player.score || 0,
          player.rank || null,
          player.hasDrawn ? 1 : 0,
          player.id
        );
      }
    });
    
    transaction(players);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Batch update players error:', error);
    res.status(500).json({ error: '批量更新选手失败' });
  }
});

// 删除选手
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM players WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete player error:', error);
    res.status(500).json({ error: '删除选手失败' });
  }
});

// 辅助函数
function mapPlayerFromDB(dbPlayer) {
  return {
    id: dbPlayer.id,
    name: dbPlayer.name,
    age: dbPlayer.age,
    contact: dbPlayer.contact,
    cardSuit: dbPlayer.card_suit,
    cardValue: dbPlayer.card_value,
    group: dbPlayer.player_group,
    preDrawGroup: dbPlayer.pre_draw_group,
    score: dbPlayer.score,
    rank: dbPlayer.player_rank,
    hasDrawn: Boolean(dbPlayer.has_drawn)
  };
}

module.exports = router;

