# GoalManager · 个人目标管理

**正式站：[https://waitandsee.top/](https://waitandsee.top/)** · [本地启动](#本地启动) · [项目架构](#项目架构) · [发布版本](#发布版本)

仓库沿用 `blog-next` 这个名字，现在的主线是管理个人目标。例如，设定「晨跑 30 次」，每次跑完记下时间、增量和感受，达标时自动标记完成。还可以提前写好给自己的奖励、上传奖励图片。

## 功能导航

点击功能名查看流程图、关键规则、源码入口和验证方法。

| 功能 | 页面路径 | 能做什么 |
| --- | --- | --- |
| [账号与会话](./docs/auth.md) | `/register`、`/login`、`/forgot-password`、`/reset-password` | 用户名登录、退出、通过邮件重置密码 |
| [目标与进度](./docs/goals.md) | `/personal/goals`、`/personal/goals/new`、`/personal/goals/{id}` | 创建和编辑目标、筛选状态、补记或修改历史、查看完成率 |
| [奖励图片](./docs/goals.md#奖励图片) | 创建页和详情页 | 上传、更换、移除和预览奖励图片 |
| [翻译助手](./docs/translator.md) | `/personal/translator` | 中文输入或语音识别、译成英文、朗读和临时静音 |
| [博客](./docs/other-features.md#博客) | `/personal/me`、`/blog/{id}` | 编辑 Markdown、预览文章和目录 |
| [AI 对话](./docs/other-features.md#ai-对话) / [JTool](./docs/other-features.md#jtool) | `/robot`、`/jtool` | 连接独立问答服务、查阅和复制工具函数示例 |

`/personal` 和 `/blog` 下的页面需要登录，翻译助手也不例外。博客、AI 对话和 JTool 保留了路由，但不在当前主导航里。

## 本地启动

准备 **Node.js 22.13+（22.x）或 24.x、npm、MySQL**。只跑账号和目标管理不需要 SMTP 或百炼密钥。

### 1. 获取项目并准备开发库

```bash
git clone https://github.com/Jimmy419/blog-next.git
cd blog-next
```

在本地 MySQL 中建一个空库，确保开发账号有建表和修改表结构的权限：

```sql
CREATE DATABASE goalmanager CHARACTER SET utf8mb4;
```

### 2. 配置环境变量

在项目根目录新建或编辑 `.env`。替换数据库用户名和密码，密码中的特殊字符要做 URL 编码。用 `openssl rand -hex 32` 生成独立的 `AUTH_SECRET`，不要提交真实配置。

```dotenv
DATABASE_URL="mysql://USER:PASSWORD@127.0.0.1:3306/goalmanager"
AUTH_URL="http://localhost:3000"
AUTH_SECRET="REPLACE_WITH_RANDOM_SECRET"
```

可选：翻译需要 `BAILIAN_API_KEY`；[找回密码](./docs/auth.md#找回密码)未配 SMTP 时会在服务端输出邮件预览；[奖励图片](./docs/goals.md#奖励图片)默认写入 `public/uploads/goal-rewards/`。修改 `.env` 后重启开发服务。

### 3. 启动并验证

先确认 `DATABASE_URL` 指向**开发库**。`dbpush` 会按当前 [Prisma 模型](./prisma/schema.prisma)修改表结构并生成客户端；[历史迁移](./prisma/migrations/)尚未包含目标和进度表，不能只靠它们初始化。如果表结构已是最新、只需重新生成客户端，使用 `npm run prismag`。

```bash
npm install
npm run dbpush
npm run dev
```

打开 [本地注册页](http://localhost:3000/register)，注册后用**用户名**登录。创建目标值为 `2` 的目标，连续记录两次 `+1`，在「已完成」里应能找到它。首页的示例是静态数据，不会随记录变化。

## 项目架构

一个 Next.js 14 App Router 应用同时负责页面和服务端逻辑。界面使用 React 18、TypeScript、Tailwind CSS 和 NextUI。核心业务有两条调用路径：账号和目标表单用 Server Actions，文件与翻译走 HTTP 接口。

```mermaid
flowchart TD
    Browser["浏览器"] -->|页面请求| Guard["NextAuth 中间件"]
    Guard -->|放行| Page["App Router 服务端页面"]
    Page -->|读取目标| Actions["账号与目标 Server Actions"]
    Browser -->|提交表单| Actions
    Actions --> DB["Prisma → MySQL"]
    Actions -->|重置密码| Mail["Nodemailer → SMTP 或本地预览"]
    Browser -->|图片或翻译请求| API["Route Handlers"]
    API -->|奖励图片| Disk["服务器文件系统"]
    API -->|中文文本| AI["阿里云百炼"]
```

- **找页面**：从 [路由目录](./src/app/) 进入，再看 [交互组件](./src/components/)。[根布局](./src/app/layout.tsx)装配导航、主题和页脚，[导航链接](./src/components/navbar/links/Links.tsx)按登录状态切换。
- **查权限**：[中间件](./src/middleware.ts)决定匹配范围，[认证配置](./src/lib/auth.config.ts)决定页面跳转。`/api` 不走这层页面检查，要看[各接口](./src/app/api/)自己的处理逻辑。
- **追一笔进度**：[详情页](./src/app/personal/goals/[goalId]/page.tsx)读取目标 → [详情组件](./src/components/goals/GoalDetailManager.tsx)提交增量 → [addGoalRecord](./src/actions/goal.action.ts)通过 [Prisma](./src/db/index.ts) 写入记录并更新目标。一个 `User` 有多个 `Goal`，每个 `Goal` 有多条 `GoalRecord`。

## 发布版本

1. 在本地执行 `npm run lint`、`npm run build`，用 `npm run start` 验证生产构建。涉及表结构或图片目录时先备份。
2. 合并到或推送到 `master` 会触发 [GitHub Actions](https://github.com/Jimmy419/blog-next/actions/workflows/nextjs.yml)。服务器拉取 `master`，同步数据库、构建并通过 PM2 重启服务。
3. 核对线上提交和[正式站](https://waitandsee.top/)，验收后按需给该提交打版本标签。**单独推送 tag 不会触发这个部署流程。**

手动重发、环境变量、日志和回退步骤见[发布手册](./docs/release.md)。修改功能时，请同步更新上表对应的说明和流程图。
