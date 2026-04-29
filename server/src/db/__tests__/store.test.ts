import { describe, it, expect, beforeEach } from 'vitest'
import { Store, createStore } from '../store.js'

describe('Store', () => {
  let store: Store

  beforeEach(() => {
    store = createStore()
  })

  describe('验证码存储', () => {
    it('should save and get verification code', () => {
      store.saveCode('13800010002', '123456', Date.now() + 5 * 60 * 1000)
      
      const codeData = store.getCode('13800010002')
      expect(codeData).not.toBeNull()
      expect(codeData?.code).toBe('123456')
    })

    it('should delete code after verification', () => {
      store.saveCode('13800010002', '123456', Date.now() + 5 * 60 * 1000)
      store.deleteCode('13800010002')
      
      const codeData = store.getCode('13800010002')
      expect(codeData).toBeNull()
    })

    it('should return null for expired code', () => {
      store.saveCode('13800010002', '123456', Date.now() - 1000) // 过期时间戳
      
      const codeData = store.getCode('13800010002')
      expect(codeData).toBeNull()
    })
  })

  describe('会话存储', () => {
    it('should save and get session', () => {
      store.saveSession('token123', {
        phone: '13800010002',
        deviceId: 'device-001',
        lastDeviceId: 'device-001',
      })
      
      const session = store.getSession('token123')
      expect(session).not.toBeNull()
      expect(session?.phone).toBe('13800010002')
    })

    it('should update session lastLoginAt', () => {
      store.saveSession('token123', {
        phone: '13800010002',
        deviceId: 'device-002',
        lastDeviceId: 'device-001',
      })
      
      const session = store.getSession('token123')
      expect(session?.lastLoginAt).toBeDefined()
      expect(session?.lastDeviceId).toBe('device-001')
    })
  })

  describe('发送记录', () => {
    it('should track send frequency', () => {
      const now = Date.now()
      store.saveSendRecord('13800010002', now)
      
      expect(store.canSendCode('13800010002', 60, now)).toBe(false)
      expect(store.canSendCode('13800010002', 60, now + 61 * 1000)).toBe(true)
    })
  })

  describe('锁定功能', () => {
    it('should track error count', () => {
      const phone = '13800010002'
      store.saveCode(phone, '123456', Date.now() + 5 * 60 * 1000)
      
      store.incrementErrorCount(phone)
      store.incrementErrorCount(phone)
      store.incrementErrorCount(phone)
      
      const codeData = store.getCode(phone)
      expect(codeData?.errorCount).toBe(3)
    })

    it('should lock phone when explicitly called', () => {
      const phone = '13800010002'
      store.saveCode(phone, '123456', Date.now() + 5 * 60 * 1000)
      store.lockPhone(phone, 15)
      
      const codeData = store.getCode(phone)
      expect(codeData?.lockedUntil).toBeGreaterThan(Date.now())
    })

    it('should check if phone is locked', () => {
      const phone = '13800010002'
      store.saveCode(phone, '123456', Date.now() + 5 * 60 * 1000)
      store.lockPhone(phone, 15)
      
      expect(store.isLocked(phone)).toBe(true)
    })

    it('should unlock after lock duration expires', () => {
      const phone = '13800010002'
      store.saveCode(phone, '123456', Date.now() + 5 * 60 * 1000)
      // 手动设置过期时间
      const codeData = store.getCode(phone)
      if (codeData) {
        codeData.lockedUntil = Date.now() - 1000 // 已过期
      }
      
      expect(store.isLocked(phone)).toBe(false)
    })
  })
})
