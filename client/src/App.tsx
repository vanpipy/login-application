import React, { useState, useEffect } from 'react'
import { LoginPage } from './pages/LoginPage'
import { HomePage } from './pages/HomePage'
import { authApi, isLoggedIn } from './api/auth'
import './index.css'

function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [phone, setPhone] = useState<string>()

  useEffect(() => {
    // 检查登录状态
    const checkSession = async () => {
      try {
        const result = await authApi.checkSession()
        if (result.loggedIn) {
          setLoggedIn(true)
          setPhone(result.phone)
        }
      } catch (err) {
        console.error('Check session failed:', err)
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])

  const handleLoginSuccess = () => {
    setLoggedIn(true)
    // 获取手机号
    const lastPhone = localStorage.getItem('lastPhone')
    if (lastPhone) {
      setPhone(lastPhone)
    }
  }

  const handleLogout = () => {
    setLoggedIn(false)
    setPhone(undefined)
  }

  if (loading) {
    return (
      <div className="app loading">
        <div className="spinner"></div>
        <p>加载中...</p>
      </div>
    )
  }

  return (
    <div className="app">
      {loggedIn ? (
        <HomePage phone={phone} onLogout={handleLogout} />
      ) : (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  )
}

export default App
