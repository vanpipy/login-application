/**
 * 测试数据 fixtures
 */

// 测试手机号
export const TEST_PHONES = {
  // 默认测试用户 - 可直接登录
  DEFAULT_USER: '13800010002',
  DEFAULT_CODE: '123456',
  
  // 白名单用户
  WHITELIST_USER: '13800138000',
  
  // 未注册用户 - 触发"未注册"错误
  UNREGISTERED: '13900000000',
  
  // 格式错误 - 短号
  SHORT: '138000',
  
  // 格式错误 - 字母
  WITH_LETTERS: '1380001000a',
  
  // 格式错误 - 超长
  TOO_LONG: '138000100001',
}

// 测试验证码
export const TEST_CODES = {
  // 正确验证码
  CORRECT: '123456',
  
  // 错误验证码
  WRONG: '000000',
  
  // 过期验证码（模拟）
  EXPIRED: '999999',
}

// 测试错误消息
export const ERROR_MESSAGES = {
  INVALID_PHONE: '请输入正确的手机号',
  PHONE_NOT_REGISTERED: '该手机号未注册',
  CODE_SEND_TOO_FREQUENT: '发送太频繁，请稍后再试',
  CODE_ERROR: '验证码错误，请重新输入',
  CODE_EXPIRED: '验证码已过期，请重新获取',
  ACCOUNT_LOCKED: '验证失败次数过多，请稍后再试',
  NETWORK_ERROR: '网络错误，请稍后重试',
  CODE_INCOMPLETE: '请输入完整的验证码',
}

// 测试配置
export const TEST_CONFIG = {
  // 倒计时时长（秒）
  COUNTDOWN_SECONDS: 60,
  
  // 验证码长度
  CODE_LENGTH: 6,
  
  // API 延迟（毫秒）
  API_DELAY: 500,
  
  // 最大错误尝试次数
  MAX_ERROR_ATTEMPTS: 5,
}

// 期望的用户流程步骤
export const USER_FLOWS = {
  // 成功登录流程
  SUCCESS_LOGIN: [
    '输入手机号',
    '点击获取验证码',
    '输入正确验证码',
    '点击登录',
    '登录成功跳转首页',
  ],
  
  // 默认用户登录流程（简化）
  DEFAULT_USER_LOGIN: [
    '输入默认手机号',
    '输入默认验证码',
    '点击登录',
    '登录成功',
  ],
  
  // 错误流程 - 手机号格式错误
  INVALID_PHONE_FLOW: [
    '输入格式错误的手机号',
    '点击获取验证码',
    '显示格式错误提示',
  ],
  
  // 错误流程 - 验证码错误
  WRONG_CODE_FLOW: [
    '输入手机号',
    '获取验证码',
    '输入错误验证码',
    '点击登录',
    '显示验证码错误',
  ],
  
  // 频率限制流程
  FREQUENT_SEND_FLOW: [
    '输入手机号',
    '点击获取验证码',
    '立即再次点击',
    '显示频率限制提示',
  ],
}
