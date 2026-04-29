import { Router, Request, Response } from 'express'
import { AuthService } from '../services/auth.js'

export function createAuthRouter(authService: AuthService): Router {
  const router = Router()

  // 发送验证码
  router.post('/send-code', async (req: Request, res: Response) => {
    try {
      const { phone } = req.body
      
      if (!phone) {
        return res.status(400).json({ success: false, message: '手机号不能为空' })
      }

      const result = await authService.sendCode(phone)
      
      if (result.success) {
        return res.json(result)
      } else {
        return res.status(400).json(result)
      }
    } catch (error) {
      console.error('send-code error:', error)
      return res.status(500).json({ success: false, message: '服务器错误' })
    }
  })

  // 验证登录
  router.post('/verify', async (req: Request, res: Response) => {
    try {
      const { phone, code, deviceId } = req.body
      
      if (!phone || !code) {
        return res.status(400).json({ success: false, message: '参数不完整' })
      }

      const result = await authService.verify(phone, code, deviceId || 'unknown')
      
      if (result.success) {
        return res.json(result)
      } else {
        return res.status(400).json(result)
      }
    } catch (error) {
      console.error('verify error:', error)
      return res.status(500).json({ success: false, message: '服务器错误' })
    }
  })

  // 检查会话
  router.get('/check-session', async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      
      if (!token) {
        return res.json({ loggedIn: false })
      }

      const result = await authService.checkSession(token)
      return res.json(result)
    } catch (error) {
      console.error('check-session error:', error)
      return res.status(500).json({ loggedIn: false })
    }
  })

  // 退出登录
  router.post('/logout', async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      
      if (!token) {
        return res.json({ success: false })
      }

      const result = await authService.logout(token)
      return res.json(result)
    } catch (error) {
      console.error('logout error:', error)
      return res.status(500).json({ success: false })
    }
  })

  return router
}
