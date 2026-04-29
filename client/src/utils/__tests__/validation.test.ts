import { describe, it, expect } from 'vitest'
import { validatePhone, isValidPhone } from '../validation'

describe('validatePhone', () => {
  it('should return true for valid phone numbers', () => {
    expect(validatePhone('13800010002')).toBe(true)
    expect(validatePhone('13912345678')).toBe(true)
    expect(validatePhone('15900001111')).toBe(true)
  })

  it('should return false for invalid phone numbers', () => {
    // 太短
    expect(validatePhone('1380001')).toBe(false)
    // 太长
    expect(validatePhone('138000100022')).toBe(false)
    // 以非1开头
    expect(validatePhone('23800010002')).toBe(false)
    // 包含非数字
    expect(validatePhone('1380001000a')).toBe(false)
    // 空字符串
    expect(validatePhone('')).toBe(false)
    // 包含空格
    expect(validatePhone('138 0001 0002')).toBe(false)
  })
})

describe('isValidPhone', () => {
  it('should return error message for invalid phone', () => {
    expect(isValidPhone('')).toBe('请输入手机号')
    expect(isValidPhone('123')).toBe('请输入正确的手机号')
    expect(isValidPhone('13800010002')).toBeNull()
  })
})
