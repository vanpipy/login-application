import { v4 as uuidv4 } from 'uuid'
import { Store } from '../db/store.js'
import { AppConfig } from '../config/index.js'

export interface SendCodeResult {
  success: boolean
  message?: string
}

export interface VerifyResult {
  success: boolean
  token?: string
  message?: string
  otherDeviceLoggedIn?: boolean
}

export interface CheckSessionResult {
  loggedIn: boolean
  phone?: string
}

export interface LogoutResult {
  success: boolean
}

export interface AuthService {
  sendCode(phone: string): Promise<SendCodeResult>
  verify(phone: string, code: string, deviceId: string): Promise<VerifyResult>
  checkSession(token: string): Promise<CheckSessionResult>
  logout(token: string): Promise<LogoutResult>
}

function generateCode(length: number): string {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += Math.floor(Math.random() * 10)
  }
  return code
}

function isPhoneRegistered(phone: string, config: AppConfig): boolean {
  return config.whitelist.includes(phone) || config.defaultUsers.includes(phone)
}

export function createAuthService(store: Store, config: AppConfig): AuthService {
  return {
    async sendCode(phone: string): Promise<SendCodeResult> {
      // 1. 检查手机号格式 (11位)
      if (!/^1\d{10}$/.test(phone)) {
        return { success: false, message: '请输入正确的手机号' }
      }

      // 2. 检查是否锁定
      if (store.isLocked(phone)) {
        return { success: false, message: `账号已锁定，请${config.lockDurationMinutes}分钟后再试` }
      }

      // 3. 检查是否注册
      if (!isPhoneRegistered(phone, config)) {
        return { success: false, message: '该手机号未注册' }
      }

      // 4. 检查发送频率
      if (!store.canSendCode(phone, config.sendIntervalSeconds, Date.now())) {
        return { success: false, message: '发送太频繁，请稍后再试' }
      }

      // 5. 生成验证码
      const code = config.defaultUsers.includes(phone) 
        ? config.defaultCode 
        : generateCode(config.codeLength)
      
      const expiresAt = Date.now() + config.codeExpireMinutes * 60 * 1000
      
      // 6. 存储验证码
      store.saveCode(phone, code, expiresAt)
      store.saveSendRecord(phone, Date.now())

      // 7. 模拟发送短信 (实际项目中使用短信服务商)
      console.log(`[Mock SMS] 发送给 ${phone}: 您的验证码是 ${code}`)

      return { success: true }
    },

    async verify(phone: string, code: string, deviceId: string): Promise<VerifyResult> {
      // 1. 检查手机号格式
      if (!/^1\d{10}$/.test(phone)) {
        return { success: false, message: '请输入正确的手机号' }
      }

      // 2. 检查是否锁定
      if (store.isLocked(phone)) {
        return { success: false, message: `账号已锁定，请${config.lockDurationMinutes}分钟后再试` }
      }

      // 3. 检查是否注册
      if (!isPhoneRegistered(phone, config)) {
        return { success: false, message: '该手机号未注册' }
      }

      // 4. 获取验证码
      const codeData = store.getCode(phone)
      
      if (!codeData) {
        return { success: false, message: '验证码已过期，请重新获取' }
      }

      // 5. 验证验证码
      if (code !== codeData.code) {
        store.incrementErrorCount(phone)
        
        // 检查是否达到最大错误次数
        if (codeData.errorCount + 1 >= config.maxErrorAttempts) {
          store.lockPhone(phone, config.lockDurationMinutes)
          return { success: false, message: `验证失败次数过多，请${config.lockDurationMinutes}分钟后再试` }
        }
        
        return { success: false, message: '验证码错误，请重新输入' }
      }

      // 6. 验证成功，重置错误计数
      store.resetErrorCount(phone)

      // 7. 检查多设备登录
      let otherDeviceLoggedIn = false
      const existingSession = store.getSessionByPhone(phone)
      
      if (existingSession && existingSession.lastDeviceId !== deviceId) {
        otherDeviceLoggedIn = true
      }

      // 8. 生成 token
      const token = uuidv4()
      store.saveSession(token, {
        phone,
        deviceId,
        lastDeviceId: existingSession?.lastDeviceId || deviceId,
      })

      // 9. 删除验证码 (一次性使用)
      store.deleteCode(phone)

      return { success: true, token, otherDeviceLoggedIn }
    },

    async checkSession(token: string): Promise<CheckSessionResult> {
      const session = store.getSession(token)
      
      if (!session) {
        return { loggedIn: false }
      }

      return { loggedIn: true, phone: session.phone }
    },

    async logout(token: string): Promise<LogoutResult> {
      store.deleteSession(token)
      return { success: true }
    },
  }
}
