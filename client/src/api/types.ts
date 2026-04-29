// API 类型定义
export interface SendCodeRequest {
  phone: string
}

export interface SendCodeResponse {
  success: boolean
  message?: string
}

export interface VerifyRequest {
  phone: string
  code: string
  deviceId?: string
}

export interface VerifyResponse {
  success: boolean
  token?: string
  message?: string
  otherDeviceLoggedIn?: boolean
}

export interface CheckSessionResponse {
  loggedIn: boolean
  phone?: string
}

export interface LogoutResponse {
  success: boolean
}

// 错误类型枚举
export enum AuthErrorType {
  INVALID_PHONE = 'INVALID_PHONE',
  NOT_REGISTERED = 'NOT_REGISTERED',
  CODE_EXPIRED = 'CODE_EXPIRED',
  CODE_ERROR = 'CODE_ERROR',
  FREQUENT_SEND = 'FREQUENT_SEND',
  ACCOUNT_LOCKED = 'ACCOUNT_LOCKED',
  NETWORK_ERROR = 'NETWORK_ERROR',
}

// 错误消息映射
export const AUTH_ERROR_MESSAGES: Record<AuthErrorType, string> = {
  [AuthErrorType.INVALID_PHONE]: '请输入正确的手机号',
  [AuthErrorType.NOT_REGISTERED]: '该手机号未注册',
  [AuthErrorType.CODE_EXPIRED]: '验证码已过期，请重新获取',
  [AuthErrorType.CODE_ERROR]: '验证码错误，请重新输入',
  [AuthErrorType.FREQUENT_SEND]: '发送太频繁，请稍后再试',
  [AuthErrorType.ACCOUNT_LOCKED]: '账号已锁定，请稍后再试',
  [AuthErrorType.NETWORK_ERROR]: '网络错误，请稍后重试',
}
