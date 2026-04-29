# 📱 手机号登录系统 (Phone Login System)

> AI Coding Agent 开发指南

---

## 开发环境提示

### 包管理器 (Bun)

- 推荐使用 **Bun** 作为包管理器和运行时
- 降级支持: Node.js (>=18.0.0)
- Docker 支持: 容器化部署

```bash
# 安装依赖
bun install

# 安装特定 workspace 依赖
bun install --filter login-client
bun install --filter login-server
bun install --filter login-e2e
```

### Docker 部署

使用 Docker 容器化部署，无需本地安装 Bun/Node.js：

```bash
# 启动所有服务 (Mock 模式)
docker-compose -f docker/docker-compose.yml up -d

# 查看容器状态
docker-compose -f docker/docker-compose.yml ps

# 查看日志
docker-compose -f docker/docker-compose.yml logs -f

# 停止服务
docker-compose -f docker/docker-compose.yml down
```

**Docker 要求**: Docker >= 20.10, Docker Compose >= 2.0

### 项目跳转

```bash
# 跳转到客户端
cd client

# 跳转到服务端
cd server

# 跳转到 E2E 测试
cd e2e
```

### 开发命令

```bash
# 并行启动所有服务 (Mock API)
bun run dev

# 单独启动
bun run dev:client      # 前端 (http://localhost:5173)
bun run dev:server      # 后端 (http://localhost:3001)

# 切换到 Real API 模式
# 修改 client/.env:
VITE_USE_MOCK=false
VITE_API_BASE=http://localhost:3001
```

---

## 测试说明

### 运行测试

```bash
# 运行所有测试
bun run test:all

# 单元测试
bun run test:client     # 客户端测试
bun run test:server      # 服务端测试

# E2E 测试
bun run test:e2e        # 运行 E2E 测试
bun run test:e2e:watch   # 监听模式
bun run test:e2e:ui      # 打开 Vitest UI
```

### 单个测试聚焦

```bash
# 运行特定测试文件
cd e2e && bun vitest run tests/login.test.ts

# 运行特定测试用例
cd e2e && bun vitest run -t "默认用户登录成功"

# 监听模式
cd e2e && bun vitest
```

### 覆盖率报告

```bash
# 生成覆盖率报告
cd e2e && bun run test:coverage
```

### 测试检查清单

- [ ] 提交前运行 `bun run test`
- [ ] 修改导入或移动文件后运行 `bun run lint`
- [ ] 为修改的代码添加或更新测试

---

## 代码风格

### TypeScript

- 使用 `bun-types` 进行类型检查
- 启用严格模式 (`strict: true`)
- 使用 ESNext 模块 (`"module": "ESNext"`)

### 组件规范

```tsx
// 组件示例
import React from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function Component({ value, onChange, disabled }: Props) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    />
  )
}
```

### 测试规范

```typescript
// 使用 Vitest
import { describe, it, expect, vi } from 'vitest'

describe('组件名', () => {
  it('应该做什么', () => {
    expect(true).toBe(true)
  })
})
```

---

## 项目结构

```
exam/
├── client/                 # React 前端 (Vite)
│   └── src/
│       ├── api/           # API 服务层
│       ├── components/    # UI 组件
│       ├── pages/         # 页面
│       ├── hooks/         # 自定义 Hooks
│       ├── mocks/         # Mock 服务器
│       └── utils/         # 工具函数
│
├── server/                 # Node.js 后端 (Express)
│   └── src/
│       ├── config/        # 配置文件
│       ├── routes/        # 路由
│       ├── services/      # 业务逻辑
│       └── db/            # 数据存储
│
├── e2e/                    # E2E 测试 (Vitest)
│   └── tests/
│       ├── pages/         # 页面对象
│       ├── fixtures/      # 测试数据
│       └── utils/         # 测试工具
│
├── docker/                 # Docker 部署配置
│   ├── docker-compose.yml  # 开发模式配置
│   ├── docker-compose.dev.yml  # 生产模式配置
│   └── Dockerfile.*       # 构建镜像
│
├── package.json            # Workspace 配置
└── AGENTS.md              # 本文件
```

---

## API 接口

| Method | Endpoint | 说明 |
|--------|----------|------|
| POST | `/api/send-code` | 发送验证码 |
| POST | `/api/verify` | 验证登录 |
| GET | `/api/check-session` | 检查会话 |
| POST | `/api/logout` | 退出登录 |

---

## 测试账号

| 手机号 | 类型 | 验证码 |
|--------|------|--------|
| `13800010002` | 默认用户 | `123456` |
| `13800138000` | 白名单 | 随机6位 |

---

## 环境变量

### Client (.env)

```env
VITE_USE_MOCK=true
VITE_API_BASE=http://localhost:3001
```

### Server (.env)

```env
PORT=3001
CODE_LENGTH=6
CODE_EXPIRE_MINUTES=5
SEND_INTERVAL_SECONDS=60
MAX_ERROR_ATTEMPTS=5
LOCK_DURATION_MINUTES=15
```

---

## 提交规范

### 标题格式

```
[<workspace>] <描述>

示例:
[client] 添加记住手机号功能
[server] 实现多设备登录检测
[e2e] 添加登录流程测试
```

### 提交前检查

```bash
# 确保所有测试通过
bun run test:all

# 确保代码格式正确
bun run lint

# 构建检查
bun run build
```

---

## 常见问题

### Q: 如何添加新的测试用例？

A: 在 `e2e/tests/` 目录下创建或修改测试文件：

```bash
# 创建新测试文件
touch e2e/tests/my-feature.test.ts

# 添加测试用例
bun run test:e2e -- -t "新功能测试"
```

### Q: 如何调试 E2E 测试？

A: 使用 Vitest UI：

```bash
bun run test:e2e:ui
```

### Q: 如何运行单个 workspace 的命令？

A: 使用 `--filter`：

```bash
bun run test --filter login-client
bun run build --filter login-server
```

### Q: 如何使用 Docker 部署？

A: 使用 Docker Compose：

```bash
# 开发模式 (Mock API)
docker-compose -f docker/docker-compose.yml up -d

# 生产模式 (Real API)
docker-compose -f docker/docker-compose.dev.yml up -d

# 查看状态
docker-compose -f docker/docker-compose.yml ps

# 查看日志
docker-compose -f docker/docker-compose.yml logs -f client
docker-compose -f docker/docker-compose.yml logs -f server

# 停止
docker-compose -f docker/docker-compose.yml down
```

### Q: 如何进入 Docker 容器调试？

A: 使用 `docker exec`：

```bash
docker exec -it phone-login-client sh
docker exec -it phone-login-server sh
```

---

## 更新记录

| 日期 | 版本 | 变更内容 |
|------|------|----------|
| 2026-04-29 | 1.0.0 | 初始版本 |
| 2026-04-29 | 1.1.0 | 添加 E2E 测试 |
| 2026-04-29 | 1.2.0 | 更新为 AGENTS.md 标准格式 |
| 2026-04-29 | 1.3.0 | 添加 Docker 部署配置 |

---

*本文档遵循 [AGENTS.md](https://agents.md/) 标准格式*
