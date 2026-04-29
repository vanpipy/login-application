import { describe, it, expect, beforeEach } from 'vitest'
import { AuthService, createAuthService } from '../auth.js'
import { Store, createStore } from '../../db/store.js'
import { AppConfig, loadConfig } from '../../config/index.js'

describe('AuthService', () => {
  let store: Store
  let config: AppConfig
  let authService: AuthService

  beforeEach(() => {
    store = createStore()
    config = loadConfig()
    authService = createAuthService(store, config)
  })

  describe('发送验证码', () => {
    it('should send code successfully for default user', async () => {
      const result = await authService.sendCode('13800010002')
      
      expect(result.success).toBe(true)
    })

    it('should send code successfully for whitelist user', async () => {
      const result = await authService.sendCode('13800138000')
      
      expect(result.success).toBe(true)
    })

    it('should reject unregistered phone', async () => {
      const result = await authService.sendCode('13900000000')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('该手机号未注册')
    })

    it('should reject when sending too frequently', async () => {
      await authService.sendCode('13800010002')
      const result = await authService.sendCode('13800010002')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('发送太频繁，请稍后再试')
    })

    it('should reject locked phone', async () => {
      store.saveCode('13800010002', '123456', Date.now() + 5 * 60 * 1000)
      store.lockPhone('13800010002', 15)
      
      const result = await authService.sendCode('13800010002')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('账号已锁定，请15分钟后再试')
    })
  })

  describe('验证登录', () => {
    it('should login successfully after sending code', async () => {
      // 先发送验证码
      await authService.sendCode('13800010002')
      
      const result = await authService.verify('13800010002', '123456', 'device-001')
      
      expect(result.success).toBe(true)
      expect(result.token).toBeDefined()
      expect(result.otherDeviceLoggedIn).toBe(false)
    })

    it('should reject wrong code', async () => {
      // 先发送验证码
      await authService.sendCode('13800010002')
      
      const result = await authService.verify('13800010002', '000000', 'device-001')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('验证码错误，请重新输入')
    })

    it('should reject unregistered phone', async () => {
      const result = await authService.verify('13900000000', '123456', 'device-001')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('该手机号未注册')
    })

    it('should lock after max error attempts', async () => {
      // 先发送验证码
      await authService.sendCode('13800010002')
      
      // 5次错误
      for (let i = 0; i < 5; i++) {
        await authService.verify('13800010002', 'wrong', 'device-001')
      }
      
      const result = await authService.verify('13800010002', 'wrong', 'device-001')
      
      expect(result.success).toBe(false)
      expect(result.message).toContain('锁定')
    })

    it('should detect other device login', async () => {
      // 直接设置一个已存在的会话（模拟用户已在其他设备登录）
      store.saveSession('old-token', {
        phone: '13800010002',
        deviceId: 'device-other',
        lastDeviceId: 'device-other',
      })
      
      // 当前设备尝试登录
      await authService.sendCode('13800010002')
      const result = await authService.verify('13800010002', '123456', 'device-001')
      
      expect(result.success).toBe(true)
      expect(result.otherDeviceLoggedIn).toBe(true)
    })

    it('should not detect other device for same device', async () => {
      // 直接设置一个已存在的会话（同一设备）
      store.saveSession('old-token', {
        phone: '13800010002',
        deviceId: 'device-001',
        lastDeviceId: 'device-001',
      })
      
      // 同一设备再次登录
      await authService.sendCode('13800010002')
      const result = await authService.verify('13800010002', '123456', 'device-001')
      
      expect(result.success).toBe(true)
      expect(result.otherDeviceLoggedIn).toBe(false)
    })
  })

  describe('检查会话', () => {
    it('should return logged in status for valid token', async () => {
      // 先发送验证码
      await authService.sendCode('13800010002')
      
      const verifyResult = await authService.verify('13800010002', '123456', 'device-001')
      
      const sessionResult = await authService.checkSession(verifyResult.token!)
      
      expect(sessionResult.loggedIn).toBe(true)
      expect(sessionResult.phone).toBe('13800010002')
    })

    it('should return not logged in for invalid token', async () => {
      const result = await authService.checkSession('invalid-token')
      
      expect(result.loggedIn).toBe(false)
    })
  })

  describe('退出登录', () => {
    it('should logout successfully', async () => {
      const verifyResult = await authService.verify('13800010002', '123456', 'device-001')
      
      const logoutResult = await authService.logout(verifyResult.token!)
      
      expect(logoutResult.success).toBe(true)
      
      // 验证 token 已失效
      const sessionResult = await authService.checkSession(verifyResult.token!)
      expect(sessionResult.loggedIn).toBe(false)
    })
  })
})
