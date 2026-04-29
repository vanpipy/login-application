import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { VerifyCodeInput } from '../VerifyCodeInput'
import userEvent from '@testing-library/user-event'

describe('VerifyCodeInput', () => {
  const onComplete = vi.fn()

  beforeEach(() => {
    onComplete.mockClear()
  })

  it('should render 6 input boxes', () => {
    render(<VerifyCodeInput value={['', '', '', '', '', '']} onChange={() => {}} onComplete={onComplete} />)
    
    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(6)
  })

  it('should handle input changes', async () => {
    const onChange = vi.fn()
    render(<VerifyCodeInput value={['', '', '', '', '', '']} onChange={onChange} onComplete={onComplete} />)
    
    const inputs = screen.getAllByRole('textbox')
    
    await userEvent.type(inputs[0], '1')
    
    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1]
    expect(lastCall[0][0]).toBe('1')
  })

  it('should not accept non-numeric input', async () => {
    const onChange = vi.fn()
    render(<VerifyCodeInput value={['', '', '', '', '', '']} onChange={onChange} onComplete={onComplete} />)
    
    const inputs = screen.getAllByRole('textbox')
    
    await userEvent.type(inputs[0], 'abc')
    
    // 数字之外的输入应该被过滤或只保留数字
    if (onChange.mock.calls.length > 0) {
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1]
      const value = lastCall[0][0]
      expect(value).toMatch(/^\d*$/)
    }
  })

  it('should handle paste event', async () => {
    const onChange = vi.fn()
    render(<VerifyCodeInput value={['', '', '', '', '', '']} onChange={onChange} onComplete={onComplete} />)
    
    const inputs = screen.getAllByRole('textbox')
    
    // 使用 fireEvent 模拟粘贴
    const pasteEvent = new Event('paste', { bubbles: true }) as any
    pasteEvent.clipboardData = {
      getData: () => '123456',
    }
    inputs[0].dispatchEvent(pasteEvent)
    
    // 应该填充所有6个格子
    expect(onChange).toHaveBeenCalled()
  })

  it('should call onComplete with full code', async () => {
    render(<VerifyCodeInput value={['', '', '', '', '', '']} onChange={() => {}} onComplete={onComplete} />)
    
    const inputs = screen.getAllByRole('textbox')
    
    // 使用 fireEvent 模拟粘贴
    const pasteEvent = new Event('paste', { bubbles: true }) as any
    pasteEvent.clipboardData = {
      getData: () => '123456',
    }
    inputs[0].dispatchEvent(pasteEvent)
    
    expect(onComplete).toHaveBeenCalledWith('123456')
  })

  it('should handle backspace key', async () => {
    const onChange = vi.fn()
    render(<VerifyCodeInput value={['5', '', '', '', '', '']} onChange={onChange} onComplete={onComplete} />)
    
    const inputs = screen.getAllByRole('textbox')
    
    // 聚焦第一个输入框并按退格
    inputs[0].focus()
    await userEvent.keyboard('{Backspace}')
    
    // 应该清空第一个格子
    expect(onChange).toHaveBeenCalled()
  })

  it('should be disabled when disabled prop is true', () => {
    render(<VerifyCodeInput value={['', '', '', '', '', '']} onChange={() => {}} onComplete={onComplete} disabled />)
    
    const inputs = screen.getAllByRole('textbox')
    inputs.forEach(input => {
      expect((input as HTMLInputElement).disabled).toBe(true)
    })
  })
})
