# 手机号登录 - 执行计划

## Project Structure (Mock + Real API)
```
exam/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/      # UI组件
│   │   │   ├── PhoneInput.tsx
│   │   │   ├── VerifyCodeInput.tsx
│   │   │   └── CountdownButton.tsx
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   └── HomePage.tsx
│   │   ├── api/
│   │   │   └── auth.ts       # API 服务层 (自动切换 Mock/Real)
│   │   ├── mocks/
│   │   │   └── mockServer.ts # Mock 数据与延时模拟
│   │   ├── hooks/
│   │   │   └── useCountdown.ts
│   │   ├── utils/
│   │   │   └── validation.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── server/                 # Node.js Backend (Real API)
│   ├── src/
│   │   ├── config/
│   │   │   └── index.ts      # 配置文件 (白名单、锁定限制等)
│   │   ├── routes/
│   │   │   └── auth.ts       # 认证路由
│   │   ├── services/
│   │   │   └── auth.ts       # 认证业务逻辑
│   │   ├── db/
│   │   │   └── store.ts      # 数据存储
│   │   └── index.ts          # 服务入口
│   └── package.json
```

---

## API Design (Dual Mode)

### Real API (Backend)
| Method | Endpoint | Request | Response |
|--------|----------|---------|----------|
| POST | `/api/send-code` | `{phone: string}` | `{success: boolean, message: string}` |
| POST | `/api/verify` | `{phone: string, code: string}` | `{success: boolean, token?: string, message?: string, otherDeviceLoggedIn?: boolean}` |
| GET | `/api/check-session` | - | `{loggedIn: boolean, phone?: string}` |
| POST | `/api/logout` | - | `{success: boolean}` |

### Mock API (Client)
与 Real API 响应格式一致，通过 `VITE_USE_MOCK=true` 环境变量切换

### Mock 错误场景模拟
| 场景 | 触发条件 | 响应 message |
|------|----------|--------------|
| 默认用户登录 | `phone === '13800010002' && code === '123456'` | `{success: true, token: "mock-token-default"}` |
| 手机号未注册 | `phone === '13800000000'` | "该手机号未注册" |
| 验证码错误 | `code !== storedCode && code !== '123456'` | "验证码错误，请重新输入" |
| 验证码过期 | `code expired` | "验证码已过期，请重新获取" |
| 发送太频繁 | `lastSendTime < 60s` | "发送太频繁，请稍后再试" |
| 账号已锁定 | `errorCount >= 5` | "验证失败次数过多，请稍后再试" |

---

## Server 配置项 (server/src/config/index.ts)

```typescript
interface AppConfig {
  // 验证码配置
  codeLength: number;           // 验证码长度 (默认: 6)
  codeExpireMinutes: number;     // 验证码有效期 (默认: 5分钟)

  // 频率限制配置
  sendIntervalSeconds: number;  // 发送间隔 (默认: 60秒)

  // 锁定限制配置
  maxErrorAttempts: number;      // 最大错误次数 (默认: 5次)
  lockDurationMinutes: number;   // 锁定时长 (默认: 15分钟)

  // 白名单配置
  whitelist: string[];            // 手机号白名单 (无需注册即可登录)

  // 默认测试用户配置
  defaultUsers: string[];         // 默认测试用户 (默认: ['13800010002'])
  defaultCode: string;            // 默认测试验证码 (默认: '123456')
}

// 默认配置值
const DEFAULT_CONFIG: AppConfig = {
  codeLength: 6,
  codeExpireMinutes: 5,
  sendIntervalSeconds: 60,
  maxErrorAttempts: 5,
  lockDurationMinutes: 15,
  whitelist: ['13800010002', '13800138000'],  // 含默认测试用户
  defaultUsers: ['13800010002'],
  defaultCode: '123456',
};
```

---

## Server 数据存储 (server/src/db/store.ts)

