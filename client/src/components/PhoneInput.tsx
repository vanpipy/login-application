import React, { useState, useCallback } from 'react'
import { validatePhone, filterNumericInput } from '../utils/validation'

interface PhoneInputProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  disabled?: boolean
}

export function PhoneInput({
  value,
  onChange,
  onBlur,
  placeholder = '请输入手机号',
  disabled = false,
}: PhoneInputProps) {
  const [error, setError] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // 只保留数字
      const numericValue = filterNumericInput(e.target.value)
      // 限制11位
      const limitedValue = numericValue.slice(0, 11)
      onChange(limitedValue)
      
      // 清除错误（如果有的话）
      if (error && validatePhone(limitedValue)) {
        setError(null)
      }
    },
    [onChange, error]
  )

  const handleBlur = useCallback(() => {
    setTouched(true)
    
    if (value && !validatePhone(value)) {
      setError('请输入正确的手机号')
    } else {
      setError(null)
    }
    
    onBlur?.()
  }, [value, onBlur])

  const showError = touched && error

  return (
    <div className="phone-input-container">
      <div className={`phone-input-wrapper ${showError ? 'error' : ''} ${disabled ? 'disabled' : ''}`}>
        <span className="phone-prefix">+86</span>
        <input
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          className="phone-input"
          maxLength={11}
          autoComplete="tel"
        />
      </div>
      {showError && <div className="error-message">{error}</div>}
    </div>
  )
}
