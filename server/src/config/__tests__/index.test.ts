import { describe, it, expect, beforeEach } from 'vitest'
import { loadConfig, AppConfig } from '../index.js'

describe('Server Config', () => {
  describe('loadConfig', () => {
    it('should load default config values', () => {
      const config = loadConfig()
      
      expect(config.codeLength).toBe(6)
      expect(config.codeExpireMinutes).toBe(5)
      expect(config.sendIntervalSeconds).toBe(60)
      expect(config.maxErrorAttempts).toBe(5)
      expect(config.lockDurationMinutes).toBe(15)
    })

    it('should include default users', () => {
      const config = loadConfig()
      
      expect(config.defaultUsers).toContain('13800010002')
      expect(config.defaultCode).toBe('123456')
    })

    it('should include whitelist', () => {
      const config = loadConfig()
      
      expect(config.whitelist).toContain('13800010002')
      expect(config.whitelist).toContain('13800138000')
    })
  })
})
