/**
 * App 页面对象 (Page Object)
 * 统一管理登录页和首页的切换
 */
import { fireEvent, waitFor } from '@testing-library/react'
import { LoginPage, LoginPageSelectors } from './LoginPage'
import { HomePage, HomePageSelectors } from './HomePage'

/**
 * App 页面状态
 */
export enum AppState {
  LOADING = 'loading',
  LOGIN = 'login',
  HOME = 'home',
}

/**
 * App 页面对象类
 */
export class AppPage {
  private container: HTMLElement

  constructor(container: HTMLElement = document.body) {
    this.container = container
  }

  /**
   * 获取当前应用状态
   */
  getState(): AppState {
    // 检查加载状态
    if (this.container.querySelector('.app.loading')) {
      return AppState.LOADING
    }
    
    // 检查首页
    if (this.container.querySelector(HomePageSelectors.homePage)) {
      return AppState.HOME
    }
    
    // 检查登录页
    if (this.container.querySelector(LoginPageSelectors.loginPage)) {
      return AppState.LOGIN
    }
    
    // 默认返回加载状态
    return AppState.LOADING
  }

  /**
   * 检查是否在登录页
   */
  isLoginPage(): boolean {
    return this.getState() === AppState.LOGIN
  }

  /**
   * 检查是否在首页
   */
  isHomePage(): boolean {
    return this.getState() === AppState.HOME
  }

  /**
   * 检查是否在加载中
   */
  isLoading(): boolean {
    return this.getState() === AppState.LOADING
  }

  /**
   * 获取登录页面对象
   */
  getLoginPage(): LoginPage {
    return new LoginPage(this.container)
  }

  /**
   * 获取首页页面对象
   */
  getHomePage(): HomePage {
    return new HomePage(this.container)
  }

  /**
   * 等待应用加载完成
   */
  async waitForLoad(timeout: number = 5000): Promise<boolean> {
    try {
      await waitFor(
        () => {
          const state = this.getState()
          if (state === AppState.LOADING) throw new Error('Still loading')
        },
        { timeout }
      )
      return true
    } catch {
      return false
    }
  }

  /**
   * 等待跳转到首页
   */
  async waitForHomePage(timeout: number = 5000): Promise<boolean> {
    try {
      await waitFor(
        () => {
          if (!this.isHomePage()) throw new Error('Not on home page')
        },
        { timeout }
      )
      return true
    } catch {
      return false
    }
  }

  /**
   * 等待跳转到登录页
   */
  async waitForLoginPage(timeout: number = 5000): Promise<boolean> {
    try {
      await waitFor(
        () => {
          if (!this.isLoginPage()) throw new Error('Not on login page')
        },
        { timeout }
      )
      return true
    } catch {
      return false
    }
  }

  /**
   * 模拟退出登录（通过 localStorage）
   */
  simulateLogout(): void {
    window.localStorage.removeItem('token')
    window.localStorage.removeItem('otherDeviceLoggedIn')
  }

  /**
   * 模拟已登录状态（通过 localStorage）
   */
  simulateLoggedIn(phone: string = '13800010002'): void {
    window.localStorage.setItem('token', 'mock-token')
    window.localStorage.setItem('lastPhone', phone)
  }

  /**
   * 完整登录流程
   */
  async login(phone: string, code: string): Promise<boolean> {
    const loginPage = this.getLoginPage()
    
    // 等待登录页加载
    await this.waitForLoginPage()
    
    // 输入手机号
    loginPage.inputPhone(phone)
    
    // 输入验证码
    loginPage.inputCode(code)
    
    // 点击登录
    loginPage.clickLogin()
    
    // 等待跳转到首页
    return await this.waitForHomePage()
  }

  /**
   * 默认用户登录
   */
  async loginAsDefaultUser(): Promise<boolean> {
    return this.login('13800010002', '123456')
  }

  /**
   * 退出登录
   */
  async logout(): Promise<boolean> {
    const homePage = this.getHomePage()
    
    // 确保在首页
    if (!this.isHomePage()) return false
    
    // 点击退出
    homePage.clickLogout()
    
    // 等待跳转到登录页
    return await this.waitForLoginPage()
  }
}

export default AppPage
