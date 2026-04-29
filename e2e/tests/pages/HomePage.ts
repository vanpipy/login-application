/**
 * 首页页面对象 (Page Object)
 */
import { screen, fireEvent, waitFor } from '@testing-library/react'

/**
 * 首页元素选择器
 */
export const HomePageSelectors = {
  // 页面容器
  homePage: '.home-page',
  homeContainer: '.home-container',
  
  // 欢迎区域
  welcomeSection: '.welcome-section',
  welcomeTitle: '🎉 登录成功',
  welcomeMessage: '.welcome-message',
  
  // 用户信息
  userPhone: '.user-phone',
  userInfo: '.user-info',
  
  // 退出按钮
  logoutButton: 'button[data-testid="logout-button"]',
  logoutButtonText: '退出登录',
  
  // 加载状态
  loading: '.loading',
  spinner: '.spinner',
}

/**
 * 首页页面对象类
 */
export class HomePage {
  private container: HTMLElement

  constructor(container: HTMLElement = document.body) {
    this.container = container
  }

  /**
   * 获取欢迎标题
   */
  getWelcomeTitle(): string {
    const title = this.container.querySelector(HomePageSelectors.welcomeSection)
    return title?.querySelector('h1')?.textContent || ''
  }

  /**
   * 获取欢迎消息
   */
  getWelcomeMessage(): string {
    return (
      this.container.querySelector(HomePageSelectors.welcomeMessage)?.textContent || ''
    )
  }

  /**
   * 获取用户手机号
   */
  getUserPhone(): string | null {
    const phoneEl = this.container.querySelector(HomePageSelectors.userPhone)
    if (!phoneEl) return null
    // 提取手机号文本
    const text = phoneEl.textContent || ''
    const match = text.match(/1[3-9]\d{9}/)
    return match ? match[0] : null
  }

  /**
   * 获取退出按钮
   */
  getLogoutButton(): HTMLButtonElement | null {
    return this.container.querySelector(HomePageSelectors.logoutButton) as HTMLButtonElement | null
  }

  /**
   * 点击退出按钮
   */
  clickLogout(): void {
    const button = this.getLogoutButton()
    if (button) {
      fireEvent.click(button)
    }
  }

  /**
   * 检查是否显示用户信息
   */
  isUserInfoVisible(): boolean {
    return !!this.container.querySelector(HomePageSelectors.userInfo)
  }

  /**
   * 检查页面是否加载
   */
  isLoaded(): boolean {
    return !!(
      this.container.querySelector(HomePageSelectors.homeContainer) ||
      this.container.querySelector(HomePageSelectors.welcomeSection)
    )
  }

  /**
   * 检查退出按钮是否可用
   */
  isLogoutButtonEnabled(): boolean {
    const button = this.getLogoutButton()
    return !button?.disabled
  }

  /**
   * 等待页面加载
   */
  async waitForLoaded(timeout: number = 5000): Promise<boolean> {
    try {
      await waitFor(() => {
        if (!this.isLoaded()) throw new Error('Page not loaded')
      }, { timeout })
      return true
    } catch {
      return false
    }
  }

  /**
   * 退出登录
   */
  async logout(): Promise<boolean> {
    try {
      this.clickLogout()
      await waitFor(() => {
        // 等待退出完成，页面应该回到登录页
        const logoutButton = this.getLogoutButton()
        if (logoutButton) throw new Error('Still logged in')
      }, { timeout: 3000 })
      return true
    } catch {
      return false
    }
  }

  /**
   * 获取用户信息文本
   */
  getUserInfoText(): string {
    const userInfo = this.container.querySelector(HomePageSelectors.userInfo)
    return userInfo?.textContent || ''
  }
}

export default HomePage
