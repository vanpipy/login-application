export interface CodeData {
  code: string
  expiresAt: number
  errorCount: number
  lockedUntil: number | null
}

export interface SessionData {
  phone: string
  createdAt: number
  lastActiveAt: number
  lastLoginAt: number
  lastDeviceId: string
  deviceId: string
}

export interface SendRecord {
  lastSendAt: number
}

export interface Store {
  saveCode(phone: string, code: string, expiresAt: number): void
  getCode(phone: string): CodeData | null
  deleteCode(phone: string): void
  incrementErrorCount(phone: string): void
  resetErrorCount(phone: string): void
  lockPhone(phone: string, lockMinutes: number): void
  isLocked(phone: string): boolean
  
  saveSession(token: string, data: Omit<SessionData, 'createdAt' | 'lastActiveAt' | 'lastLoginAt'>): void
  getSession(token: string): SessionData | null
  getSessionByPhone(phone: string): SessionData | null
  updateSessionActive(token: string): void
  deleteSession(token: string): void
  deleteSessionByPhone(phone: string): void
  
  saveSendRecord(phone: string, timestamp: number): void
  canSendCode(phone: string, intervalSeconds: number, now: number): boolean
}

export function createStore(): Store {
  const codes = new Map<string, CodeData>()
  const sessions = new Map<string, SessionData>()
  const sendRecords = new Map<string, SendRecord>()
  const phoneToToken = new Map<string, string>()

  return {
    saveCode(phone: string, code: string, expiresAt: number): void {
      codes.set(phone, {
        code,
        expiresAt,
        errorCount: 0,
        lockedUntil: null,
      })
    },

    getCode(phone: string): CodeData | null {
      const data = codes.get(phone)
      if (!data) return null
      
      // 检查是否过期
      if (data.expiresAt < Date.now()) {
        codes.delete(phone)
        return null
      }
      
      return data
    },

    deleteCode(phone: string): void {
      codes.delete(phone)
    },

    incrementErrorCount(phone: string): void {
      const data = codes.get(phone)
      if (data) {
        data.errorCount++
      }
    },

    resetErrorCount(phone: string): void {
      const data = codes.get(phone)
      if (data) {
        data.errorCount = 0
      }
    },

    lockPhone(phone: string, lockMinutes: number): void {
      const data = codes.get(phone)
      if (data) {
        data.lockedUntil = Date.now() + lockMinutes * 60 * 1000
      }
    },

    isLocked(phone: string): boolean {
      const data = codes.get(phone)
      if (!data || !data.lockedUntil) return false
      
      if (data.lockedUntil < Date.now()) {
        data.lockedUntil = null
        return false
      }
      
      return true
    },

    saveSession(
      token: string,
      data: Omit<SessionData, 'createdAt' | 'lastActiveAt' | 'lastLoginAt'>
    ): void {
      const now = Date.now()
      const existing = sessions.get(token)
      
      // 如果手机号已存在其他会话，先删除旧的
      const existingByPhone = phoneToToken.get(data.phone)
      if (existingByPhone && existingByPhone !== token) {
        sessions.delete(existingByPhone)
      }
      
      sessions.set(token, {
        ...data,
        createdAt: existing?.createdAt || now,
        lastActiveAt: now,
        lastLoginAt: existing?.lastLoginAt || now,
      })
      
      // 更新 phone -> token 映射
      phoneToToken.set(data.phone, token)
    },

    getSession(token: string): SessionData | null {
      const session = sessions.get(token)
      if (!session) return null
      
      // 更新活跃时间
      session.lastActiveAt = Date.now()
      return session
    },

    getSessionByPhone(phone: string): SessionData | null {
      const token = phoneToToken.get(phone)
      if (!token) return null
      return sessions.get(token) || null
    },

    updateSessionActive(token: string): void {
      const session = sessions.get(token)
      if (session) {
        session.lastActiveAt = Date.now()
      }
    },

    deleteSession(token: string): void {
      const session = sessions.get(token)
      if (session) {
        phoneToToken.delete(session.phone)
      }
      sessions.delete(token)
    },

    deleteSessionByPhone(phone: string): void {
      const token = phoneToToken.get(phone)
      if (token) {
        sessions.delete(token)
        phoneToToken.delete(phone)
      }
    },

    saveSendRecord(phone: string, timestamp: number): void {
      sendRecords.set(phone, { lastSendAt: timestamp })
    },

    canSendCode(phone: string, intervalSeconds: number, now: number): boolean {
      const record = sendRecords.get(phone)
      if (!record) return true
      
      return now - record.lastSendAt >= intervalSeconds * 1000
    },
  }
}

// 全局单例 Store
let globalStore: Store | null = null

export function getStore(): Store {
  if (!globalStore) {
    globalStore = createStore()
  }
  return globalStore
}

export function resetStore(): void {
  globalStore = createStore()
}
