# 账号与会话

[返回项目首页](../README.md) · [目标与进度](./goals.md)

**登录用用户名，找回密码用邮箱。** 表单在[认证路由组](../src/app/(auth)/)，`(auth)` 不出现在 URL 中。注册、登录、退出和找回密码都从 [auth.action.ts](../src/actions/auth.action.ts) 开始。

## 注册与登录

```mermaid
flowchart TD
    Register["注册：用户名、邮箱、两次密码"] -->|校验通过并保存密码哈希| Login["登录页"]
    Visit["访问个人页或博客页"] --> Session{"已有会话？"}
    Session -->|是| Page["进入请求的页面"]
    Session -->|否| Login
    Login --> Check{"用户名存在且密码匹配？"}
    Check -->|否| Retry["显示错误，留在登录页"]
    Check -->|是| JWT["NextAuth 建立 JWT 会话"]
    JWT --> Goals["进入 /personal/goals"]
```

- **注册**：用户名至少 2 个字符，密码至少 6 位且两次一致。用户名和邮箱分别唯一；密码经 bcrypt 哈希后存入 `User`。成功后[注册表单](../src/components/registerForm/registerForm.tsx)跳到 `/login`，不自动登录。
- **登录**：[Credentials Provider](../src/lib/auth.ts) 按用户名查库并用 bcrypt 比对密码。[JWT 和 session 回调](../src/lib/auth.config.ts)把用户 ID、角色传给会话；目标操作会把字符串 `session.user.id` 转成数字 ID。
- **跳转**：登录成功固定进入目标列表，即便之前点的是翻译助手。已登录时访问 `/login` 也会跳到目标列表。导航里的退出操作调用 `signOut`，返回 `/login`。
- **检查范围**：[中间件](../src/middleware.ts)对 `/personal`、`/blog` 前缀执行页面访问规则。它不匹配 `/api`；[NextAuth 接口](../src/app/api/auth/[...nextauth]/route.ts)处理会话请求，业务接口和 Server Actions 各自决定如何检查身份。

## 找回密码

```mermaid
sequenceDiagram
    participant U as 用户
    participant A as 认证 Action
    participant D as User 表
    participant M as 邮件服务
    U->>A: 在 /forgot-password 提交格式正确的邮箱
    A->>D: 按邮箱查找账号
    opt 账号存在
        A->>D: 保存新令牌的 SHA-256 哈希和过期时间
        A->>M: 发送带原始令牌的重置链接
    end
    A-->>U: 统一提示，如已注册请查收
    U->>A: 打开链接并提交令牌和两次新密码
    A->>D: 按令牌哈希匹配未过期的用户
    alt 匹配成功且新密码有效
        A->>D: 写入新密码哈希，清空令牌和过期时间
        A-->>U: 使用新密码登录
    else 令牌无效或过期
        A-->>U: 重新申请链接
    end
```

[令牌工具](../src/lib/password-reset.ts)用 `AUTH_URL` 拼出 `/reset-password?token=…`。`PASSWORD_RESET_TOKEN_TTL_MIN` 默认 15 分钟。再次申请会覆盖前一次令牌，重置成功后同一链接不能再次使用。

| [邮件配置](../src/lib/mailer.ts) | 行为 |
| --- | --- |
| `SMTP_HOST`、`SMTP_USER`、`SMTP_PASS` | 任一缺失时不实际发信，而是在服务端日志输出 `Mail preview`。其中含有效链接，不要公开日志。 |
| `SMTP_PORT`、`SMTP_SECURE` | 默认端口 `587`；`SMTP_SECURE=true` 表示连接时即启用 TLS，按邮件服务商要求设置。 |
| `MAIL_FROM_NAME`、`MAIL_FROM_ADDRESS` | 发件人名称和地址；正式环境使用邮件服务商许可的地址。 |

**本地验证**：使用已注册邮箱申请重置，未配 SMTP 时从开发终端打开预览中的链接。重置后确认旧链接不能复用、新密码能登录。页面提示不代表邮件已送达；若未收到邮件，查服务端的 `requestPasswordReset error`、SMTP 配置和链接域名。
