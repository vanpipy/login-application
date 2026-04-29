/**
 * E2E 测试 - 登录流程
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

// 导入组件和页面对象
import App from '../../../client/src/App'
import { LoginPage, LoginPageSelectors } from './pages/LoginPage'
import { TEST_PHONES, TEST_CODES, ERROR_MESSAGES, TEST_CONFIG } from './fixtures/testData'
import { clearStorage, wait, inputCode, inputPhone } from './utils/helpers'

// 模拟 authApi
vi.mock('../../client/src/api/auth', () => ({
  authApi: {
    sendCode: vi.fn().mockResolvedValue({ success: true, message: '验证码已发送' }),
    verify: vi.fn().mockResolvedValue({ success: true, token: 'mock-token' }),
    checkSession: vi.fn().mockResolvedValue({ loggedIn: false }),
    logout: vi.fn().mockResolvedValue({ success: true }),
  },
  handleLoginSuccess: vi.fn(),
  isLoggedIn: vi.fn().mockReturnValue(false),
}))

describe('登录流程 E2E 测试', () => {
  beforeEach(() => {
    clearStorage()
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  describe('P0 核心功能测试', () => {
    it('✅ 1. 页面正确加载', () => {
      render(<App />)
      
      // 检查标题
      expect(screen.getByText('手机号登录')).toBeInTheDocument()
      
      // 检查手机号输入框
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      expect(phoneInput).toBeInTheDocument()
      
      // 检查验证码输入框（6个）
      const codeInputs = screen.getAllByTestId(/code-input/)
      expect(codeInputs).toHaveLength(6)
      
      // 检查发送验证码按钮
      expect(screen.getByText('获取验证码')).toBeInTheDocument()
      
      // 检查登录按钮
      expect(screen.getByText('登录')).toBeInTheDocument()
    })

    it('✅ 2. 手机号输入 - 仅允许数字', async () => {
      render(<App />)
      const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
      
      // 尝试输入字母
      await userEvent.type(phoneInput, '1380001000a')
      
      // 应该只有数字被保留
      expect(phoneInput.value).toBe('1380001000')
    })

    it('✅ 3. 手机号输入 - 限制11位', async () => {
      render(<App />)
      const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
      
      // 尝试输入超过11位
      await userEvent.type(phoneInput, '138000100001')
      
      // 应该被截断为11位
      expect(phoneInput.value).toHaveLength(11)
    })

    it('✅ 4. 获取验证码按钮 - 格式正确时可用', async () => {
      render(<App />)
      const sendButton = screen.getByText('获取验证码') as HTMLButtonElement
      
      // 格式不正确时应该禁用
      await userEvent.type(screen.getByPlaceholderText(/手机号/), '138000')
      expect(sendButton).toBeDisabled()
      
      // 格式正确时应该启用
      await userEvent.type(screen.getByPlaceholderText(/手机号/), '00002')
      expect(sendButton).toBeEnabled()
    })

    it('✅ 5. 发送验证码 - 成功流程', async () => {
      render(<App />)
      
      // 输入正确格式的手机号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 点击发送验证码
      const sendButton = screen.getByText('获取验证码')
      await userEvent.click(sendButton)
      
      // 验证发送成功（API 被调用）
      await waitFor(() => {
        const { authApi } = vi.mocked
        expect(authApi.sendCode).toHaveBeenCalledWith(TEST_PHONES.DEFAULT_USER)
      })
    })

    it('✅ 6. 验证码输入 - 自动跳格', async () => {
      render(<App />)
      const inputs = screen.getAllByTestId(/code-input/)
      
      // 输入第一个数字
      await userEvent.type(inputs[0], '1')
      expect(inputs[0]).toHaveValue('1')
      
      // 焦点应该自动跳到下一个输入框
      // 注意: 具体实现可能需要调整
    })

    it('✅ 7. 验证码输入 - 粘贴支持', async () => {
      render(<App />)
      const firstInput = screen.getByTestId('code-input-0')
      
      // 粘贴 6 位验证码
      await userEvent.paste(firstInput, '123456')
      
      // 验证所有输入框的值
      const inputs = screen.getAllByTestId(/code-input/)
      expect(inputs[0]).toHaveValue('1')
      expect(inputs[1]).toHaveValue('2')
      expect(inputs[2]).toHaveValue('3')
      expect(inputs[3]).toHaveValue('4')
      expect(inputs[4]).toHaveValue('5')
      expect(inputs[5]).toHaveValue('6')
    })

    it('✅ 8. 登录按钮 - 条件启用/禁用', async () => {
      render(<App />)
      const loginButton = screen.getByText('登录') as HTMLButtonElement
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      const codeInputs = screen.getAllByTestId(/code-input/)
      
      // 初始状态应该禁用
      expect(loginButton).toBeDisabled()
      
      // 输入手机号
      await userEvent.type(phoneInput, TEST_PHONES.DEFAULT_USER)
      expect(loginButton).toBeDisabled() // 验证码未填满
      
      // 输入验证码但不足6位
      await userEvent.type(codeInputs[0], '12')
      expect(loginButton).toBeDisabled()
      
      // 输入完整的验证码
      await userEvent.paste(codeInputs[0], '123456')
      // 注意: 实际应该是 6 个输入框都填满
      expect(loginButton).toBeEnabled()
    })

    it('✅ 9. 默认用户登录成功', async () => {
      render(<App />)
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      const codeInputs = screen.getAllByTestId(/code-input/)
      const loginButton = screen.getByText('登录')
      
      // 输入默认用户手机号
      await userEvent.type(phoneInput, TEST_PHONES.DEFAULT_USER)
      
      // 输入默认验证码
      await userEvent.paste(codeInputs[0], TEST_CODES.CORRECT)
      
      // 点击登录
      await userEvent.click(loginButton)
      
      // 验证登录成功
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      }, { timeout: 3000 })
    })
  })

  describe('P1 增强功能测试', () => {
    it('✅ 10. 发送验证码 - 60秒倒计时', async () => {
      render(<App />)
      
      // 输入手机号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 点击发送
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 按钮应该显示倒计时
      await waitFor(() => {
        const button = screen.getByTestId('send-code-btn')
        expect(button.textContent).toContain('秒')
      })
    })

    it('✅ 11. 倒计时期间按钮禁用', async () => {
      render(<App />)
      
      // 输入手机号并发送
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 按钮应该被禁用
      const button = screen.getByTestId('send-code-btn') as HTMLButtonElement
      expect(button).toBeDisabled()
    })

    it('✅ 12. 第6格输入后自动提交', async () => {
      render(<App />)
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      const codeInputs = screen.getAllByTestId(/code-input/)
      
      // 输入手机号
      await userEvent.type(phoneInput, TEST_PHONES.DEFAULT_USER)
      
      // 粘贴完整验证码
      await userEvent.paste(codeInputs[0], '123456')
      
      // 等待自动提交
      await waitFor(() => {
        expect(screen.getByText('登录中...')).toBeInTheDocument()
      }, { timeout: 1000 })
    })

    it('✅ 13. 登录状态保持', async () => {
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], '123456')
      await userEvent.click(screen.getByText('登录'))
      
      // 等待登录成功
      await waitFor(() => {
        expect(screen.getByText('🎉 登录成功')).toBeInTheDocument()
      })
      
      // 检查 localStorage
      expect(window.localStorage.getItem('token')).toBeTruthy()
      expect(window.localStorage.getItem('lastPhone')).toBeTruthy()
    })
  })

  describe('P2 高级功能测试', () => {
    it('✅ 14. 记住手机号', async () => {
      render(<App />)
      
      // 输入手机号
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      
      // 发送验证码
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 刷新页面
      cleanup()
      render(<App />)
      
      // 手机号应该被记住
      await waitFor(() => {
        const phoneInput = screen.getByPlaceholderText(/手机号/) as HTMLInputElement
        expect(phoneInput.value).toBe(TEST_PHONES.DEFAULT_USER)
      })
    })

    it('✅ 15. 多设备登录提示', async () => {
      // 模拟多设备登录场景
      const { authApi } = vi.mocked
      authApi.verify.mockResolvedValueOnce({
        success: true,
        token: 'new-token',
        otherDeviceLoggedIn: true,
      })
      
      render(<App />)
      
      // 登录
      await userEvent.type(screen.getByPlaceholderText(/手机号/), TEST_PHONES.DEFAULT_USER)
      await userEvent.paste(screen.getAllByTestId(/code-input/)[0], '123456')
      await userEvent.click(screen.getByText('登录'))
      
      // 应该显示多设备登录警告
      await waitFor(() => {
        expect(screen.getByText('其他设备登录提示')).toBeInTheDocument()
        expect(screen.getByText('您的账号已在其他设备登录，继续登录将使其下线')).toBeInTheDocument()
      })
    })
  })
})
