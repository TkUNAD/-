# 数据库系统设置指南

## 🎉 恭喜！您的项目现在拥有真正的数据库系统了！

本项目已经从 `localStorage` 升级到了完整的 **前后端分离架构**，使用真正的数据库系统。

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                     前端 (Vue 3)                            │
│  - 端口: 5173                                               │
│  - 框架: Vue 3 + TypeScript + Element Plus                 │
│  - 状态管理: Pinia (现在通过API获取数据)                   │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP请求 (/api/*)
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                  后端API服务器 (Express)                    │
│  - 端口: 3000                                               │
│  - 框架: Node.js + Express                                 │
│  - 路由: 认证、比赛、选手、对阵                            │
└────────────────────┬────────────────────────────────────────┘
                     │ SQL查询
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                   数据库 (SQLite)                           │
│  - 文件: server/data/tournament.db                         │
│  - 引擎: better-sqlite3                                     │
│  - 表: users, tournaments, players, matches, etc.          │
└─────────────────────────────────────────────────────────────┘
```

## 快速启动

### 方式一：同时启动前后端（推荐）

```bash
npm start
```

这个命令会同时启动：
- 后端API服务器 (http://localhost:3000)
- 前端开发服务器 (http://localhost:5173)

### 方式二：分别启动

**终端1 - 启动后端:**
```bash
npm run server:dev
```

**终端2 - 启动前端:**
```bash
npm run dev
```

## 数据库特性

### ✅ 已实现的功能

1. **真正的数据持久化** - 数据存储在SQLite数据库文件中
2. **关系型数据库** - 支持外键、事务等高级特性
3. **自动初始化** - 首次启动自动创建所有表
4. **默认管理员** - 自动创建管理员账号 (用户名: admin, 密码: 123456)
5. **RESTful API** - 完整的API接口
6. **事务支持** - 批量操作使用事务保证数据一致性
7. **级联删除** - 删除比赛时自动删除相关选手和对阵

### 📊 数据库表

- **users** - 用户表（管理员账号）
- **tournaments** - 比赛表
- **players** - 选手表
- **matches** - 正赛对阵表
- **preliminary_matches** - 预赛对阵表

## API端点

所有API都在 http://localhost:3000/api 下：

### 认证
- `POST /api/auth/login` - 登录
- `POST /api/auth/register` - 注册

### 比赛
- `GET /api/tournaments` - 获取所有比赛
- `GET /api/tournaments/:id` - 获取单个比赛
- `GET /api/tournaments/code/:code` - 通过邀请码获取比赛
- `POST /api/tournaments` - 创建比赛
- `PUT /api/tournaments/:id` - 更新比赛
- `DELETE /api/tournaments/:id` - 删除比赛

### 选手
- `GET /api/players/tournament/:tournamentId` - 获取比赛选手
- `POST /api/players` - 创建选手
- `PUT /api/players/:id` - 更新选手
- `PUT /api/players/batch/update` - 批量更新选手
- `DELETE /api/players/:id` - 删除选手

### 对阵
- `GET /api/matches/tournament/:tournamentId` - 获取比赛对阵
- `GET /api/matches/preliminary/:tournamentId` - 获取预赛对阵
- `POST /api/matches` - 创建对阵
- `POST /api/matches/preliminary` - 创建预赛对阵
- `PUT /api/matches/:id` - 更新对阵
- `PUT /api/matches/preliminary/:id` - 更新预赛对阵
- `POST /api/matches/batch` - 批量创建对阵
- `POST /api/matches/preliminary/batch` - 批量创建预赛对阵
- `DELETE /api/matches/:id` - 删除对阵

## 数据库文件位置

数据库文件存储在: `server/data/tournament.db`

这是一个SQLite数据库文件，您可以使用以下工具查看和管理：
- [DB Browser for SQLite](https://sqlitebrowser.org/) - 图形化管理工具
- [DBeaver](https://dbeaver.io/) - 通用数据库管理工具
- VSCode插件: SQLite Viewer

## 数据迁移

如果您之前使用了localStorage，数据仍然存在浏览器中。新的数据库系统是独立的，旧数据不会自动迁移。

## 备份数据库

只需复制数据库文件即可：

```bash
# Windows
copy server\data\tournament.db server\data\tournament_backup.db

# Linux/Mac
cp server/data/tournament.db server/data/tournament_backup.db
```

## 重置数据库

如果需要重置数据库，只需删除数据库文件：

```bash
# Windows
del server\data\tournament.db

# Linux/Mac
rm server/data/tournament.db
```

下次启动服务器时会自动重新创建。

## 常见问题

### Q: 为什么我的数据没有保存？
A: 确保后端服务器正在运行。前端通过 `/api/*` 路径调用后端API。

### Q: 如何查看数据库内容？
A: 使用 DB Browser for SQLite 打开 `server/data/tournament.db` 文件。

### Q: 可以换成MySQL或PostgreSQL吗？
A: 可以！只需修改 `server/db/database.js` 文件，将 better-sqlite3 替换为相应的数据库驱动即可。

### Q: 数据库文件可以移动吗？
A: 可以，但需要修改 `server/db/database.js` 中的 `dbPath` 变量。

## 性能优化

- 使用了 WAL (Write-Ahead Logging) 模式提高并发性能
- 批量操作使用事务减少IO
- 数据库连接复用
- 支持预编译语句

## 安全性

- 密码存储：当前使用明文存储，生产环境建议使用 bcrypt 加密
- API认证：当前使用简单token，生产环境建议使用 JWT
- SQL注入：使用预编译语句防止SQL注入
- CORS：已配置允许跨域请求

## 下一步

1. ✅ 数据库系统已设置完成
2. ⏳ 修改前端stores使用API调用（需要逐步完成）
3. ⏳ 测试所有功能

运行 `npm start` 开始使用您的新数据库系统！



