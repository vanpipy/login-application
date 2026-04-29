/**
 * 登录页面页面对象 (Page Object)
 */
import { screen, fireEvent, waitFor } from '@testing-library/react'
import type { BoundFunctions } from '@testing-library/react'
import type { Queries } from '@testing-library/react'

/**
 * 登录页面元素选择器
 */
export const LoginPageSelectors = {
  // 页面容器
  loginPage: '.login-page',
  loginContainer: '.login-container',
  
  // 标题
  title: '.login-title',
  titleText: '手机号登录',
  
  // 表单
  formGroup: '.form-group',
  
  // 手机号输入
  phoneInput: 'input[data-testid="phone-input"]',
  phoneInputLegacy: 'input[placeholder*="手机号"]',
  
  // 验证码输入
  codeInputContainer: '.verify-code-input',
  codeInputs: 'input[data-testid="code-input"]',
  codeInput: (index: number) => `input[data-testid="code-input-${index}"]`,
  
  // 发送验证码按钮
  sendCodeButton: 'button[data-testid="send-code-btn"]',
  countdownButton: '.countdown-button',
  
  // 登录按钮
  loginButton: 'button[data-testid="login-button"]',
  loginButtonText: '登录',
  
  // 错误消息
  errorMessage: '.error-message',
  
  // 加载状态
  loadingButton: 'button[disabled]',
  loadingSpinner: '.spinner',
  
  // 模态框
  modal: '.modal-overlay',
  modalContent: '.modal-content',
  modalCancelButton: 'button:contains("取消")',
  modalConfirmButton: 'button:contains("继续登录")',
}

/**
 * 登录页面对象类
 */
export class LoginPage {
  private container: HTMLElement

  constructor(container: HTMLElement = document.body) {
    this.container = container
  }

  /**
   * 获取页面标题
   */
  getTitle(): string {
    const title = this.container.querySelector(LoginPageSelectors.title)
    return title?.textContent || ''
  }

  /**
   * 输入手机号
   */
  inputPhone(phone: string): void {
    const input = this.getPhoneInput()
    if (input) {
      fireEvent.change(input, { target: { value: phone } })
    }
  }

  /**
   * 获取手机号输入框
   */
  getPhoneInput(): HTMLInputElement | null {
    return (
      this.container.querySelector(LoginPageSelectors.phoneInput) ||
      this.container.querySelector(LoginPageSelectors.phoneInputLegacy)
    ) as HTMLInputElement | null
  }

  /**
   * 点击获取验证码按钮
   */
  clickSendCode(): void {
    const button = this.getSendCodeButton()
    if (button) {
      fireEvent.click(button)
    }
  }

  /**
   * 获取发送验证码按钮
   */
  getSendCodeButton(): HTMLButtonElement | null {
    return this.container.querySelector(LoginPageSelectors.sendCodeButton) as HTMLButtonElement | null
  }

  /**
   * 点击登录按钮
   */
  clickLogin(): void {
    const button = this.getLoginButton()
    if (button) {
      fireEvent.click(button)
    }
  }

  /**
   * 获取登录按钮
   */
  getLoginButton(): HTMLButtonElement | null {
    return this.container.querySelector(LoginPageSelectors.loginButton) as HTMLButtonElement | null
  }

  /**
   * 输入验证码
   */
  inputCode(code: string): void {
    const inputs = this.getCodeInputs()
    const codeArray = code.split('')
    
    codeArray.forEach((digit, index) => {
      if (inputs[index]) {
        fireEvent.change(inputs[index], { target: { value: digit } })
        fireEvent.keyDown(inputs[index], { key: 'Digit' + digit, keyCode: 48 + parseInt(digit) })
      }
    })
  }

  /**
   * 获取验证码输入框列表
   */
  getCodeInputs(): HTMLInputElement[] {
    const inputs = this.container.querySelectorAll(LoginPageSelectors.codeInputs)
    return Array.from(inputs) as HTMLInputElement[]
  }

  /**
   * 粘贴验证码
   */
  pasteCode(code: string): void {
    const firstInput = this.getCodeInputs()[0]
    if (firstInput) {
      fireEvent.paste(firstInput, {
        clipboardData: {
          getData: () => code,
        },
      })
    }
  }

  /**
   * 获取错误消息
   */
  getErrorMessage(): string | null {
    const errorEl = this.container.querySelector(LoginPageSelectors.errorMessage)
    return errorEl?.textContent || null
  }

  /**
   * 等待错误消息出现
   */
  async waitForErrorMessage(timeout: number = 3000): Promise<string | null> {
    try {
      await waitFor(() => {
        const error = this.getErrorMessage()
        if (!error) throw new Error('No error message')
      }, { timeout })
      return this.getErrorMessage()
    } catch {
      return null
    }
  }

  /**
   * 检查登录按钮是否禁用
   */
  isLoginButtonDisabled(): boolean {
    const button = this.getLoginButton()
    return button?.disabled || false
  }

  /**
   * 检查发送验证码按钮是否禁用
   */
  isSendCodeButtonDisabled(): boolean {
    const button = this.getSendCodeButton()
    return button?.disabled || false
  }

  /**
   * 获取倒计时文本
   */
  getCountdownText(): string | null {
    const button = this.container.querySelector(LoginPageSelectors.countdownButton)
    return button?.textContent || null
  }

  /**
   * 获取模态框
   */
  getModal(): HTMLElement | null {
    return this.container.querySelector(LoginPageSelectors.modal)
  }

  /**
   * 点击模态框确认按钮
   */
  clickModalConfirm(): void {
    const modal = this.getModal()
    const confirmButton = modal?.querySelector('button.primary') || modal?.querySelector('button:last-child')
    if (confirmButton) {
      fireEvent.click(confirmButton)
    }
  }

  /**
   * 点击模态框取消按钮
   */
  clickModalCancel(): void {
    const modal = this.getModal()
    const cancelButton = modal?.querySelector('button:first-child')
    if (cancelButton) {
      fireEvent.click(cancelButton)
    }
  }

  /**
   * 检查页面是否加载
   */
  isLoaded(): boolean {
    return !!this.container.querySelector(LoginPageSelectors.loginContainer)
  }

  /**
   * 完整登录流程 - 默认用户
   */
  async loginAsDefaultUser(): Promise<boolean> {
    // 1. 输入手机号
    this.inputPhone('13800010002')
    
    // 2. 输入验证码
    this.inputCode('123456')
    
    // 3. 点击登录
    this.clickLogin()
    
    // 4. 等待处理
    await waitFor(() => {
      const error = this.getErrorMessage()
      if (error) throw new Error(error)
    }, { timeout: 3000 }).catch(() => false)
    
    return true
  }

  /**
   * 验证手机号格式
   */
  async validatePhoneOnBlur(): Promise<void> {
    const input = this.getPhoneInput()
    if (input) {
      fireEvent.blur(input)
    }
  }
}

export default LoginPage
