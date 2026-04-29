# 🧪 E2E 测试指南

本文档介绍如何运行项目的端到端 (End-to-End) 测试。

## 目录结构

```
e2e/
├── tests/
│   ├── pages/              # 页面对象 (Page Objects)
│   │   ├── LoginPage.ts    # 登录页页面对象
│   │   ├── HomePage.ts     # 首页页面对象
│   │   └── App.ts          # App 页面对象
│   ├── fixtures/           # 测试数据
│   │   └── testData.ts     # 测试用例数据
│   ├── utils/              # 测试工具
│   │   └── helpers.ts      # 辅助函数
│   ├── setup.ts            # 测试设置
│   ├── login.test.ts       # 登录流程测试
│   ├── home.test.ts        # 首页测试
│   ├── error-handling.test.ts    # 错误处理测试
│   ├── countdown.test.ts   # 倒计时测试
│   └── flows.test.ts       # 完整流程测试
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## 运行测试

### 安装依赖

```bash
cd e2e && bun install
```

### 运行所有测试

```bash
# 单次运行
bun run test

# 监听模式
bun run test:watch

# 带 UI
bun run test:ui
```

### 从根目录运行

```bash
# 单次运行
bun run test:e2e

# 监听模式
bun run test:e2e:watch

# 带 UI
bun run test:e2e:ui
```

### 运行所有测试 (包括单元测试)

```bash
bun run test:all
```

## 测试覆盖

### 登录流程测试 (`login.test.ts`)
- ✅ 页面加载
- ✅ 手机号输入（仅数字、长度限制）
- ✅ 获取验证码
- ✅ 验证码输入（自动跳格、粘贴）
- ✅ 登录按钮状态
- ✅ 默认用户登录

### 首页测试 (`home.test.ts`)
- ✅ 登录成功显示首页
- ✅ 显示用户手机号
- ✅ 退出登录功能
- ✅ 会话保持

### 错误处理测试 (`error-handling.test.ts`)
- ❌ 手机号格式错误
- ❌ 验证码错误
- ❌ 验证码过期
- ❌ 手机号未注册
- ❌ 发送频率限制
- ❌ 账号锁定
- ❌ 网络错误
- ✅ 错误恢复

### 倒计时测试 (`countdown.test.ts`)
- ✅ 倒计时显示
- ✅ 倒计时递减
- ✅ 按钮禁用
- ✅ 倒计时结束恢复

### 完整流程测试 (`flows.test.ts`)
- ✅ 默认用户登录流程
- ✅ 发送失败重试
- ✅ 验证码错误重试
- ✅ 多设备登录确认
- ✅ 退出登录重新登录
- ✅ 记住手机号
- ✅ 边界情况测试
- ✅ 性能与稳定性测试

## 页面对象模式

测试使用 **Page Object** 模式来封装页面元素和操作：

```typescript
import { LoginPage } from './pages/LoginPage'

// 创建页面对象
const loginPage = new LoginPage()

// 输入手机号
loginPage.inputPhone('13800010002')

// 点击发送验证码
loginPage.clickSendCode()

// 输入验证码
loginPage.inputCode('123456')

// 点击登录
loginPage.clickLogin()
```

## 测试数据

测试数据定义在 `tests/fixtures/testData.ts`：

```typescript
export const TEST_PHONES = {
  DEFAULT_USER: '13800010002',    // 默认测试用户
  DEFAULT_CODE: '123456',         // 默认验证码
  WHITELIST_USER: '13800138000',  // 白名单用户
  UNREGISTERED: '13900000000',    // 未注册用户
}

export const ERROR_MESSAGES = {
  INVALID_PHONE: '请输入正确的手机号',
  CODE_ERROR: '验证码错误，请重新输入',
  // ...
}
```

## 模拟 API

测试使用 Mock API 来模拟后端响应：

```typescript
vi.mock('../../client/src/api/auth', () => ({
  authApi: {
    sendCode: vi.fn().mockResolvedValue({ success: true }),
    verify: vi.fn().mockResolvedValue({ success: true, token: 'mock-token' }),
    checkSession: vi.fn().mockResolvedValue({ loggedIn: false }),
    logout: vi.fn().mockResolvedValue({ success: true }),
  },
}))
```

## 测试命令参考

| 命令 | 说明 |
|------|------|
| `bun run test` | 运行所有测试 |
| `bun run test:watch` | 监听模式 |
| `bun run test:ui` | 打开 Vitest UI |
| `bun run test:coverage` | 生成覆盖率报告 |

## 注意事项

1. 测试使用 `jsdom` 环境
2. 每个测试前自动清理 `localStorage` 和 `sessionStorage`
3. 测试超时设置为 10 秒
4. 失败的测试会自动重试 2 次
