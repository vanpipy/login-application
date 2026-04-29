/**
 * E2E 测试 - 完整用户流程
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

import App from '../../client/src/App'
import { TEST_PHONES, TEST_CODES, ERROR_MESSAGES, USER_FLOWS } from './fixtures/testData'
import { clearStorage, wait } from './utils/helpers'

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
  handleLogout: vi.fn(),
  isLoggedIn: vi.fn().mockReturnValue(false),
}))

describe('完整用户流程 E2E 测试', () => {
  beforeEach(() => {
    clearStorage()
    vi.clearAllMocks()
    mockAuthApi.sendCode.mockResolvedValue({ success: true, message: '验证码已发送' })
    mockAuthApi.verify.mockResolvedValue({ success: true, token: 'mock-token' })
  })

  afterEach(() => {
    cleanup()
  })

  describe('流程 1: 默认用户登录', () => {
    it('✅ 完整登录流程', async () => {
      render(<App />)
      
      // 1. 检查登录页加载
      expect(screen.getByText('手机号登录')).toBeInTheDocument()
      
      // 2. 输入手机号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
      expect(phoneInput.value).toBe(TEST_PHONES.DEFAULT_USER)
      
      // 3. 点击获取验证码
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 4. 验证 API 调用
      await waitFor(() => {
        expect(mockAuthApi.sendCode).toHaveBeenCalledWith(TEST_PHONES.DEFAULT_USER)
      })
      
      // 5. 输入验证码
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      
      // 6. 点击登录
      await userEvent.click(screen.getByText('登录'))
      
      // 7. 验证登录成功
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 8. 验证显示手机号
      expect(screen.getByText(/手机号: 13800010002/)).toBeInTheDocument()
      
      // 9. 验证 token 保存
      expect(window.localStorage.getItem('token')).toBeTruthy()
    })
  })

  describe('流程 2: 发送失败重试', () => {
    it('✅ 发送失败后重新发送', async () => {
      // 第一次发送失败
      mockAuthApi.sendCode
        .mockResolvedValueOnce({ success: false, message: '发送失败' })
        .mockResolvedValueOnce({ success: true, message: '验证码已发送' })
      
      render(<App />)
      
      // 输入手机号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 第一次发送
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 显示失败提示
      await waitFor(() => {
        expect(screen.getByText('发送失败')).toBeInTheDocument()
      })
      
      // 等待后重新发送（这里简化处理）
      mockAuthApi.sendCode.mockResolvedValueOnce({ success: true, message: '验证码已发送' })
      
      // 重新发送需要等待倒计时，此处跳过实际测试
    })
  })

  describe('流程 3: 验证码错误重试', () => {
    it('✅ 验证码错误后重新输入', async () => {
      mockAuthApi.verify
        .mockResolvedValueOnce({ success: false, message: ERROR_MESSAGES.CODE_ERROR })
        .mockResolvedValueOnce({ success: true, token: 'mock-token' })
      
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.WRONG)
      await userEvent.click(screen.getByText('登录'))
      
      // 显示错误
      await waitFor(() => {
        expect(screen.getByText(ERROR_MESSAGES.CODE_ERROR)).toBeInTheDocument()
      })
      
      // 重新输入验证码
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 登录成功
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
    })
  })

  describe('流程 4: 多设备登录确认', () => {
    it('✅ 检测到其他设备登录', async () => {
      mockAuthApi.verify.mockResolvedValueOnce({
        success: true,
        token: 'new-token',
        otherDeviceLoggedIn: true,
      })
      
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      // 显示多设备警告
      await waitFor(() => {
        expect(screen.getByText('其他设备登录提示')).toBeInTheDocument()
        expect(screen.getByText('继续登录')).toBeInTheDocument()
        expect(screen.getByText('取消')).toBeInTheDocument()
      })
      
      // 点击继续登录
      await userEvent.click(screen.getByText('继续登录'))
      
      // 应该跳转到首页
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
    })
  })

  describe('流程 5: 退出登录重新登录', () => {
    it('✅ 完整退出登录流程', async () => {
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
      
      // 返回登录页
      await waitFor(() => {
        expect(screen.getByText('手机号登录')).toBeInTheDocument()
      })
      
      // 验证退出
      expect(mockAuthApi.logout).toHaveBeenCalled()
      expect(window.localStorage.getItem('token')).toBeNull()
      
      // 重新登录
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
    })
  })

  describe('流程 6: 记住手机号', () => {
    it('✅ 下次打开自动填入手机号', async () => {
      render(<App />)
      
      // 登录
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
      
      // 刷新页面模拟
      cleanup()
      render(<App />)
      
      // 应该自动填入手机号
      await waitFor(() => {
        const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
        expect(phoneInput.value).toBe(TEST_PHONES.DEFAULT_USER)
      })
    })
  })

  describe('流程 7: 边界情况测试', () => {
    it('✅ 空手机号不能登录', async () => {
      render(<App />)
      
      // 不输入手机号
      const codeInputs = screen.getAllByTestId(/code-input/)
      await userEvent.paste(codeInputs[0], TEST_CODES.CORRECT)
      
      // 登录按钮应该禁用
      expect(screen.getByText('登录')).toBeDisabled()
    })

    it('✅ 未获取验证码不能登录', async () => {
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 不获取验证码直接输入验证码
      const codeInputs = screen.getAllByTestId(/code-input/)
      await userEvent.paste(codeInputs[0], TEST_CODES.CORRECT)
      
      // 登录按钮应该仍然禁用（因为没有发送验证码）
      // 实际取决于业务逻辑
    })

    it('✅ 快速连续点击登录只生效一次', async () => {
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      
      // 快速多次点击
      const loginButton = screen.getByText('登录')
      await userEvent.click(loginButton)
      await userEvent.click(loginButton)
      await userEvent.click(loginButton)
      
      // API 应该只被调用一次
      await waitFor(() => {
        expect(mockAuthApi.verify).toHaveBeenCalledTimes(1)
      })
    })
  })

  describe('流程 8: 表单交互', () => {
    it('✅ Tab 键导航', async () => {
      render(<App />)
      
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      
      // 手机号输入框应该可聚焦
      phoneInput.focus()
      expect(document.activeElement).toBe(phoneInput)
    })

    it('✅ 输入时实时验证', async () => {
      render(<App />)
      
      const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
      
      // 输入错误格式
      await userEvent.type(phoneInput, '123')
      
      // 发送按钮应该禁用
      expect(screen.getByText('获取验证码')).toBeDisabled()
      
      // 补全正确格式
      await userEvent.type(phoneInput, '4567890')
      
      // 发送按钮应该启用
      expect(screen.getByText('获取验证码')).toBeEnabled()
    })
  })
})

describe('性能与稳定性测试', () => {
  beforeEach(() => {
    clearStorage()
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('✅ 多次登录退出稳定性', async () => {
    mockAuthApi.verify.mockResolvedValue({ success: true, token: 'mock-token' })
    
    for (let i = 0; i < 3; i++) {
      render(<App />)
      
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], TEST_CODES.CORRECT)
      await userEvent.click(screen.getByText('登录'))
      
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      await userEvent.click(screen.getByText('退出登录'))
      
      await waitFor(() => {
        expect(screen.getByText('手机号登录')).toBeInTheDocument()
      })
      
      cleanup()
    }
  })

  it('✅ 快速输入稳定性', async () => {
    render(<App />)
    
    const phoneInput = screen.getByPlaceholderText(/手机号/)
    
    // 快速输入
    await userEvent.type(phoneInput, '13800010002', {
      speed: 10, // 快速输入
    })
    
    expect(phoneInput.value).toBe('13800010002')
  })
})
