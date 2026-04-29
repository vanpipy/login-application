import React, { useCallback } from 'react'
import { authApi, handleLogout } from '../api/auth'

interface HomePageProps {
  phone?: string
  onLogout?: () => void
}

export function HomePage({ phone, onLogout }: HomePageProps) {
  const handleLogout = useCallback(async () => {
    await authApi.logout()
    handleLogout()
    onLogout?.()
  }, [onLogout])

  return (
    <div className="home-page">
      <div className="home-container">
        <div className="welcome-section">
          <h1>🎉 登录成功</h1>
          <p className="welcome-message">欢迎回来！</p>
          {phone && <p className="user-phone">手机号: {phone}</p>}
        </div>

        <div className="user-info">
          <h2>用户信息</h2>
          <p>这是首页内容</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          退出登录
        </button>
      </div>
    </div>
  )
}
