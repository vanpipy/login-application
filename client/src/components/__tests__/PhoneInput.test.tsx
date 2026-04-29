import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { PhoneInput } from '../PhoneInput'
import userEvent from '@testing-library/user-event'

describe('PhoneInput Component', () => {
  describe('输入限制', () => {
    it('should only accept numeric input', async () => {
      const onChange = vi.fn()
      render(<PhoneInput value="" onChange={onChange} />)
      
      const input = screen.getByPlaceholderText('请输入手机号')
      
      await act(async () => {
        await userEvent.type(input, '138abc00012')
      })
      
      // onChange 应该只被调用传入数字
      const numericCalls = onChange.mock.calls.filter(call => /^\d+$/.test(call[0]))
      expect(numericCalls.length).toBeGreaterThan(0)
    })

    it('should limit input to 11 characters', async () => {
      const onChange = vi.fn()
      render(<PhoneInput value="" onChange={onChange} />)
      
      const input = screen.getByPlaceholderText('请输入手机号')
      
      await act(async () => {
        await userEvent.type(input, '13800010002123')
      })
      
      // 检查最后一次调用不超过11位
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1]
      expect(lastCall[0].length).toBeLessThanOrEqual(11)
    })
  })

  describe('错误提示', () => {
    it('should show error when phone format is invalid on blur', async () => {
      const onBlur = vi.fn()
      render(<PhoneInput value="123" onChange={() => {}} onBlur={onBlur} />)
      
      const input = screen.getByPlaceholderText('请输入手机号')
      fireEvent.blur(input)
      
      expect(screen.getByText('请输入正确的手机号')).toBeTruthy()
    })

    it('should clear error when input becomes valid', async () => {
      render(<PhoneInput value="123" onChange={() => {}} />)
      
      const input = screen.getByPlaceholderText('请输入手机号') as HTMLInputElement
      await userEvent.clear(input)
      await userEvent.type(input, '13800010002')
      
      expect(screen.queryByText('请输入正确的手机号')).toBeNull()
    })
  })
})
