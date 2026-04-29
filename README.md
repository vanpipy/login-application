# 📱 手机号登录系统

> 推荐使用 [Bun](https://bun.sh/) 作为包管理器和运行时
> 
> 降级支持: Node.js (>=18.0.0)

一个基于 React + Node.js 的手机号验证码登录系统，支持 Mock/Real API 双模式切换。

## 项目结构

```
exam/
├── client/                 # React 前端 (Vite + TypeScript)
│   ├── src/
│   │   ├── api/           # API 服务层 (自动切换 Mock/Real)
│   │   ├── components/     # UI 组件
│   │   │   ├── PhoneInput.tsx       # 手机号输入
│   │   │   ├── VerifyCodeInput.tsx   # 验证码输入
│   │   │   └── CountdownButton.tsx   # 倒计时按钮
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx         # 登录页
│   │   │   └── HomePage.tsx          # 首页
│   │   ├── hooks/          # 自定义 Hooks
│   │   ├── mocks/          # Mock 服务
│   │   └── utils/          # 工具函数
│   └── package.json
│
├── server/                 # Node.js 后端 (Express + TypeScript)
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── routes/        # 认证路由
│   │   ├── services/      # 认证业务逻辑
│   │   ├── db/            # 数据存储
│   │   └── index.ts       # 服务入口
│   └── package.json
│
├── e2e/                    # 端到端测试 (Vitest)
│   ├── tests/
│   │   ├── pages/         # 页面对象 (Page Objects)
│   │   ├── fixtures/      # 测试数据
│   │   ├── utils/        # 测试工具
│   │   ├── login.test.ts  # 登录流程测试
│   │   ├── home.test.ts   # 首页测试
│   │   ├── error-handling.test.ts  # 错误处理测试
│   │   ├── countdown.test.ts      # 倒计时测试
│   │   └── flows.test.ts         # 完整流程测试
│   └── package.json
│
├── docker/                  # Docker 部署配置
│   ├── docker-compose.yml   # 开发模式配置
│   ├── docker-compose.dev.yml  # 生产模式配置
│   ├── Dockerfile.client    # 前端构建镜像
│   ├── Dockerfile.server    # 后端构建镜像
│   └── README.md           # Docker 部署指南
│
├── package.json            # Workspace 根配置
├── tsconfig.json           # TypeScript 配置
├── .gitignore             # Git 忽略配置
├── .dockerignore          # Docker 忽略配置
├── plan.md                # 执行计划文档
└── requirements.md        # 需求文档
```

## 功能特性

### 核心功能 (P0)
- ✅ 手机号输入框（仅数字输入）
- ✅ 格式校验与错误提示
- ✅ 6位验证码输入框（自动跳格、粘贴支持）
- ✅ 发送验证码 + 60秒倒计时
- ✅ 登录验证与状态保持

### 增强功能 (P1)
- ✅ 发送频率限制
- ✅ 输入完成自动提交
- ✅ 登录状态保持 (Session)

### 高级功能 (P2)
- ✅ 记住手机号
- ✅ 多设备登录检测与提示
- ✅ 错误次数锁定机制

## 快速开始

### 前置要求

| 工具 | 版本 | 说明 |
|------|------|------|
| **Bun** | >= 1.0.0 | 推荐，包管理器和运行时 |
| Node.js | >= 18.0.0 | 降级支持 |

> 💡 安装 Bun: `curl -fsSL https://bun.sh/install | bash`

### 1. 安装依赖

```bash
# 安装所有依赖 (workspace)
bun install

# 或分别安装
cd server && bun install
cd ../client && bun install
cd ../e2e && bun install
```

### 2. 启动服务

**开发模式 (Mock API):**
```bash
# 启动前端 (Mock 模式)
bun run dev:client

# (可选) 启动后端 (Real API)
bun run dev:server

# 一键启动全部
bun run dev
```

**生产模式 (Real API):**
```bash
# 1. 修改 client/.env
VITE_USE_MOCK=false
VITE_API_BASE=http://localhost:3001

# 2. 启动后端
bun run dev:server

# 3. 启动前端
bun run dev:client
```

### 3. 访问应用

打开浏览器访问 http://localhost:5173

## 测试账号

> ⚠️ **万能验证码**: `123456` 仅适用于默认用户 `13800010002`

| 手机号 | 类型 | 验证码 | 说明 |
|--------|------|--------|------|
| `13800010002` | ⭐ 默认用户 | `123456` | **万能验证码**，可直接登录 |
| `13800138000` | 白名单 | 随机6位 | 需真实发送验证码 |
| `13900000000` | 未注册 | - | 触发"未注册"错误提示 |

### 快速登录

```
手机号: 13800010002
验证码: 123456
```

> 💡 无需点击"获取验证码"，直接输入上述验证码即可登录。

## API 接口

| Method | Endpoint | 说明 |
|--------|----------|------|
| POST | `/api/send-code` | 发送验证码 |
| POST | `/api/verify` | 验证登录 |
| GET | `/api/check-session` | 检查会话 |
| POST | `/api/logout` | 退出登录 |

## 环境变量

> ⚠️ **重要**: `.env` 文件包含敏感配置，已被 Git 忽略。请根据 `.env.example` 创建本地配置。

### 快速配置

```bash
# 复制示例配置
cp client/.env.example client/.env
cp server/.env.example server/.env
```

### Client 环境变量 (`client/.env`)

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_USE_MOCK` | `true` | `true`=Mock API, `false`=Real API |
| `VITE_API_BASE` | `http://localhost:3001` | Real API 基础地址 |

### Server 环境变量 (`server/.env`)

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3001` | 服务端口 |
| `CODE_LENGTH` | `6` | 验证码长度 |
| `CODE_EXPIRE_MINUTES` | `5` | 验证码有效期 (分钟) |
| `SEND_INTERVAL_SECONDS` | `60` | 发送间隔 (秒) |
| `MAX_ERROR_ATTEMPTS` | `5` | 最大错误次数 |
| `LOCK_DURATION_MINUTES` | `15` | 锁定时长 (分钟) |
| `WHITELIST_PHONES` | `13800010002,13800138000` | 白名单手机号 |
| `DEFAULT_USERS` | `13800010002` | 默认测试用户 |
| `DEFAULT_CODE` | `123456` | 默认测试验证码 |

### Mock vs Real API

```bash
# 开发/测试模式 (默认)
VITE_USE_MOCK=true
# - 使用前端内置 Mock Server
# - 无需启动后端服务
# - 支持白名单校验

# 生产模式
VITE_USE_MOCK=false
VITE_API_BASE=http://localhost:3001
# - 需要启动后端服务
# - 使用真实后端 API
```

## 技术栈

| 层级 | 技术 |
|------|------|
| **包管理** | Bun (推荐) / npm (降级) |
| 前端框架 | React 18 + TypeScript |
| 前端构建 | Vite 5 |
| 后端框架 | Express 4 |
| 后端语言 | Bun / Node.js + TypeScript |
| 数据存储 | 内存存储 (Map) |
| 测试框架 | Vitest |
| CSS | 原生 CSS + Flexbox |

## 运行测试

### 单元测试

```bash
# 运行所有单元测试
bun test

# 客户端测试
bun run test:client

# 服务端测试
bun run test:server

# 监听模式
bun run test:watch
```

### E2E 测试

```bash
# 运行 E2E 测试
bun run test:e2e

# 监听模式
bun run test:e2e:watch

# 带 UI
bun run test:e2e:ui
```

### 所有测试

```bash
# 运行所有测试 (单元 + E2E)
bun run test:all
```

## 构建

```bash
# 构建所有
bun run build

# 单独构建
bun run build:client
bun run build:server
```

## 常用命令

```bash
# 开发
bun run dev              # 启动全部
bun run dev:client       # 启动前端
bun run dev:server       # 启动后端

# 测试
bun run test             # 运行单元测试
bun run test:e2e        # 运行 E2E 测试
bun run test:all         # 运行所有测试
bun run test:watch       # 监听模式

# 构建
bun run build            # 构建所有

# 清理
bun run clean            # 清理构建产物
```

## 测试覆盖

### 单元测试 (client & server)
- 组件测试 (PhoneInput, VerifyCodeInput, CountdownButton)
- Hooks 测试 (useCountdown)
- Mock 服务器测试
- 服务端业务逻辑测试
- 配置文件测试

### E2E 测试
- 登录流程测试 (15+ 测试用例)
- 首页功能测试 (8+ 测试用例)
- 错误处理测试 (13+ 测试用例)
- 倒计时功能测试 (11+ 测试用例)
- 完整用户流程测试 (18+ 测试用例)

**总测试用例**: 60+ 

## Docker 部署

详细文档请参考 [docker/README.md](./docker/README.md)

### 快速启动

```bash
# 使用 Docker Compose 启动 (Mock 模式)
docker-compose -f docker/docker-compose.yml up -d

# 访问 http://localhost:5173
```

### 访问服务

| 服务 | 地址 | 说明 |
|------|------|------|
| 前端 | http://localhost:5173 | Mock 模式 |
| 后端 | http://localhost:3001 | API 服务 |
| 健康检查 | http://localhost:3001/health | 服务状态 |

### 常用命令

```bash
# 启动服务
docker-compose -f docker/docker-compose.yml up -d

# 查看容器状态
docker-compose -f docker/docker-compose.yml ps

# 查看日志
docker-compose -f docker/docker-compose.yml logs -f

# 查看特定服务日志
docker-compose -f docker/docker-compose.yml logs -f client
docker-compose -f docker/docker-compose.yml logs -f server

# 重新构建
docker-compose -f docker/docker-compose.yml build --no-cache

# 进入容器调试
docker exec -it phone-login-client sh
docker exec -it phone-login-server sh

# 停止服务
docker-compose -f docker/docker-compose.yml down

# 生产模式 (Real API)
docker-compose -f docker/docker-compose.dev.yml up -d
```

### 环境要求

| 工具 | 版本 |
|------|------|
| Docker | >= 20.10 |
| Docker Compose | >= 2.0 |

## 项目规划

详细开发计划请参考 [plan.md](./plan.md)

需求文档请参考 [requirements.md](./requirements.md)

代理开发记录请参考 [AGENTS.md](./AGENTS.md)

E2E 测试指南请参考 [e2e/README.md](./e2e/README.md)

Docker 部署指南请参考 [docker/README.md](./docker/README.md)
