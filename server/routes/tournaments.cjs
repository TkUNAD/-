const express = require('express');
const router = express.Router();
const db = require('../db/database.cjs');

// 获取所有比赛
router.get('/', (req, res) => {
  try {
    const tournaments = db.prepare('SELECT * FROM tournaments ORDER BY created_at DESC').all();
    
    const tournamentsWithData = tournaments.map(t => {
      const players = db.prepare('SELECT * FROM players WHERE tournament_id = ?').all(t.id);
      const matches = db.prepare('SELECT * FROM matches WHERE tournament_id = ?').all(t.id);
      const preliminaryMatches = db.prepare('SELECT * FROM preliminary_matches WHERE tournament_id = ?').all(t.id);
      
      return {
        id: t.id,
        name: t.name,
        code: t.code,
        players: players.map(mapPlayerFromDB),
        matches: matches.map(mapMatchFromDB),
        preliminaryMatches: preliminaryMatches.map(mapPreliminaryMatchFromDB),
        tournamentStarted: Boolean(t.tournament_started),
        preliminaryFinished: Boolean(t.preliminary_finished),
        currentRound: t.current_round
      };
    });
    
    res.json(tournamentsWithData);
  } catch (error) {
    console.error('Get tournaments error:', error);
    res.status(500).json({ error: '获取比赛列表失败' });
  }
});

// 根据ID获取比赛
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const tournament = db.prepare('SELECT * FROM tournaments WHERE id = ?').get(id);
    
    if (!tournament) {
      return res.status(404).json({ error: '比赛不存在' });
    }
    
    const players = db.prepare('SELECT * FROM players WHERE tournament_id = ?').all(id);
    const matches = db.prepare('SELECT * FROM matches WHERE tournament_id = ?').all(id);
    const preliminaryMatches = db.prepare('SELECT * FROM preliminary_matches WHERE tournament_id = ?').all(id);
    
    res.json({
      id: tournament.id,
      name: tournament.name,
      code: tournament.code,
      players: players.map(mapPlayerFromDB),
      matches: matches.map(mapMatchFromDB),
      preliminaryMatches: preliminaryMatches.map(mapPreliminaryMatchFromDB),
      tournamentStarted: Boolean(tournament.tournament_started),
      preliminaryFinished: Boolean(tournament.preliminary_finished),
      currentRound: tournament.current_round
    });
  } catch (error) {
    console.error('Get tournament error:', error);
    res.status(500).json({ error: '获取比赛详情失败' });
  }
});

// 根据邀请码获取比赛
router.get('/code/:code', (req, res) => {
  try {
    const { code } = req.params;
    const tournament = db.prepare('SELECT * FROM tournaments WHERE code = ?').get(code);
    
    if (!tournament) {
      return res.status(404).json({ error: '比赛不存在' });
    }
    
    const players = db.prepare('SELECT * FROM players WHERE tournament_id = ?').all(tournament.id);
    const matches = db.prepare('SELECT * FROM matches WHERE tournament_id = ?').all(tournament.id);
    const preliminaryMatches = db.prepare('SELECT * FROM preliminary_matches WHERE tournament_id = ?').all(tournament.id);
    
    res.json({
      id: tournament.id,
      name: tournament.name,
      code: tournament.code,
      players: players.map(mapPlayerFromDB),
      matches: matches.map(mapMatchFromDB),
      preliminaryMatches: preliminaryMatches.map(mapPreliminaryMatchFromDB),
      tournamentStarted: Boolean(tournament.tournament_started),
      preliminaryFinished: Boolean(tournament.preliminary_finished),
      currentRound: tournament.current_round
    });
  } catch (error) {
    console.error('Get tournament by code error:', error);
    res.status(500).json({ error: '获取比赛详情失败' });
  }
});

// 创建新比赛
router.post('/', (req, res) => {
  try {
    const { name, code } = req.body;
    
    if (!name || !code) {
      return res.status(400).json({ error: '比赛名称和邀请码不能为空' });
    }
    
    const result = db.prepare('INSERT INTO tournaments (name, code) VALUES (?, ?)').run(name, code);
    
    res.json({
      success: true,
      tournament: {
        id: result.lastInsertRowid,
        name,
        code,
        players: [],
        matches: [],
        preliminaryMatches: [],
        tournamentStarted: false,
        preliminaryFinished: false,
        currentRound: 0
      }
    });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: '邀请码已存在' });
    }
    console.error('Create tournament error:', error);
    res.status(500).json({ error: '创建比赛失败' });
  }
});

// 更新比赛
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, tournamentStarted, preliminaryFinished, currentRound } = req.body;
    
    const updates = [];
    const values = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (tournamentStarted !== undefined) {
      updates.push('tournament_started = ?');
      values.push(tournamentStarted ? 1 : 0);
    }
    if (preliminaryFinished !== undefined) {
      updates.push('preliminary_finished = ?');
      values.push(preliminaryFinished ? 1 : 0);
    }
    if (currentRound !== undefined) {
      updates.push('current_round = ?');
      values.push(currentRound);
    }
    
    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);
      db.prepare(`UPDATE tournaments SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Update tournament error:', error);
    res.status(500).json({ error: '更新比赛失败' });
  }
});

// 删除比赛
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM tournaments WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete tournament error:', error);
    res.status(500).json({ error: '删除比赛失败' });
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

