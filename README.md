# Tomie Blog

基于 Vue 3 + Express + MySQL 的公共博客平台。

## 功能特性

- 用户注册/登录，JWT 鉴权
- 博客发布（Markdown），管理员审核机制
- 分类、标签管理
- 评论、点赞、关注
- 暗色/亮色主题切换
- 响应式设计

## 技术栈

- **前端**: Vue 3 + Vite + Tailwind CSS + Pinia
- **后端**: Node.js + Express + MySQL (mysql2)
- **部署**: Docker Compose

## 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 1. 创建环境变量文件
cp .env.example .env
# 编辑 .env 填入数据库密码和 JWT 密钥

# 2. 启动
cd docker
docker-compose up -d --build

# 3. 访问
# 前端: http://localhost
# 后端 API: http://localhost:3001/api
```

### 方式二：本地开发

```bash
# 启动 MySQL 后执行 database/init.sql 初始化数据库

# 后端
cd backend
cp ../.env.example .env
# 编辑 .env 填入数据库连接信息
npm install
npm run dev

# 前端
cd frontend
cp .env.example .env.development
npm install
npm run dev
```

## 项目结构

```
blog-platform/
├── frontend/          # Vue 3 前端
├── backend/           # Express 后端 API
├── database/          # SQL 初始化脚本
├── docker/            # Docker 配置文件
├── .env.example       # 环境变量模板
└── docker-compose.yml
```

## 默认账号

启动后需通过注册页面创建账号，或在数据库中手动插入管理员角色用户。

## License

MIT
