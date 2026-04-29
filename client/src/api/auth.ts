import type {
  SendCodeResponse,
  VerifyResponse,
  CheckSessionResponse,
  LogoutResponse,
} from './types'
import { mockServer } from '../mocks/mockServer'

// 环境变量判断使用 Mock 还是 Real API
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001'

// 获取设备ID
function getDeviceId(): string {
  let deviceId = localStorage.getItem('deviceId')
  if (!deviceId) {
    deviceId = 'device-' + Math.random().toString(36).substring(2, 10)
    localStorage.setItem('deviceId', deviceId)
  }
  return deviceId
}

// 获取 token
function getToken(): string | null {
  return localStorage.getItem('token')
}

// API 封装
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  return response.json()
}

// Auth API
export const authApi = {
  async sendCode(phone: string): Promise<SendCodeResponse> {
    if (USE_MOCK) {
      return mockServer.sendCode(phone)
    }
    
    return request<SendCodeResponse>('/api/send-code', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    })
  },

  async verify(phone: string, code: string): Promise<VerifyResponse> {
    const deviceId = getDeviceId()
    
    if (USE_MOCK) {
      return mockServer.verify(phone, code, deviceId)
    }
    
    return request<VerifyResponse>('/api/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, code, deviceId }),
    })
  },

  async checkSession(): Promise<CheckSessionResponse> {
    if (USE_MOCK) {
      const token = getToken()
      if (!token) {
        return { loggedIn: false }
      }
      return mockServer.checkSession(token)
    }
    
    return request<CheckSessionResponse>('/api/check-session')
  },

  async logout(): Promise<LogoutResponse> {
    if (USE_MOCK) {
      const token = getToken()
      if (!token) {
        return { success: true }
      }
      return mockServer.logout(token)
    }
    
    return request<LogoutResponse>('/api/logout', {
      method: 'POST',
    })
  },
}

// 登录成功处理
export function handleLoginSuccess(response: VerifyResponse): void {
  if (response.token) {
    localStorage.setItem('token', response.token)
  }
  if (response.otherDeviceLoggedIn) {
    localStorage.setItem('otherDeviceLoggedIn', 'true')
  }
}

// 退出登录处理
export function handleLogout(): void {
  localStorage.removeItem('token')
  localStorage.removeItem('otherDeviceLoggedIn')
}

// 检查是否已登录
export function isLoggedIn(): boolean {
  return !!localStorage.getItem('token')
}
