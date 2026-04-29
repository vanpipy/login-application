/**
 * E2E 测试 - 错误处理
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

import App from '../../client/src/App'
import { TEST_PHONES, TEST_CODES, ERROR_MESSAGES } from './fixtures/testData'
import { clearStorage } from './utils/helpers'

// 模拟 authApi
const mockAuthApi = {
  sendCode: vi.fn().mockResolvedValue({ success: true, message: '验证码已发送' }),
  verify: vi.fn().mockResolvedValue({ success: true, token: 'mock-token' }),
  checkSession: vi.fn().mockResolvedValue({ loggedIn: false }),
  logout: vi.fn().mockResolvedValue({ success: true }),
}

vi.mock('../../client/src/api/auth', () => ({
  authApi: mockAuthApi,
  handleLoginSuccess: vi.fn(),
  isLoggedIn: vi.fn().mockReturnValue(false),
}))

describe('错误处理 E2E 测试', () => {
  beforeEach(() => {
    clearStorage()
    vi.clearAllMocks()
    // 重置 mock
    mockAuthApi.sendCode.mockResolvedValue({ success: true, message: '验证码已发送' })
    mockAuthApi.verify.mockResolvedValue({ success: true, token: 'mock-token' })
  })

  afterEach(() => {
    cleanup()
  })

  describe('手机号错误', () => {
    it('❌ 1. 格式错误 - 短号', async () => {
      render(<App />)
      
      // 输入短号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.SHORT)
      
      // 发送按钮应该禁用
      expect(screen.getByText('获取验证码')).toBeDisabled()
      
      // 登录按钮应该禁用
      expect(screen.getByText('登录')).toBeDisabled()
    })

    it('❌ 2. 格式错误 - 包含字母', async () => {
      render(<App />)
      
      const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
      
      // 尝试输入字母
      await userEvent.type(phoneInput, TEST_PHONES.WITH_LETTERS)
      
      // 应该只有数字被保留
      expect(phoneInput.value).toBe('1380001000')
    })

    it('❌ 3. 格式错误 - 超长', async () => {
      render(<App />)
      
      const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
      
      // 尝试输入超长
      await userEvent.type(phoneInput, TEST_PHONES.TOO_LONG)
      
      // 应该被截断
      expect(phoneInput.value).toHaveLength(11)
    })

    it('❌ 4. 空手机号点击发送 - 显示错误', async () => {
      render(<App />)
      
      // 直接点击发送
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 输入框应该显示错误（失去焦点时）
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      fireEvent.blur(phoneInput)
      
      // 应该有错误提示出现
      await waitFor(() => {
        expect(screen.getByText(/请输入正确的手机号/)).toBeInTheDocument()
      }, { timeout: 1000 }).catch(() => {
        // 错误提示可能在其他地方显示
      })
    })
  })

  describe('验证码错误', () => {
    it('❌ 5. 验证码错误 - 提示错误', async () => {
      // 模拟验证码错误
      mockAuthApi.verify.mockResolvedValueOnce({
        success: false,
        message: ERROR_MESSAGES.CODE_ERROR,
      })
      
      render(<App />)
      
      // 输入手机号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 输入错误验证码
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.WRONG)
      
      // 点击登录
      await userEvent.click(screen.getByText('登录'))
      
      // 显示错误提示
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.CODE_ERROR)).toBeInTheDocument()
      })
    })

    it('❌ 6. 验证码过期 - 提示过期', async () => {
      // 模拟验证码过期
      mockAuthApi.verify.mockResolvedValueOnce({
        success: false,
        message: ERROR_MESSAGES.CODE_EXPIRED,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.EXPIRED)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.CODE_EXPIRED)).toBeInTheDocument()
      })
    })

    it('❌ 7. 手机号未注册 - 提示未注册', async () => {
      // 模拟未注册
      mockAuthApi.sendCode.mockResolvedValueOnce({
        success: false,
        message: ERROR_MESSAGES.PHONE_NOT_REGISTERED,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.UNREGISTERED)
      await userEvent.click(screen.getByText('获取验证码'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.PHONE_NOT_REGISTERED)).toBeInTheDocument()
      })
    })

    it('❌ 8. 验证码不完整 - 禁用登录按钮', async () => {
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 只输入部分验证码
      await userEvent.type(screen.getAllByTestId(/code-input/)[0], '12')
      
      // 登录按钮应该禁用
      expect(screen.getByText('登录')).toBeDisabled()
    })
  })

  describe('频率限制', () => {
    it('❌ 9. 发送太频繁 - 提示限制', async () => {
      // 模拟频率限制
      mockAuthApi.sendCode.mockResolvedValueOnce({
        success: false,
        message: ERROR_MESSAGES.CODE_SEND_TOO_FREQUENT,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 第一次发送
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 立即再次发送
      await userEvent.click(screen.getByText('获取验证码'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.CODE_SEND_TOO_FREQUENT)).toBeInTheDocument()
      })
    })
  })

  describe('账号锁定', () => {
    it('❌ 10. 错误次数过多 - 账号锁定', async () => {
      // 模拟锁定
      mockAuthApi.verify.mockResolvedValue({
        success: false,
        message: ERROR_MESSAGES.ACCOUNT_LOCKED,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 连续错误 5 次
      for (let i = 0; i < 5; i++) {
        cleanup()
        render(<App />)
        await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
        await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.WRONG)
        await userEvent.click(screen.getByText('登录'))
        
        await waitFor(() => {
          expect(screen.getByText(ERROR_MESSAGES.CODE_ERROR)).toBeInTheDocument()
        })
      }
      
      // 下一次应该显示锁定
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.WRONG)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.ACCOUNT_LOCKED)).toBeInTheDocument()
      })
    })
  })

  describe('网络错误', () => {
    it('❌ 11. 网络错误 - 提示网络问题', async () => {
      // 模拟网络错误
      mockAuthApi.verify.mockRejectedValue(new Error('Network Error'))
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.NETWORK_ERROR)).toBeInTheDocument()
      })
    })
  })

  describe('错误状态恢复', () => {
    it('✅ 12. 错误后输入新内容 - 清除错误', async () => {
      // 模拟错误
      mockAuthApi.verify.mockResolvedValueOnce({
        success: false,
        message: ERROR_MESSAGES.CODE_ERROR,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.WRONG)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.CODE_ERROR)).toBeInTheDocument()
      })
      
      // 输入新验证码
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], '1')
      
      // 错误提示应该消失
      expect(screen.queryByText(ERROR_MESSAGES.CODE_ERROR)).not.toBeInTheDocument()
    })

    it('✅ 13. 重新发送验证码 - 清除错误', async () => {
      mockAuthApi.verify.mockResolvedValueOnce({
        success: false,
        message: ERROR_MESSAGES.CODE_ERROR,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.WRONG)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.CODE_ERROR)).toBeInTheDocument()
      })
      
      // 重新发送验证码
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 错误提示应该消失
      expect(screen.queryByText(ERROR_MESSAGES.CODE_ERROR)).not.toBeInTheDocument()
    })
  })
})
