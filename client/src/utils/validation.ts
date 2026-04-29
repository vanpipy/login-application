/**
 * 手机号格式校验
 * 中国大陆手机号：11位，以1开头
 */
const PHONE_REGEX = /^1\d{10}$/

// Mock 模式下的白名单和默认用户配置
export const MOCK_USERS = {
  // 白名单用户（需要发送验证码，但会验证通过）
  whitelist: ['13800138000'],
  // 默认用户（使用万能验证码）
  defaultUsers: ['13800010002'],
  // 万能验证码
  defaultCode: '123456',
}

/**
 * 获取当前环境
 */
function isMockMode(): boolean {
  return import.meta.env.VITE_USE_MOCK !== 'false'
}

/**
 * 校验手机号格式
 * @param phone 手机号
 * @returns 是否有效
 */
export function validatePhone(phone: string): boolean {
  return PHONE_REGEX.test(phone)
}

/**
 * 检查手机号是否在 Mock 白名单中
 * @param phone 手机号
 * @returns 是否在白名单
 */
export function isMockWhitelist(phone: string): boolean {
  return MOCK_USERS.whitelist.includes(phone) || MOCK_USERS.defaultUsers.includes(phone)
}

/**
 * 校验手机号是否可以发送验证码
 * - Mock 模式：白名单或默认用户可以发送
 * - Real 模式：只校验格式
 * @param phone 手机号
 * @returns 是否可以发送
 */
export function canSendCode(phone: string): { valid: boolean; message?: string } {
  // 首先检查格式
  if (!validatePhone(phone)) {
    return { valid: false, message: '请输入正确的手机号' }
  }

  // Mock 模式下检查白名单
  if (isMockMode()) {
    if (!isMockWhitelist(phone)) {
      return { valid: false, message: '该手机号未注册' }
    }
  }

  return { valid: true }
}

/**
 * 校验手机号是否可以提交登录
 * @param phone 手机号
 * @returns 是否可以提交
 */
export function canSubmitLogin(phone: string): { valid: boolean; message?: string } {
  return canSendCode(phone)
}

/**
 * 获取手机号校验错误信息
 * @param phone 手机号
 * @returns 错误信息，如果有效则返回 null
 */
export function isValidPhone(phone: string): string | null {
  if (!phone) {
    return '请输入手机号'
  }
  
  if (!validatePhone(phone)) {
    return '请输入正确的手机号'
  }
  
  return null
}

/**
 * 格式化手机号显示（脱敏）
 * @param phone 手机号
 * @returns 格式化后的手机号，如 138****0002
 */
export function maskPhone(phone: string): string {
  if (phone.length !== 11) {
    return phone
  }
  return phone.substring(0, 3) + '****' + phone.substring(7)
}

/**
 * 纯数字输入过滤
 * @param value 输入值
 * @returns 只包含数字的值
 */
export function filterNumericInput(value: string): string {
  return value.replace(/\D/g, '')
}
