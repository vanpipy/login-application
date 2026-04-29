/**
 * E2E 测试设置文件
 * 在所有测试运行前执行
 */
import { beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest'
import '@testing-library/jest-dom'

// 测试环境配置
const TEST_ENV = {
  VITE_USE_MOCK: 'true',
  VITE_API_BASE: 'http://localhost:3001',
}

// 设置测试环境变量
Object.entries(TEST_ENV).forEach(([key, value]) => {
  import.meta.env[key] = value
})

// 全局测试配置
beforeAll(() => {
  console.log('🧪 E2E 测试开始')
})

afterAll(() => {
  console.log('✅ E2E 测试完成')
})

// 每个测试前清理
beforeEach(() => {
  // 清理 localStorage
  window.localStorage.clear()
  
  // 清理 sessionStorage
  window.sessionStorage.clear()
  
  // 重置 fetch 计数
  vi.clearAllMocks()
})

afterEach(() => {
  // 测试后清理
  vi.resetAllMocks()
})

// 全局类型声明
declare global {
  namespace Vitest {
    interface Expect {
      toBeWithinRange(low: number, high: number): Promise<boolean>
    }
  }
}

// 自定义匹配器
expect.extend({
  toBeWithinRange(received: number, low: number, high: number) {
    const pass = received >= low && received <= high
    return {
      pass,
      message: () =>
        `expected ${received} ${pass ? 'not ' : ''}to be within range ${low} - ${high}`,
    }
  },
})