```typescript
interface Store {
  // 手机号注册表 (白名单逻辑)
  users: Map<string, {
    createdAt: number;
  }>;

  // 验证码存储
  codes: Map<string, {
    code: string;
    expiresAt: number;
    errorCount: number;        // 错误次数
    lockedUntil: number | null; // 锁定截止时间
  }>;

  // 会话存储
  sessions: Map<string, {
    phone: string;
    createdAt: number;
    lastActiveAt: number;       // 上次活跃时间
    lastLoginAt: number;        // 上次登录时间
    lastDeviceId: string;       // 上次登录设备ID
    deviceId: string;           // 当前设备ID
  }>;

  // 发送记录 (用于频率限制)
  sendRecords: Map<string, {
    lastSendAt: number;
  }>;
}
```

---

## 发送验证码流程 (带锁定)

```
Client                              Server
   │                                   │
   │  POST /api/send-code              │
   │  {phone: "13800138000"}           │
   │ ─────────────────────────────────>│
   │                                   │
   │                          ┌────────┴────────┐
   │                          │ 1. 校验手机号格式 │
   │                          │ 2. 检查是否锁定   │◀─── 检查 lockedUntil
   │                          │ 3. 检查白名单     │◀─── 不在白名单需注册
   │                          │ 4. 检查发送频率   │
   │                          │ 5. 生成6位验证码  │
   │                          │ 6. 存储(含错误计数)│
   │                          │ 7. 发送短信(模拟) │
   │                          └────────┬────────┘
   │                                   │
   │  {success: true/false,           │
   │   message: "..."}                 │
   │ <─────────────────────────────────│
   │                                   │
   ▼                                   ▼
```

---

## 登录流程 (带默认用户 + 多设备检测 + 锁定)

```
Client                              Server
   │                                   │
   │  POST /api/verify                 │
   │  {phone: "13800010002",           │
   │   code: "123456"}                 │
   │ ─────────────────────────────────>│
   │                                   │
   │                          ┌────────┴────────┐
   │                          │ 1. 校验参数       │
   │                          │ 2. 检查是否锁定   │
   │                          │ 3. 检查默认用户   │◀─── 13800010002 + 123456
   │                          │    └ 命中: 直接通过│
   │                          │ 4. 查询验证码     │
   │                          │ 5. 验证是否过期   │
   │                          │ 6. 验证是否正确   │
   │                          │    ├ 正确: 重置计数│
   │                          │    └ 错误: +1计数 │
   │                          │       └ 超限锁定  │
   │                          │ 7. 检查多设备登录 │
   │                          │    └ 比较 lastDeviceId│
   │                          │ 8. 生成/更新token │
   │                          │    └ 更新 lastLoginAt│
   │                          │    └ 更新 lastDeviceId│
   │                          │ 9. 删除验证码     │
   │                          └────────┬────────┘
   │                                   │
   │  {success: true,                  │
   │   token: "xxx",                   │
   │   otherDeviceLoggedIn: true/false}│
   │ <─────────────────────────────────│
   │                                   │
   ▼                                   ▼
```

### 多设备检测逻辑
```typescript
// 如果当前设备的 session 存在，且 lastDeviceId !== 当前 deviceId
// 则 otherDeviceLoggedIn = true
```

---

## Task 1: 项目初始化 (3分钟)

| # | Task | File |
|---|------|------|
| 1.1 | 初始化 client 项目 (Vite + React + TS) | `client/package.json`, `vite.config.ts`, `tsconfig.json` |
| 1.2 | 初始化 server 项目 (Express + TypeScript) | `server/package.json`, `server/tsconfig.json` |
| 1.3 | 入口文件 | `client/index.html`, `client/src/main.tsx` |
| 1.4 | 环境变量配置 | `client/.env`, `server/.env` |

---

## Task 2: Server 配置 (2分钟)

| # | Task | File |
|---|------|------|
| 2.1 | 配置文件 (验证码/频率/锁定/白名单/默认用户) | `server/src/config/index.ts` |

---

## Task 3: 后端服务 (8分钟)

