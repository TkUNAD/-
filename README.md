# 台球比赛管理系统

这是一个基于Vue 3、TypeScript和Element Plus开发的台球比赛管理系统，用于管理台球比赛的报名、分组、预赛和正赛流程。

## 系统功能

系统包含以下主要功能模块：

1. **报名系统**：
   - 选手信息录入（姓名、扑克牌花色和点数）
   - 扑克牌抽取分组功能

2. **预赛系统**：
   - 小组循环赛管理
   - 比赛结果记录
   - 晋级选手确定

3. **正赛系统**：
   - 淘汰赛对阵图
   - 比赛结果记录
   - 冠军产生

## 技术栈

- Vue 3
- TypeScript
- Pinia (状态管理)
- Vue Router
- Element Plus (UI组件库)
- Vite (构建工具)

## 项目结构

```
vue_tq_1/
├── public/              # 静态资源
├── src/
│   ├── assets/          # 样式和图片资源
│   ├── components/      # 通用组件
│   ├── router/          # 路由配置
│   ├── stores/          # Pinia状态管理
│   ├── views/           # 页面视图组件
│   ├── App.vue          # 根组件
│   └── main.ts          # 入口文件
├── index.html           # HTML模板
└── package.json         # 项目依赖
```

## 安装和运行

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

## 使用流程

1. 在报名系统中添加选手信息
2. 使用扑克牌进行分组
3. 在预赛系统中开始小组循环赛
4. 记录预赛比赛结果并完成预赛
5. 在正赛系统中开始淘汰赛
6. 记录正赛比赛结果并产生冠军

## 注意事项

- 至少需要8名选手才能进行分组
- 每个组的前两名将晋级正赛
- 所有预赛比赛结果都必须记录后才能完成预赛
- 每轮正赛的所有比赛结果都必须记录后才能进入下一轮

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).
