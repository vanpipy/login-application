/**
 * 测试工具函数
 */

/**
 * 等待指定时间
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 等待元素出现
 */
export async function waitForElement(
  selector: string,
  timeout: number = 5000
): Promise<Element | null> {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    const element = document.querySelector(selector)
    if (element) return element
    await wait(100)
  }
  return null
}

/**
 * 模拟用户输入
 */
export function simulateInput(
  element: HTMLInputElement,
  value: string
): void {
  // 设置值
  element.value = value
  
  // 触发输入事件
  element.dispatchEvent(new Event('input', { bubbles: true }))
  
  // 触发变化事件
  element.dispatchEvent(new Event('change', { bubbles: true }))
}

/**
 * 模拟粘贴
 */
export function simulatePaste(
  element: HTMLInputElement,
  text: string
): void {
  // 创建剪贴板数据
  const clipboardData = {
    getData: () => text,
  }
  
  // 触发粘贴事件
  element.dispatchEvent(
    new ClipboardEvent('paste', {
      bubbles: true,
      cancelable: true,
      clipboardData: clipboardData as DataTransfer,
    })
  )
}

/**
 * 模拟点击
 */
export function simulateClick(element: Element): void {
  element.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window,
    })
  )
}

/**
 * 模拟键盘事件
 */
export function simulateKeydown(
  element: Element,
  key: string,
  keyCode: number
): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key,
      keyCode,
    })
  )
}

/**
 * 清理 localStorage
 */
export function clearStorage(): void {
  window.localStorage.clear()
  window.sessionStorage.clear()
}

/**
 * 设置 localStorage
 */
export function setStorage(key: string, value: string): void {
  window.localStorage.setItem(key, value)
}

/**
 * 获取 localStorage
 */
export function getStorage(key: string): string | null {
  return window.localStorage.getItem(key)
}

/**
 * 验证手机号格式
 */
export function isValidPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone)
}

/**
 * 验证验证码格式
 */
export function isValidCode(code: string): boolean {
  return /^\d{6}$/.test(code)
}

/**
 * 生成随机手机号
 */
export function generateRandomPhone(): string {
  const prefixes = ['130', '131', '132', '133', '134', '135', '136', '137', '138', '139',
                     '145', '147', '149',
                     '150', '151', '152', '153', '155', '156', '157', '158', '159',
                     '165', '166',
                     '170', '171', '172', '173', '175', '176', '177', '178',
                     '180', '181', '182', '183', '184', '185', '186', '187', '188', '189',
                     '190', '191', '193', '195', '197', '198', '199']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const suffix = String(Math.floor(Math.random() * 100000000)).padStart(8, '0')
  return prefix + suffix
}

/**
 * 生成随机验证码
 */
export function generateRandomCode(length: number = 6): string {
  return String(Math.floor(Math.random() * Math.pow(10, length))).padStart(length, '0')
}

/**
 * 创建 Mock API 响应
 */
export function createMockResponse<T>(data: T, delay: number = 0): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay)
  })
}

/**
 * 创建 Mock API 错误响应
 */
export function createMockError(message: string, status: number = 400): Partial<Response> {
  return {
    ok: false,
    status,
    statusText: message,
  }
}

/**
 * 捕获控制台错误
 */
export function captureConsoleErrors(callback: () => void): string[] {
  const errors: string[] = []
  const originalError = console.error
  
  console.error = (...args: unknown[]) => {
    errors.push(args.map(String).join(' '))
    originalError.apply(console, args)
  }
  
  callback()
  
  console.error = originalError
  return errors
}

/**
 * 等待回调完成
 */
export async function flushPromises(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 0))
}
