/**
 * E2E 测试 - 倒计时功能
 */
import { describe, it, expect, beforeEach, afterEach, vi, jest } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

import { CountdownButton } from '../../client/src/components/CountdownButton'
import { useCountdown } from '../../client/src/hooks/useCountdown'
import { TEST_CONFIG } from './fixtures/testData'
import { clearStorage, wait } from './utils/helpers'

// 模拟计时器
const originalSetInterval = global.setInterval
const originalClearInterval = global.clearInterval

describe('倒计时功能 E2E 测试', () => {
  beforeEach(() => {
    clearStorage()
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  describe('CountdownButton 组件', () => {
    it('✅ 1. 初始状态显示初始文本', () => {
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={TEST_CONFIG.COUNTDOWN_SECONDS}
          onClick={vi.fn()}
        />
      )
      
      expect(screen.getByText('获取验证码')).toBeInTheDocument()
    })

    it('✅ 2. 点击后开始倒计时', async () => {
      const onClick = vi.fn().mockResolvedValue({ success: true })
      
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={TEST_CONFIG.COUNTDOWN_SECONDS}
          onClick={onClick}
        />
      )
      
      // 点击按钮
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 应该调用 onClick
      expect(onClick).toHaveBeenCalled()
      
      // 应该显示倒计时
      await waitFor(() => {
        expect(screen.getByText(/秒后重新获取/)).toBeInTheDocument()
      })
    })

    it('✅ 3. 倒计时期间按钮禁用', async () => {
      const onClick = vi.fn().mockResolvedValue({ success: true })
      
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={TEST_CONFIG.COUNTDOWN_SECONDS}
          onClick={onClick}
          disabled={false}
        />
      )
      
      await userEvent.click(screen.getByText('获取验证码'))
      
      const button = screen.getByTestId('send-code-btn') as HTMLButtonElement
      expect(button).toBeDisabled()
    })

    it('✅ 4. 倒计时数字递减', async () => {
      const onClick = vi.fn().mockResolvedValue({ success: true })
      
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={5} // 使用较短时间便于测试
          onClick={onClick}
        />
      )
      
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 初始显示 5 秒
      expect(screen.getByText('5秒后重新获取')).toBeInTheDocument()
      
      // 快进 1 秒
      await act(async () => {
        vi.advanceTimersByTime(1000)
      })
      
      expect(screen.getByText('4秒后重新获取')).toBeInTheDocument()
      
      // 快进到结束
      await act(async () => {
        vi.advanceTimersByTime(4000)
      })
      
      // 应该恢复初始文本
      expect(screen.getByText('获取验证码')).toBeInTheDocument()
    })

    it('✅ 5. 倒计时结束后按钮恢复可用', async () => {
      const onClick = vi.fn().mockResolvedValue({ success: true })
      
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={3}
          onClick={onClick}
        />
      )
      
      await userEvent.click(screen.getByText('获取验证码'))
      
      const button = screen.getByTestId('send-code-btn') as HTMLButtonElement
      expect(button).toBeDisabled()
      
      // 快进到倒计时结束
      await act(async () => {
        vi.advanceTimersByTime(3000)
      })
      
      expect(button).toBeEnabled()
    })

    it('✅ 6. disabled 时点击无效', async () => {
      const onClick = vi.fn().mockResolvedValue({ success: true })
      
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={TEST_CONFIG.COUNTDOWN_SECONDS}
          onClick={onClick}
          disabled={true}
        />
      )
      
      // 尝试点击
      await userEvent.click(screen.getByText('获取验证码'))
      
      // onClick 不应该被调用
      expect(onClick).not.toHaveBeenCalled()
    })

    it('✅ 7. 发送失败时也启动倒计时', async () => {
      const onClick = vi.fn().mockResolvedValue({ success: false, message: '发送失败' })
      
      render(
        <CountdownButton
          initialText="获取验证码"
          countingText="{count}秒后重新获取"
          countdownSeconds={5}
          onClick={onClick}
        />
      )
      
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 应该仍然显示倒计时
      await waitFor(() => {
        expect(screen.getByText(/秒后重新获取/)).toBeInTheDocument()
      })
    })
  })

  describe('useCountdown Hook', () => {
    it('✅ 8. 初始状态 isCounting 为 false', () => {
      function TestComponent() {
        const { isCounting, start, stop } = useCountdown(60)
        return (
          <div>
            <span data-testid="is-counting">{String(isCounting)}</span>
            <button onClick={() => start()}>Start</button>
            <button onClick={() => stop()}>Stop</button>
          </div>
        )
      }
      
      render(<TestComponent />)
      expect(screen.getByTestId('is-counting').textContent).toBe('false')
    })

    it('✅ 9. start 后 isCounting 为 true', () => {
      function TestComponent() {
        const { isCounting, start, stop, count } = useCountdown(60)
        return (
          <div>
            <span data-testid="is-counting">{String(isCounting)}</span>
            <span data-testid="count">{count}</span>
            <button onClick={() => start()}>Start</button>
            <button onClick={() => stop()}>Stop</button>
          </div>
        )
      }
      
      render(<TestComponent />)
      
      fireEvent.click(screen.getByText('Start'))
      
      expect(screen.getByTestId('is-counting').textContent).toBe('true')
    })

    it('✅ 10. stop 后 isCounting 为 false', () => {
      function TestComponent() {
        const { isCounting, start, stop } = useCountdown(60)
        return (
          <div>
            <span data-testid="is-counting">{String(isCounting)}</span>
            <button onClick={() => start()}>Start</button>
            <button onClick={() => stop()}>Stop</button>
          </div>
        )
      }
      
      render(<TestComponent />)
      
      fireEvent.click(screen.getByText('Start'))
      expect(screen.getByTestId('is-counting').textContent).toBe('true')
      
      fireEvent.click(screen.getByText('Stop'))
      expect(screen.getByTestId('is-counting').textContent).toBe('false')
    })

    it('✅ 11. 倒计时自动停止', () => {
      function TestComponent() {
        const { isCounting, start, count } = useCountdown(3)
        return (
          <div>
            <span data-testid="is-counting">{String(isCounting)}</span>
            <span data-testid="count">{count}</span>
            <button onClick={() => start()}>Start</button>
          </div>
        )
      }
      
      render(<TestComponent />)
      
      fireEvent.click(screen.getByText('Start'))
      expect(screen.getByTestId('count').textContent).toBe('3')
      
      // 快进 3 秒
      act(() => {
        vi.advanceTimersByTime(3000)
      })
      
      expect(screen.getByTestId('is-counting').textContent).toBe('false')
    })
  })

  describe('集成测试 - 登录流程', () => {
    it('✅ 12. 发送验证码后倒计时60秒', async () => {
      // 模拟 authApi
      vi.mock('../../client/src/api/auth', () => ({
        authApi: {
          sendCode: vi.fn().mockResolvedValue({ success: true }),
          verify: vi.fn().mockResolvedValue({ success: true, token: 'token' }),
          checkSession: vi.fn().mockResolvedValue({ loggedIn: false }),
          logout: vi.fn().mockResolvedValue({ success: true }),
        },
        handleLoginSuccess: vi.fn(),
        isLoggedIn: vi.fn().mockReturnValue(false),
      }))
      
      const { screen, cleanup } = render
      const App = (await import('../../client/src/App')).default
      
      render(<App />)
      
      const phoneInput = screen.getByPlaceholderText(/手机号/)
      await userEvent.type(phoneInput, '13800010002')
      
      // 点击发送
      await userEvent.click(screen.getByText('获取验证码'))
      
      // 应该显示 60 秒倒计时
      await waitFor(() => {
        expect(screen.getByText('60秒后重新获取')).toBeInTheDocument()
      })
      
      cleanup()
    })
  })
})
