# 台球比赛管理系统 - 后端API

## 概述

这是台球比赛管理系统的后端API服务器，使用Node.js + Express + SQLite构建。

## 技术栈

- **Node.js** - JavaScript运行环境
- **Express** - Web框架
- **SQLite (better-sqlite3)** - 数据库
- **CORS** - 跨域资源共享

## 目录结构

```
server/
├── db/
│   └── database.js          # 数据库连接和初始化
├── routes/
│   ├── auth.js             # 认证路由
│   ├── tournaments.js      # 比赛路由
│   ├── players.js          # 选手路由
│   └── matches.js          # 对阵路由
├── data/
│   └── tournament.db       # SQLite数据库文件（自动生成）
├── index.js                # 服务器入口文件
└── README.md               # 本文件
```

## API端点

### 认证 (`/api/auth`)

- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册

### 比赛 (`/api/tournaments`)

- `GET /api/tournaments` - 获取所有比赛
- `GET /api/tournaments/:id` - 根据ID获取比赛
- `GET /api/tournaments/code/:code` - 根据邀请码获取比赛
- `POST /api/tournaments` - 创建新比赛
- `PUT /api/tournaments/:id` - 更新比赛
- `DELETE /api/tournaments/:id` - 删除比赛

### 选手 (`/api/players`)

- `GET /api/players/tournament/:tournamentId` - 获取比赛的所有选手
- `POST /api/players` - 创建选手
- `PUT /api/players/:id` - 更新选手
- `PUT /api/players/batch/update` - 批量更新选手
- `DELETE /api/players/:id` - 删除选手

### 对阵 (`/api/matches`)

- `GET /api/matches/tournament/:tournamentId` - 获取比赛的所有对阵
- `GET /api/matches/preliminary/:tournamentId` - 获取预赛对阵
- `POST /api/matches` - 创建对阵
- `POST /api/matches/preliminary` - 创建预赛对阵
- `PUT /api/matches/:id` - 更新对阵
- `PUT /api/matches/preliminary/:id` - 更新预赛对阵
- `POST /api/matches/batch` - 批量创建对阵
- `POST /api/matches/preliminary/batch` - 批量创建预赛对阵
- `DELETE /api/matches/:id` - 删除对阵

## 启动服务器

### 开发模式（带自动重启）

```bash
npm run server:dev
```

### 生产模式

```bash
npm run server
```

### 同时启动前后端

```bash
npm start
```

## 默认配置

- **端口**: 3000
- **数据库位置**: `server/data/tournament.db`
- **默认管理员账号**:
  - 用户名: `admin`
  - 密码: `123456`

## 数据库表结构

### users (用户表)
- id - 主键
- username - 用户名（唯一）
- password - 密码
- is_admin - 是否管理员
- created_at - 创建时间

### tournaments (比赛表)
- id - 主键
- name - 比赛名称
- code - 邀请码（唯一）
- tournament_started - 是否已开始
- preliminary_finished - 预赛是否完成
- current_round - 当前轮次
- created_at - 创建时间
- updated_at - 更新时间

### players (选手表)
- id - 主键
- tournament_id - 比赛ID（外键）
- name - 姓名
- age - 年龄
- contact - 联系方式
- card_suit - 扑克牌花色
- card_value - 扑克牌点数
- player_group - 分组
- pre_draw_group - 抽签前分组
- score - 得分
- player_rank - 排名
- has_drawn - 是否已抽签
- created_at - 创建时间

### matches (对阵表)
- id - 主键
- tournament_id - 比赛ID（外键）
- round - 轮次
- match_number - 对阵编号
- player1_id - 选手1 ID（外键）
- player2_id - 选手2 ID（外键）
- score1 - 选手1得分
- score2 - 选手2得分
- winner_id - 胜者ID（外键）
- created_at - 创建时间
- updated_at - 更新时间

### preliminary_matches (预赛对阵表)
- id - 主键
- tournament_id - 比赛ID（外键）
- player_group - 小组编号
- player1_id - 选手1 ID（外键）
- player2_id - 选手2 ID（外键）
- score1 - 选手1得分
- score2 - 选手2得分
- winner_id - 胜者ID（外键）
- is_finished - 是否完成
- created_at - 创建时间
- updated_at - 更新时间

## 注意事项

1. 数据库文件会自动创建在 `server/data/` 目录下
2. 首次启动时会自动初始化数据库表结构
3. 默认管理员账号会在首次启动时自动创建
4. 所有API请求和响应都使用JSON格式
5. 数据库使用WAL模式以提高性能



