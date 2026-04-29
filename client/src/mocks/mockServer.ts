// Mock 配置
const MOCK_CONFIG = {
  defaultUsers: ['13800010002'],
  defaultCode: '123456',
  whitelist: ['13800010002', '13800138000'],
  codeExpireMinutes: 5,
  sendIntervalSeconds: 60,
  maxErrorAttempts: 5,
  lockDurationMinutes: 15,
  networkDelay: 500, // ms
}

// 存储结构
interface CodeData {
  code: string
  expiresAt: number
  errorCount: number
  lockedUntil: number | null
}

interface SessionData {
  token: string
  phone: string
  deviceId: string
  lastDeviceId: string
  createdAt: number
}

export interface MockServer {
  sendCode(phone: string): Promise<{ success: boolean; message?: string }>
  verify(phone: string, code: string, deviceId: string): Promise<{
    success: boolean
    token?: string
    message?: string
    otherDeviceLoggedIn?: boolean
  }>
  checkSession(token: string): Promise<{ loggedIn: boolean; phone?: string }>
  logout(token: string): Promise<{ success: boolean }>
  setExistingSession(phone: string, lastDeviceId: string): void
  reset(): void
}

function generateToken(): string {
  return 'mock-token-' + Math.random().toString(36).substring(2, 15)
}

function generateCode(): string {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += Math.floor(Math.random() * 10)
  }
  return code
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function isPhoneRegistered(phone: string): boolean {
  return MOCK_CONFIG.whitelist.includes(phone) || MOCK_CONFIG.defaultUsers.includes(phone)
}

export function createMockServer(): MockServer {
  const codes = new Map<string, CodeData>()
  const sessions = new Map<string, SessionData>()
  const phoneToToken = new Map<string, string>()
  const sendRecords = new Map<string, number>()

  return {
    async sendCode(phone: string): Promise<{ success: boolean; message?: string }> {
      // 模拟网络延迟
      await delay(MOCK_CONFIG.networkDelay + Math.random() * 200)

      // 检查手机号格式
      if (!/^1\d{10}$/.test(phone)) {
        return { success: false, message: '请输入正确的手机号' }
      }

      // 检查是否锁定
      const codeData = codes.get(phone)
      if (codeData?.lockedUntil && codeData.lockedUntil > Date.now()) {
        return { success: false, message: `账号已锁定，请${MOCK_CONFIG.lockDurationMinutes}分钟后再试` }
      }

      // 检查是否注册
      if (!isPhoneRegistered(phone)) {
        return { success: false, message: '该手机号未注册' }
      }

      // 检查发送频率
      const lastSendAt = sendRecords.get(phone)
      if (lastSendAt && Date.now() - lastSendAt < MOCK_CONFIG.sendIntervalSeconds * 1000) {
        return { success: false, message: '发送太频繁，请稍后再试' }
      }

      // 生成验证码
      const code = MOCK_CONFIG.defaultUsers.includes(phone)
        ? MOCK_CONFIG.defaultCode
        : generateCode()

      codes.set(phone, {
        code,
        expiresAt: Date.now() + MOCK_CONFIG.codeExpireMinutes * 60 * 1000,
        errorCount: 0,
        lockedUntil: null,
      })
      sendRecords.set(phone, Date.now())

      console.log(`[Mock SMS] 发送给 ${phone}: 您的验证码是 ${code}`)

      return { success: true }
    },

    async verify(phone: string, code: string, deviceId: string): Promise<{
      success: boolean
      token?: string
      message?: string
      otherDeviceLoggedIn?: boolean
    }> {
      await delay(MOCK_CONFIG.networkDelay + Math.random() * 200)

      // 检查手机号格式
      if (!/^1\d{10}$/.test(phone)) {
        return { success: false, message: '请输入正确的手机号' }
      }

      // 检查是否锁定
      const codeData = codes.get(phone)
      if (codeData?.lockedUntil && codeData.lockedUntil > Date.now()) {
        return { success: false, message: `账号已锁定，请${MOCK_CONFIG.lockDurationMinutes}分钟后再试` }
      }

      // 检查是否注册
      if (!isPhoneRegistered(phone)) {
        return { success: false, message: '该手机号未注册' }
      }

      // 检查验证码
      if (!codeData) {
        return { success: false, message: '验证码已过期，请重新获取' }
      }

      if (codeData.code !== code) {
        codeData.errorCount++

        if (codeData.errorCount >= MOCK_CONFIG.maxErrorAttempts) {
          codeData.lockedUntil = Date.now() + MOCK_CONFIG.lockDurationMinutes * 60 * 1000
          return { success: false, message: `验证失败次数过多，请${MOCK_CONFIG.lockDurationMinutes}分钟后再试` }
        }

        return { success: false, message: '验证码错误，请重新输入' }
      }

      // 验证成功，重置计数
      codeData.errorCount = 0

      // 检查多设备登录
      let otherDeviceLoggedIn = false
      const existingToken = phoneToToken.get(phone)
      if (existingToken) {
        const existingSession = sessions.get(existingToken)
        if (existingSession && existingSession.lastDeviceId !== deviceId) {
          otherDeviceLoggedIn = true
        }
      }

      // 生成 token
      const token = generateToken()
      sessions.set(token, {
        token,
        phone,
        deviceId,
        lastDeviceId: deviceId,
        createdAt: Date.now(),
      })
      phoneToToken.set(phone, token)

      // 删除验证码
      codes.delete(phone)

      return { success: true, token, otherDeviceLoggedIn }
    },

    async checkSession(token: string): Promise<{ loggedIn: boolean; phone?: string }> {
      await delay(100)

      const session = sessions.get(token)
      if (!session) {
        return { loggedIn: false }
      }

      return { loggedIn: true, phone: session.phone }
    },

    async logout(token: string): Promise<{ success: boolean }> {
      await delay(100)

      const session = sessions.get(token)
      if (session) {
        phoneToToken.delete(session.phone)
        sessions.delete(token)
      }

      return { success: true }
    },

    setExistingSession(phone: string, lastDeviceId: string): void {
      const token = generateToken()
      sessions.set(token, {
        token,
        phone,
        deviceId: lastDeviceId,
        lastDeviceId,
        createdAt: Date.now() - 10000,
      })
      phoneToToken.set(phone, token)
    },

    reset(): void {
      codes.clear()
      sessions.clear()
      phoneToToken.clear()
      sendRecords.clear()
    },
  }
}

// 默认导出
export const mockServer = createMockServer()
