import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { config, loadConfig } from './config/index.js'
import { createStore } from './db/store.js'
import { createAuthService } from './services/auth.js'
import { createAuthRouter } from './routes/auth.js'

async function main() {
  const app = express()
  const port = Number(process.env.PORT) || 3001

  // 中间件
  app.use(cors())
  app.use(express.json())

  // 初始化服务
  const store = createStore()
  const authService = createAuthService(store, config)
  const authRouter = createAuthRouter(authService)

  // 路由
  app.use('/api', authRouter)

  // 健康检查
  app.get('/health', (_, res) => {
    res.json({ status: 'ok', timestamp: Date.now() })
  })

  // 启动服务器
  app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`)
    console.log('📋 Config:', {
      codeLength: config.codeLength,
      codeExpireMinutes: config.codeExpireMinutes,
      sendIntervalSeconds: config.sendIntervalSeconds,
      maxErrorAttempts: config.maxErrorAttempts,
      lockDurationMinutes: config.lockDurationMinutes,
      whitelist: config.whitelist,
      defaultUsers: config.defaultUsers,
    })
  })
}

main().catch(console.error)
