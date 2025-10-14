const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 导入路由
const authRoutes = require('./routes/auth.cjs');
const tournamentRoutes = require('./routes/tournaments.cjs');
const playerRoutes = require('./routes/players.cjs');
const matchRoutes = require('./routes/matches.cjs');

// 注册路由
app.use('/api/auth', authRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/matches', matchRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '后端服务器运行正常' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`===========================================`);
  console.log(`🚀 后端服务器已启动！`);
  console.log(`📡 监听端口: ${PORT}`);
  console.log(`🌐 API地址: http://localhost:${PORT}/api`);
  console.log(`💾 数据库: SQLite (./server/data/tournament.db)`);
  console.log(`===========================================`);
});

module.exports = app;

