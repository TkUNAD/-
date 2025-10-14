const express = require('express');
const router = express.Router();
const db = require('../db/database.cjs');

// 用户登录
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password);
    
    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        isAdmin: Boolean(user.is_admin),
        token: generateToken()
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

// 用户注册
router.post('/register', (req, res) => {
  try {
    const { username, password, isAdmin = false } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    // 检查用户名是否已存在
    const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUser) {
      return res.status(400).json({ error: '用户名已存在' });
    }

    const result = db.prepare('INSERT INTO users (username, password, is_admin) VALUES (?, ?, ?)').run(username, password, isAdmin ? 1 : 0);
    
    res.json({
      success: true,
      userId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: '注册失败' });
  }
});

// 生成简单的token
function generateToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

module.exports = router;