| # | Task | File |
|---|------|------|
| 3.1 | 数据存储层 (含 lastLoginAt, lastDeviceId, lockedUntil) | `server/src/db/store.ts` |
| 3.2 | 认证业务逻辑 (默认用户/锁定/白名单/多设备检测) | `server/src/services/auth.ts` |
| 3.3 | 发送验证码接口 POST `/api/send-code` | `server/src/routes/auth.ts` |
| 3.4 | 验证登录接口 POST `/api/verify` | `server/src/routes/auth.ts` |
| 3.5 | 检查会话接口 GET `/api/check-session` | `server/src/routes/auth.ts` |
| 3.6 | 退出登录接口 POST `/api/logout` | `server/src/routes/auth.ts` |

---

## Task 4: Mock 服务 (5分钟)

| # | Task | File |
|---|------|------|
| 4.1 | Mock Server (模拟网络延迟 + 错误场景) | `client/src/mocks/mockServer.ts` |
| 4.2 | API 自动切换 (Mock/Real) | `client/src/api/auth.ts` |
| 4.3 | 默认用户 + 发送频率限制 + 白名单 + 锁定模拟 | `client/src/mocks/mockServer.ts` |

---

## Task 5: 前端工具函数 (3分钟)

| # | Task | File |
|---|------|------|
| 5.1 | 手机号校验函数 | `client/src/utils/validation.ts` |
| 5.2 | 错误类型定义 | `client/src/api/types.ts` |

---

## Task 6: 手机号输入组件 (5分钟)

| # | Task | File |
|---|------|------|
| 6.1 | 手机号输入框 (仅数字输入) | `client/src/components/PhoneInput.tsx` |
| 6.2 | 失去焦点时格式校验 | `client/src/components/PhoneInput.tsx` |
| 6.3 | **P2: 自动填入上次手机号** | `client/src/components/PhoneInput.tsx` |

---

## Task 7: 验证码发送按钮 (5分钟)

| # | Task | File |
|---|------|------|
| 7.1 | 倒计时 Hook | `client/src/hooks/useCountdown.ts` |
| 7.2 | 倒计时按钮组件 | `client/src/components/CountdownButton.tsx` |

---

## Task 8: 验证码输入组件 (5分钟)

| # | Task | File |
|---|------|------|
| 8.1 | 6格验证码输入框 | `client/src/components/VerifyCodeInput.tsx` |
| 8.2 | 自动跳格逻辑 | `client/src/components/VerifyCodeInput.tsx` |
| 8.3 | 粘贴支持 (paste事件) | `client/src/components/VerifyCodeInput.tsx` |

---

## Task 9: 登录页面整合 (7分钟)

| # | Task | File |
|---|------|------|
| 9.1 | 登录页面主组件 | `client/src/pages/LoginPage.tsx` |
| 9.2 | 登录按钮 + 错误提示（四种类型） | `client/src/pages/LoginPage.tsx` |
| 9.3 | P1: 第6格自动提交 | `client/src/components/VerifyCodeInput.tsx` |
| 9.4 | P1: 登录状态保持 | `client/src/App.tsx` |
| 9.5 | **P2: 多设备登录确认弹窗** | `client/src/pages/LoginPage.tsx` |
| 9.6 | **锁定提示处理** | `client/src/pages/LoginPage.tsx` |

---

## Task 10: 首页 (2分钟)

| # | Task | File |
|---|------|------|
| 10.1 | 首页 + 退出登录 | `client/src/pages/HomePage.tsx` |

---

## Task 11: 样式美化 (3分钟)

| # | Task | File |
|---|------|------|
| 11.1 | 移动端适配样式 | `client/src/index.css` |
| 11.2 | 组件样式 | 各组件内联或 CSS modules |

---

## Task 12: 全流程测试验证 (5分钟)

