import { describe, it, expect, beforeEach } from 'vitest'
import { MockServer, createMockServer } from '../mockServer.js'

describe('MockServer', () => {
  let mockServer: MockServer

  beforeEach(() => {
    mockServer = createMockServer()
  })

  describe('发送验证码', () => {
    it('should send code successfully for default user', async () => {
      const result = await mockServer.sendCode('13800010002')
      
      expect(result.success).toBe(true)
    })

    it('should reject unregistered phone', async () => {
      const result = await mockServer.sendCode('13900000000')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('该手机号未注册')
    })

    it('should reject when sending too frequently', async () => {
      await mockServer.sendCode('13800010002')
      const result = await mockServer.sendCode('13800010002')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('发送太频繁，请稍后再试')
    })
  })

  describe('验证登录', () => {
    it('should login successfully with default credentials', async () => {
      await mockServer.sendCode('13800010002')
      
      const result = await mockServer.verify('13800010002', '123456', 'device-001')
      
      expect(result.success).toBe(true)
      expect(result.token).toBeDefined()
      expect(result.otherDeviceLoggedIn).toBe(false)
    })

    it('should reject wrong code', async () => {
      await mockServer.sendCode('13800010002')
      
      const result = await mockServer.verify('13800010002', '000000', 'device-001')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('验证码错误，请重新输入')
    })

    it('should reject when code expired', async () => {
      const result = await mockServer.verify('13800010002', '123456', 'device-001')
      
      expect(result.success).toBe(false)
      expect(result.message).toBe('验证码已过期，请重新获取')
    })

    it('should detect other device login', async () => {
      // 设置旧会话（来自其他设备）
      mockServer.setExistingSession('13800010002', 'device-old')
      
      // 先发送验证码
      await mockServer.sendCode('13800010002')
      
      // 从当前设备验证
      const result = await mockServer.verify('13800010002', '123456', 'device-001')
      
      expect(result.success).toBe(true)
      expect(result.otherDeviceLoggedIn).toBe(true)
    })
  })

  describe('检查会话', () => {
    it('should return logged in status for valid token', async () => {
      await mockServer.sendCode('13800010002')
      const verifyResult = await mockServer.verify('13800010002', '123456', 'device-001')
      
      const sessionResult = await mockServer.checkSession(verifyResult.token!)
      
      expect(sessionResult.loggedIn).toBe(true)
      expect(sessionResult.phone).toBe('13800010002')
    })

    it('should return not logged in for invalid token', async () => {
      const result = await mockServer.checkSession('invalid-token')
      
      expect(result.loggedIn).toBe(false)
    })
  })

  describe('退出登录', () => {
    it('should logout successfully', async () => {
      await mockServer.sendCode('13800010002')
      const verifyResult = await mockServer.verify('13800010002', '123456', 'device-001')
      
      const logoutResult = await mockServer.logout(verifyResult.token!)
      
      expect(logoutResult.success).toBe(true)
      
      // 验证 token 已失效
      const sessionResult = await mockServer.checkSession(verifyResult.token!)
      expect(sessionResult.loggedIn).toBe(false)
    })
  })

  describe('网络延迟模拟', () => {
    it('should simulate network delay', async () => {
      const start = Date.now()
      await mockServer.sendCode('13800010002')
      const duration = Date.now() - start
      
      // 延迟应该在 300-700ms 之间
      expect(duration).toBeGreaterThanOrEqual(300)
      expect(duration).toBeLessThan(1000)
    })
  })
})
