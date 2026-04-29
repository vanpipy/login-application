import React, { useRef, useCallback, useEffect } from 'react'

interface VerifyCodeInputProps {
  value: string[]
  onChange: (value: string[]) => void
  onComplete?: (code: string) => void
  length?: number
  disabled?: boolean
}

export function VerifyCodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
}: VerifyCodeInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // 初始化 refs
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length)
  }, [length])

  const handleChange = useCallback(
    (index: number, char: string) => {
      if (!/^\d*$/.test(char)) return

      // 只取最后一个字符
      const digit = char.slice(-1)
      
      const newValue = [...value]
      newValue[index] = digit
      onChange(newValue)

      // 如果输入了数字且不是最后一个，自动跳到下一个
      if (digit && index < length - 1) {
        inputRefs.current[index + 1]?.focus()
      }

      // 检查是否全部填满
      if (digit && newValue.every(v => v) && onComplete) {
        onComplete(newValue.join(''))
      }
    },
    [value, onChange, onComplete, length]
  )

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      const key = e.key

      if (key === 'Backspace') {
        if (value[index]) {
          // 当前格子有内容，清空它
          const newValue = [...value]
          newValue[index] = ''
          onChange(newValue)
        } else if (index > 0) {
          // 当前格子为空，跳到前一个并清空
          const newValue = [...value]
          newValue[index - 1] = ''
          onChange(newValue)
          inputRefs.current[index - 1]?.focus()
        }
      } else if (key === 'ArrowLeft' && index > 0) {
        inputRefs.current[index - 1]?.focus()
      } else if (key === 'ArrowRight' && index < length - 1) {
        inputRefs.current[index + 1]?.focus()
      }
    },
    [value, onChange, length]
  )

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault()
      const pastedData = e.clipboardData.getData('text')
      const digits = pastedData.replace(/\D/g, '').slice(0, length).split('')

      if (digits.length === 0) return

      // 填充到 value 中
      const newValue = [...value]
      digits.forEach((digit, i) => {
        if (i < length) {
          newValue[i] = digit
        }
      })
      onChange(newValue)

      // 聚焦到最后一个填充的位置
      const focusIndex = Math.min(digits.length, length) - 1
      inputRefs.current[focusIndex]?.focus()

      // 如果填满，触发完成
      if (newValue.every(v => v) && onComplete) {
        onComplete(newValue.join(''))
      }
    },
    [value, onChange, onComplete, length]
  )

  const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    // 选中内容
    e.target.select()
  }, [])

  return (
    <div className="verify-code-input">
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={el => { inputRefs.current[index] = el }}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={value[index] || ''}
          onChange={e => handleChange(index, e.target.value)}
          onKeyDown={e => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={handleFocus}
          disabled={disabled}
          className="verify-code-input__cell"
          autoComplete="one-time-code"
        />
      ))}
    </div>
  )
}
