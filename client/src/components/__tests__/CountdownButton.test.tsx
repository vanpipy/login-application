import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { CountdownButton } from '../CountdownButton'
import userEvent from '@testing-library/user-event'

describe('CountdownButton', () => {
  it('should show initial text when not counting', () => {
    render(
      <CountdownButton
        initialText="获取验证码"
        countingText="{count}秒后重新获取"
        onClick={vi.fn()}
      />
    )

    expect(screen.getByText('获取验证码')).toBeTruthy()
  })

  it('should call onClick when clicked', async () => {
    const onClick = vi.fn().mockResolvedValue(undefined)
    render(
      <CountdownButton
        initialText="获取验证码"
        countingText="{count}秒后重新获取"
        onClick={onClick}
      />
    )

    await userEvent.click(screen.getByText('获取验证码'))
    expect(onClick).toHaveBeenCalled()
  })

  it('should show countdown after successful send', async () => {
    const onClick = vi.fn().mockResolvedValue(undefined)
    render(
      <CountdownButton
        initialText="获取验证码"
        countingText="{count}秒后重新获取"
        onClick={onClick}
        countdownSeconds={60}
      />
    )

    await userEvent.click(screen.getByText('获取验证码'))

    await waitFor(() => {
      expect(screen.getByText('60秒后重新获取')).toBeTruthy()
    })
  })

  it('should be disabled while counting', async () => {
    const onClick = vi.fn().mockResolvedValue(undefined)
    render(
      <CountdownButton
        initialText="获取验证码"
        countingText="{count}秒后重新获取"
        onClick={onClick}
        countdownSeconds={60}
      />
    )

    await userEvent.click(screen.getByText('获取验证码'))

    await waitFor(() => {
      const button = screen.getByRole('button') as HTMLButtonElement
      expect(button.disabled).toBe(true)
    })
  })

  it('should show error message when API fails', async () => {
    const onClick = vi.fn().mockResolvedValue({ success: false, message: '发送太频繁' })
    render(
      <CountdownButton
        initialText="获取验证码"
        countingText="{count}秒后重新获取"
        onClick={onClick}
        countdownSeconds={60}
      />
    )

    await userEvent.click(screen.getByText('获取验证码'))

    await waitFor(() => {
      expect(screen.getByText('发送太频繁')).toBeTruthy()
    })
  })

  it('should not start countdown when API fails', async () => {
    const onClick = vi.fn().mockResolvedValue({ success: false, message: '发送失败' })
    render(
      <CountdownButton
        initialText="获取验证码"
        countingText="{count}秒后重新获取"
        onClick={onClick}
        countdownSeconds={60}
      />
    )

    await userEvent.click(screen.getByText('获取验证码'))

    await waitFor(() => {
      // 按钮应该恢复可点击状态，而不是显示倒计时
      expect(screen.getByText('获取验证码')).toBeTruthy()
    })
  })
})
