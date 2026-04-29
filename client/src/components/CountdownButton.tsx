import React, { useState, useCallback } from 'react'
import { useCountdown } from '../hooks/useCountdown'

interface CountdownButtonProps {
  initialText?: string
  countingText?: string
  countdownSeconds?: number
  onClick: () => Promise<{ success: boolean; message?: string } | void> | void
  disabled?: boolean
  className?: string
}

export function CountdownButton({
  initialText = '获取验证码',
  countingText = '{count}秒后重新获取',
  countdownSeconds = 60,
  onClick,
  disabled = false,
  className = '',
}: CountdownButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const countdown = useCountdown(0)

  const handleClick = useCallback(async () => {
    if (countdown.isCounting || isLoading || disabled) return

    setIsLoading(true)
    setError(null)

    try {
      const result = await onClick()
      
      // 如果返回失败，显示错误
      if (result && 'success' in result && !result.success) {
        setError(result.message || '发送失败')
        return
      }

      // 开始倒计时
      countdown.start(countdownSeconds)
    } catch (err) {
      setError('发送失败')
    } finally {
      setIsLoading(false)
    }
  }, [countdown, onClick, isLoading, disabled, countdownSeconds])

  const buttonText = countdown.isCounting
    ? countingText.replace('{count}', String(countdown.remaining))
    : initialText

  const isDisabled = countdown.isCounting || isLoading || disabled

  return (
    <div className={`countdown-button-container ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        disabled={isDisabled}
        className={`countdown-button ${isDisabled ? 'disabled' : ''}`}
      >
        {buttonText}
      </button>
      {error && <div className="countdown-error">{error}</div>}
    </div>
  )
}
