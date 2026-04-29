# 🐳 Docker 部署指南

本项目支持 Docker 容器化部署，提供开发和生产两种模式。

## 目录结构

```
docker/
├── docker-compose.yml        # 开发模式配置 (Mock API)
├── docker-compose.dev.yml    # 生产模式配置 (Real API)
├── Dockerfile.client         # 前端构建镜像
├── Dockerfile.server        # 后端构建镜像
├── Dockerfile.client.dev     # 前端开发镜像
└── Dockerfile.server.dev    # 后端开发镜像
```

## 快速开始

### 方式一: Docker Compose (推荐)

```bash
# 进入项目目录
cd exam

# 启动所有服务 (Mock 模式)
docker-compose -f docker/docker-compose.yml up -d

# 或使用相对路径
docker-compose up -d
```

### 方式二: 单独启动

```bash
# 构建并启动前端
docker build -f docker/Dockerfile.client -t phone-login-client .
docker run -p 5173:5173 phone-login-client

# 构建并启动后端
docker build -f docker/Dockerfile.server -t phone-login-server .
docker run -p 3001:3001 phone-login-server
```

## 访问服务

| 服务 | 地址 | 说明 |
|------|------|------|
| 前端 | http://localhost:5173 | Mock 模式 |
| 后端 | http://localhost:3001 | API 服务 |
| 健康检查 | http://localhost:3001/health | 服务状态 |

## 生产模式

生产模式使用 Real API，需要先启动后端：

```bash
# 启动所有服务 (Real API 模式)
docker-compose -f docker/docker-compose.dev.yml up -d
```

## 常用命令

```bash
# 查看容器状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f client
docker-compose logs -f server

# 停止服务
docker-compose down

# 重新构建
docker-compose build --no-cache

# 进入容器
docker exec -it phone-login-client sh
docker exec -it phone-login-server sh
```

## 开发模式热重载

开发模式挂载了源代码目录，支持热重载：

```bash
# 使用开发配置
docker-compose -f docker/docker-compose.yml up -d

# 修改代码后会自动重载
```

## 环境变量

### 前端环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_USE_MOCK` | `true` | Mock/Real API 模式 |
| `VITE_API_BASE` | `http://localhost:3001` | API 地址 |

### 后端环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3001` | 服务端口 |
| `CODE_LENGTH` | `6` | 验证码长度 |
| `CODE_EXPIRE_MINUTES` | `5` | 验证码有效期 |
| `SEND_INTERVAL_SECONDS` | `60` | 发送间隔 |
| `MAX_ERROR_ATTEMPTS` | `5` | 最大错误次数 |
| `LOCK_DURATION_MINUTES` | `15` | 锁定时长 |

## 自定义配置

修改 `docker-compose.yml` 中的 `environment` 部分：

```yaml
server:
  environment:
    - CODE_EXPIRE_MINUTES=10
    - MAX_ERROR_ATTEMPTS=3
```

## 清理

```bash
# 停止并删除容器
docker-compose down

# 删除镜像
docker rmi phone-login-client phone-login-server

# 删除所有未使用的镜像
docker image prune -f
```

## 故障排除

### 端口冲突

```bash
# 检查端口占用
lsof -i :5173
lsof -i :3001

# 修改 docker-compose.yml 中的端口映射
```

### 容器无法启动

```bash
# 查看详细日志
docker-compose logs --tail=100
```

## Docker 要求

- Docker >= 20.10
- Docker Compose >= 2.0