| # | Task | 说明 |
|---|------|------|
| 12.1 | 手机号输入测试 | 仅数字、格式校验、错误提示 |
| 12.2 | 验证码发送测试 | 60秒倒计时、频率限制、白名单 |
| 12.3 | 验证码输入测试 | 6格输入、自动跳格、粘贴支持 |
| 12.4 | 默认用户登录测试 | 13800010002 + 123456 |
| 12.5 | 登录流程测试 | 错误提示、登录成功、状态保持 |
| 12.6 | 锁定功能测试 | 连续错误5次后锁定 |
| 12.7 | P2功能测试 | 记住手机号、多设备提示 |
| 12.8 | Mock/Real 切换测试 | 环境变量切换验证 |

---

## 时间分配表

| Task | 预计时间 | 累计 |
|------|---------|------|
| 1. 项目初始化 | 3min | 3min |
| 2. Server 配置 | 2min | 5min |
| 3. 后端服务 | 8min | 13min |
| 4. Mock 服务 | 5min | 18min |
| 5. 前端工具 | 3min | 21min |
| 6. 手机号输入 | 5min | 26min |
| 7. 验证码按钮 | 5min | 31min |
| 8. 验证码输入 | 5min | 36min |
| 9. 登录页面 | 7min | 43min |
| 10. 首页 | 2min | 45min |
| 11. 样式美化 | 3min | 48min |
| 12. 全流程测试 | 5min | 53min |

---

**总计**: 53分钟

---

## 需求覆盖清单

| 优先级 | 需求项 | 状态 |
|--------|--------|------|
| **P0** |
| | 手机号输入框（仅数字） | ✅ |
| | 格式提示（点击发送按钮后） | ✅ |
| | 实时校验反馈（失去焦点） | ✅ |
| | 发送验证码按钮 | ✅ |
| | 发送后进入等待状态（60秒倒计时） | ✅ |
| | 倒计时结束恢复 | ✅ |
| | 6格验证码输入 | ✅ |
| | 自动跳格 | ✅ |
| | 粘贴支持 | ✅ |
| | 登录按钮 | ✅ |
| | 错误提示（三种类型） | ✅ |
| **P1** |
| | 发送频率提示 | ✅ |
| | 输入完成自动提交 | ✅ |
| | 登录状态保持 | ✅ |
| **P2** |
| | 记住手机号 | ✅ |
| | 多设备提示 | ✅ |
| **安全增强** |
| | 上次登录时间记录 | ✅ |
| | 本地白名单 | ✅ |
| | 错误锁定限制 (可配置) | ✅ |
| | 默认测试用户 | ✅ |

---

## 错误类型完整清单

| 错误类型 | 触发条件 | 提示文案 |
|----------|----------|----------|
| 手机号格式错误 | 不符合 11位手机号格式 | "请输入正确的手机号" |
| 手机号未注册 | 不在白名单且非默认用户 | "该手机号未注册" |
| 发送太频繁 | 60秒内重复请求 | "发送太频繁，请稍后再试" |
| 账号已锁定 | 连续错误5次 | "验证失败次数过多，请15分钟后再试" |
| 验证码错误 | 验证码不匹配 | "验证码错误，请重新输入" |
| 验证码过期 | 超过5分钟 | "验证码已过期，请重新获取" |

---

## 测试账号

| 手机号 | 类型 | 验证码 | 说明 |
|--------|------|--------|------|
| `13800010002` | **默认测试用户** | `123456` | 缺省用户，可直接登录验证 |
| `13800138000` | 白名单 | 随机6位 | 特殊测试账号 |
| `13800000000` | 未注册 | - | 触发"未注册"错误提示 |

---

## 环境变量配置

| 变量名 | 说明 | 值 |
|--------|------|-----|
| `VITE_USE_MOCK` | 是否使用 Mock API | `true` / `false` |
| `VITE_API_BASE` | Real API 基础地址 | `http://localhost:3001` |

### Server 环境变量 (server/.env)
```
PORT=3001
CODE_LENGTH=6
CODE_EXPIRE_MINUTES=5
SEND_INTERVAL_SECONDS=60
MAX_ERROR_ATTEMPTS=5
LOCK_DURATION_MINUTES=15
WHITELIST_PHONES=13800010002,13800138000
DEFAULT_USERS=13800010002
DEFAULT_CODE=123456
```
