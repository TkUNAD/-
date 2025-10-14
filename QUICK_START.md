# 🚀 快速启动指南

## 恭喜！您的项目已经拥有完整的数据库系统！

### 📦 已安装的组件

✅ **后端API服务器** (Express + Node.js)  
✅ **真正的数据库** (SQLite)  
✅ **完整的API接口** (RESTful)  
✅ **前端代理配置** (Vite)  
✅ **API服务层** (Axios)  

---

## 🎯 一键启动（推荐）

打开终端，运行以下命令同时启动前后端：

```bash
npm start
```

这将启动：
- **后端服务器**: http://localhost:3000
- **前端应用**: http://localhost:5173

---

## 📋 分步启动

如果您想分别查看前后端的运行情况：

### 终端 1 - 启动后端

```bash
npm run server:dev
```

您将看到：
```
===========================================
🚀 后端服务器已启动！
📡 监听端口: 3000
🌐 API地址: http://localhost:3000/api
💾 数据库: SQLite (./server/data/tournament.db)
===========================================
```

### 终端 2 - 启动前端

```bash
npm run dev
```

您将看到：
```
VITE v6.3.5  ready in xxx ms
➜  Local:   http://localhost:5173/
```

---

## 🔐 默认登录信息

- **用户名**: `admin`
- **密码**: `123456`

---

## 📊 数据库位置

数据库文件自动创建在：
```
server/data/tournament.db
```

---

## 🧪 测试API

在浏览器中访问：http://localhost:3000/api/health

或使用curl：
```bash
curl http://localhost:3000/api/health
```

应该返回：
```json
{"status":"ok","message":"后端服务器运行正常"}
```

---

## 📚 主要API端点

### 认证
- POST `/api/auth/login` - 用户登录

### 比赛管理
- GET `/api/tournaments` - 获取所有比赛
- GET `/api/tournaments/:id` - 获取单个比赛
- POST `/api/tournaments` - 创建新比赛

### 选手管理
- GET `/api/players/tournament/:tournamentId` - 获取比赛选手
- POST `/api/players` - 添加选手
- PUT `/api/players/:id` - 更新选手

### 对阵管理
- GET `/api/matches/tournament/:tournamentId` - 获取比赛对阵
- POST `/api/matches` - 创建对阵
- PUT `/api/matches/:id` - 更新对阵结果

完整API文档请查看：[server/README.md](server/README.md)

---

## 🛠️ 可用的npm命令

| 命令 | 说明 |
|------|------|
| `npm start` | 同时启动前后端（推荐） |
| `npm run dev` | 仅启动前端 |
| `npm run server` | 启动后端（生产模式） |
| `npm run server:dev` | 启动后端（开发模式，自动重启） |
| `npm run build` | 构建生产版本 |

---

## ❓ 常见问题

### Q: 端口被占用怎么办？

**后端端口 (3000)**：  
修改 `server/index.cjs` 中的 `PORT` 变量

**前端端口 (5173)**：  
Vite会自动尝试下一个可用端口

### Q: 数据没有保存？

确保后端服务器正在运行。前端需要通过API与后端通信才能保存数据。

### Q: 如何重置数据？

删除数据库文件：
```bash
# Windows
del server\data\tournament.db

# Linux/Mac
rm server/data/tournament.db
```

重新启动服务器会自动创建新数据库。

### Q: 如何查看数据库内容？

使用 [DB Browser for SQLite](https://sqlitebrowser.org/) 打开 `server/data/tournament.db`

---

## 📖 更多文档

- [数据库系统详细说明](DATABASE_SETUP.md)
- [后端API文档](server/README.md)
- [项目主文档](README.md)

---

## ⚠️ 重要提示

### 从localStorage迁移

如果您之前使用了localStorage存储数据，那些数据不会自动迁移到新数据库。新数据库是一个全新的开始。

### 生产环境部署

当前配置适合开发环境。如果要部署到生产环境，建议：

1. 使用环境变量管理配置
2. 使用bcrypt加密密码
3. 使用JWT进行身份验证
4. 配置HTTPS
5. 考虑使用MySQL或PostgreSQL替代SQLite

---

## 🎉 开始使用

运行以下命令开始：

```bash
npm start
```

然后在浏览器中打开 http://localhost:5173

Happy Coding! 🚀



