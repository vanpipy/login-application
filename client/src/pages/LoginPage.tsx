import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { PhoneInput } from '../components/PhoneInput'
import { CountdownButton } from '../components/CountdownButton'
import { VerifyCodeInput } from '../components/VerifyCodeInput'
import { authApi, handleLoginSuccess } from '../api/auth'
import { validatePhone, canSendCode } from '../utils/validation'

interface LoginPageProps {
  onLoginSuccess?: () => void
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showOtherDeviceWarning, setShowOtherDeviceWarning] = useState(false)

  // 记住上次手机号
  useEffect(() => {
    const savedPhone = localStorage.getItem('lastPhone')
    if (savedPhone) {
      setPhone(savedPhone)
    }
  }, [])

  // 手机号格式是否正确
  const isPhoneFormatValid = useMemo(() => validatePhone(phone), [phone])
  
  // 是否可以发送验证码 (格式 + 白名单)
  const phoneValidation = useMemo(() => canSendCode(phone), [phone])
  const canSend = phoneValidation.valid

  const handleSendCode = useCallback(async () => {
    // 校验手机号
    if (!canSend) {
      return { success: false, message: phoneValidation.message || '请输入正确的手机号' }
    }

    setError(null)
    const result = await authApi.sendCode(phone)
    return result
  }, [phone, canSend, phoneValidation.message])

  const handleCodeChange = useCallback((newCode: string[]) => {
    setCode(newCode)
    setError(null)
  }, [])

  // 登录处理函数
  const doLogin = useCallback(async (codeToVerify: string) => {
    if (!isPhoneFormatValid) {
      setError('请输入正确的手机号')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const result = await authApi.verify(phone, codeToVerify)

      if (result.success) {
        // 保存手机号
        localStorage.setItem('lastPhone', phone)
        
        // 处理登录成功
        handleLoginSuccess(result)

        // 如果有其他设备登录，显示警告
        if (result.otherDeviceLoggedIn) {
          setShowOtherDeviceWarning(true)
        } else {
          onLoginSuccess?.()
        }
      } else {
        setError(result.message || '登录失败')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [phone, isPhoneFormatValid, onLoginSuccess])

  const handleCodeComplete = useCallback(async (fullCode: string) => {
    // 验证码输入完成时，如果手机号格式不正确，清空验证码让用户重新输入
    if (!isPhoneFormatValid) {
      setError(null)
      setCode(['', '', '', '', '', ''])
      return
    }
    await doLogin(fullCode)
  }, [isPhoneFormatValid, doLogin])

  const handleLogin = useCallback(async () => {
    const codeToVerify = code.join('')
    
    if (codeToVerify.length !== 6) {
      setError('请输入完整的验证码')
      return
    }

    await doLogin(codeToVerify)
  }, [code, doLogin])

  const handleContinueWithOtherDevice = useCallback(() => {
    setShowOtherDeviceWarning(false)
    onLoginSuccess?.()
  }, [onLoginSuccess])

  // 登录按钮: 格式正确 + 验证码完整即可点击
  const canLogin = isPhoneFormatValid && code.join('').length === 6 && !loading

  return (
    <div className="login-page">
      <div className="login-container">
        <h1 className="login-title">手机号登录</h1>
        
        <div className="form-group">
          <label className="form-label">手机号</label>
          <PhoneInput
            value={phone}
            onChange={setPhone}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label className="form-label">验证码</label>
          <div className="code-input-row">
            <VerifyCodeInput
              value={code}
              onChange={handleCodeChange}
              onComplete={handleCodeComplete}
              disabled={loading || !isPhoneFormatValid}
            />
            <CountdownButton
              initialText="获取验证码"
              countingText="{count}秒后重新获取"
              countdownSeconds={60}
              onClick={handleSendCode}
              disabled={!canSend}
              className="send-code-btn"
            />
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          className="login-button"
          onClick={handleLogin}
          disabled={!canLogin}
        >
          {loading ? '登录中...' : '登录'}
        </button>

        {/* 其他设备登录警告 */}
        {showOtherDeviceWarning && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>其他设备登录提示</h3>
              <p>您的账号已在其他设备登录，继续登录将使其下线。</p>
              <div className="modal-buttons">
                <button onClick={() => setShowOtherDeviceWarning(false)}>
                  取消
                </button>
                <button onClick={handleContinueWithOtherDevice} className="primary">
                  继续登录
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
