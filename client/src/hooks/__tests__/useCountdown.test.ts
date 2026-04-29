import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useCountdown } from '../useCountdown'

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should start with given seconds', () => {
    const { result } = renderHook(() => useCountdown(60))
    
    expect(result.current.remaining).toBe(60)
    expect(result.current.isCounting).toBe(true)
  })

  it('should countdown every second', () => {
    const { result } = renderHook(() => useCountdown(60))
    
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    
    expect(result.current.remaining).toBe(59)
  })

  it('should stop at 0', () => {
    const { result } = renderHook(() => useCountdown(3))
    
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    
    expect(result.current.remaining).toBe(0)
    expect(result.current.isCounting).toBe(false)
  })

  it('should reset when reset() is called', () => {
    const { result } = renderHook(() => useCountdown(60))
    
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    
    expect(result.current.remaining).toBe(58)
    
    act(() => {
      result.current.reset()
    })
    
    expect(result.current.remaining).toBe(60)
    expect(result.current.isCounting).toBe(true)
  })

  it('should format remaining time correctly', () => {
    const { result } = renderHook(() => useCountdown(60))
    
    expect(result.current.formatted).toBe('60秒')
    
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    
    expect(result.current.formatted).toBe('59秒')
  })

  it('should start with 0 seconds when not counting', () => {
    const { result } = renderHook(() => useCountdown(0))
    
    expect(result.current.remaining).toBe(0)
    expect(result.current.isCounting).toBe(false)
  })
})
