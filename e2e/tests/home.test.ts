/**
 * E2E 测试 - 首页功能
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

import App from '../../client/src/App'
import { TEST_PHONES, TEST_CODES } from './fixtures/testData'
import { clearStorage } from './utils/helpers'

// 模拟 authApi
vi.mock('../../client/src/api/auth', () => ({
  authApi: {
    sendCode: vi.fn().mockResolvedValue({ success: true, message: '验证码已发送' }),
    verify: vi.fn().mockResolvedValue({ success: true, token: 'mock-token' }),
    checkSession: vi.fn().mockResolvedValue({ loggedIn: false }),
    logout: vi.fn().mockResolvedValue({ success: true }),
  },
  handleLoginSuccess: vi.fn(),
  handleLogout: vi.fn(),
  isLoggedIn: vi.fn().mockReturnValue(false),
}))

describe('首页 E2E 测试', () => {
  beforeEach(() => {
    clearStorage()
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  describe('首页基本功能', () => {
    it('✅ 1. 登录成功后显示首页', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 验证显示首页
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      expect(screen.getByText('欢迎回来！')).toBeInTheDocument()
    })

    it('✅ 2. 显示用户手机号', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 验证显示手机号
      await waitFor(() => {
        expect(screen.getByText(/手机号: 13800010002/)).toBeInTheDocument()
      })
    })

    it('✅ 3. 显示退出登录按钮', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 验证显示退出按钮
      await waitFor(() => {
        expect(screen.getByText('退出登录')).toBeInTheDocument()
      })
    })

    it('✅ 4. 显示用户信息区域', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 验证显示用户信息
      await waitFor(() => {
        expect(screen.getByText('用户信息')).toBeInTheDocument()
        expect(screen.getByText('这是首页内容')).toBeInTheDocument()
      })
    })
  })

  describe('退出登录功能', () => {
    it('✅ 5. 点击退出登录返回登录页', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 等待登录成功
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 点击退出
      await userEvent.click(screen.getByText('退出登录'))
      
      // 验证返回登录页
      await waitFor(() => {
        expect(screen.getByText('手机号登录')).toBeInTheDocument()
      })
    })

    it('✅ 6. 退出后清除登录状态', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 点击退出
      await userEvent.click(screen.getByText('退出登录'))
      
      // 验证清除 token
      expect(window.localStorage.getItem('token')).toBeNull()
      
      // 验证清除 otherDeviceLoggedIn
      expect(window.localStorage.getItem('otherDeviceLoggedIn')).toBeNull()
    })

    it('✅ 7. 退出后调用 logout API', async () => {
      const { authApi } = vi.mocked
      
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 点击退出
      await userEvent.click(screen.getByText('退出登录'))
      
      // 验证 logout API 被调用
      await waitFor(() => {
        expect(authApi.logout).toHaveBeenCalled()
      })
    })

    it('✅ 8. 退出后可重新登录', async () => {
      render(<App />)
      
      // 第一次登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 退出
      await userEvent.click(screen.getByText('退出登录'))
      
      await waitFor(() => {
        expect(screen.getByText('手机号登录')).toBeInTheDocument()
      })
      
      // 重新登录
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
    })
  })

  describe('会话保持', () => {
    it('✅ 9. 刷新页面保持登录状态', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 刷新页面（通过重新渲染模拟）
      cleanup()
      const { authApi } = vi.mocked
      authApi.checkSession.mockResolvedValueOnce({ 
        loggedIn: true, 
        phone: TEST_PHONES.DEFAULT_USER 
      })
      
      render(<App />)
      
      // 应该保持登录状态
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
    })
  })
})
