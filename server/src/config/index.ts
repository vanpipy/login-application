import 'dotenv/config'

export interface AppConfig {
  codeLength: number
  codeExpireMinutes: number
  sendIntervalSeconds: number
  maxErrorAttempts: number
  lockDurationMinutes: number
  whitelist: string[]
  defaultUsers: string[]
  defaultCode: string
}

const DEFAULT_CONFIG: AppConfig = {
  codeLength: 6,
  codeExpireMinutes: 5,
  sendIntervalSeconds: 60,
  maxErrorAttempts: 5,
  lockDurationMinutes: 15,
  whitelist: ['13800010002', '13800138000'],
  defaultUsers: ['13800010002'],
  defaultCode: '123456',
}

export function loadConfig(): AppConfig {
  return {
    codeLength: Number(process.env.CODE_LENGTH) || DEFAULT_CONFIG.codeLength,
    codeExpireMinutes: Number(process.env.CODE_EXPIRE_MINUTES) || DEFAULT_CONFIG.codeExpireMinutes,
    sendIntervalSeconds: Number(process.env.SEND_INTERVAL_SECONDS) || DEFAULT_CONFIG.sendIntervalSeconds,
    maxErrorAttempts: Number(process.env.MAX_ERROR_ATTEMPTS) || DEFAULT_CONFIG.maxErrorAttempts,
    lockDurationMinutes: Number(process.env.LOCK_DURATION_MINUTES) || DEFAULT_CONFIG.lockDurationMinutes,
    whitelist: process.env.WHITELIST_PHONES 
      ? process.env.WHITELIST_PHONES.split(',') 
      : DEFAULT_CONFIG.whitelist,
    defaultUsers: process.env.DEFAULT_USERS 
      ? process.env.DEFAULT_USERS.split(',') 
      : DEFAULT_CONFIG.defaultUsers,
    defaultCode: process.env.DEFAULT_CODE || DEFAULT_CONFIG.defaultCode,
  }
}

export const config = loadConfig()
