import { useState, useEffect, useCallback, useRef } from 'react'

export interface UseCountdownReturn {
  remaining: number
  isCounting: boolean
  formatted: string
  reset: () => void
  start: (seconds: number) => void
  stop: () => void
}

export function useCountdown(initialSeconds: number = 0): UseCountdownReturn {
  const [remaining, setRemaining] = useState(initialSeconds)
  const [isCounting, setIsCounting] = useState(initialSeconds > 0)
  const initialRef = useRef(initialSeconds)

  useEffect(() => {
    if (!isCounting) return

    const timer = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          setIsCounting(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isCounting])

  const reset = useCallback(() => {
    setRemaining(initialRef.current)
    setIsCounting(initialRef.current > 0)
  }, [])

  const start = useCallback((seconds: number) => {
    initialRef.current = seconds
    setRemaining(seconds)
    setIsCounting(seconds > 0)
  }, [])

  const stop = useCallback(() => {
    setIsCounting(false)
  }, [])

  const formatted = `${remaining}秒`

  return {
    remaining,
    isCounting,
    formatted,
    reset,
    start,
    stop,
  }
}
