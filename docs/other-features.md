# 主导航之外的功能

[返回项目首页](../README.md)

这些路由仍在项目里，但不是运行目标管理所需的依赖。`/about`、`/contact`、`/admin` 和 `/blog` 根页目前是占位内容，不能当作完整的介绍页、管理后台或文章列表。

## 博客

登录后直接打开[个人页](../src/app/personal/me/page.tsx) `/personal/me`。这里是自己的文章列表，也保留了[主题选择器](../src/components/themeChanger/ThemeChanger.tsx)。点击标题进入编辑页，**不是**详情预览。

```mermaid
flowchart TD
    List["我的文章"] -->|Add New Blog| New["编辑页：ID 为 0"]
    List -->|点击标题| Edit["编辑页：按数字 ID 加载文章"]
    New --> Form["填写标题、标签和 Markdown 正文"]
    Edit --> Form
    Form --> API["POST /api/blog"]
    API -->|无 ID| Create["新建 Blog"]
    API -->|已有 ID| Update["更新 Blog"]
    Create --> View["手动进入 /blog/文章ID 查看"]
    Update --> View
```

- [查询函数](../src/actions/blog.action.ts)按当前用户 ID 查询 `Blog.author`。这是整数字段，不是 [Prisma 模型](../prisma/schema.prisma)里的 `User` 外键关系。
- [编辑页](../src/app/personal/me/myBlogEdit/[blogId]/page.tsx)路径为 `/personal/me/myBlogEdit/{blogId}`。`0` 是新建入口，不是数据库 ID。[编辑器](../src/components/blogEditForm/BlogEditForm.tsx)提交给[博客接口](../src/app/api/blog/route.ts)，标题、标签和正文都不能为空。
- [文章详情](../src/app/blog/[slug]/page.tsx)将 `slug` 转成数字 ID，[预览组件](../src/components/blogShow/BlogShow.tsx)显示目录和正文。验证时，提交后重新打开个人页确认标题，再用对应 ID 访问 `/blog/{id}`；编辑器不会自动跳到详情。

## AI 对话

[机器人页](../src/app/robot/page.tsx) `/robot` 使用的是 [ChatWindowTwo](../src/components/aiChat/ChatWindowTwo.tsx)。浏览器通过 LangChain `RemoteRunnable` 连接独立问答服务，发送问题、历史记录和模型选项，处理流式结果和来源。该服务不随 `npm run dev` 启动。

```mermaid
flowchart TD
    Robot["/robot 页面"] -->|浏览器直连| Remote["NEXT_PUBLIC_API_BASE_URL 下的 /chat"]
    Remote -->|回答和来源| Robot
    Proxy["独立接口 POST /api/chat"] --> Local["服务端访问 localhost:8080/chat"]
    Widget["独立聊天组件 Ai"] --> App["POST /api/ai"]
    App --> Bailian["百炼应用接口"]
```

| 入口 | 排查时看哪里 |
| --- | --- |
| `/robot` | `NEXT_PUBLIC_API_BASE_URL` 是浏览器可见的地址，默认 `https://waitandsee.top:8080`。这不是网站首页。调试时先指向自己的兼容服务，检查浏览器网络面板中的请求目标和响应。 |
| [POST /api/chat](../src/app/api/chat/route.ts) | 独立的流式代理，目标写在接口内。调整它不会改变 `/robot` 的直连地址。 |
| [Ai 组件](../src/components/ai/Ai.tsx) 和 [POST /api/ai](../src/app/api/ai/route.ts) | 使用 `BAILIAN_APP_ID` 和 `BAILIAN_API_KEY` 调用百炼应用，不是[翻译助手](./translator.md)的接口。 |

## JTool

访问 [/jtool 对应页面](../src/app/jtool/page.tsx)会跳转到 `/jtool/calculator`。[侧栏](../src/app/jtool/layout.tsx)连接三组静态说明，页面提供参数、返回值和代码示例，不是在线计算或校验服务。

| 路由 | 内容 |
| --- | --- |
| [/jtool/calculator](../src/app/jtool/calculator/page.tsx) | 处理浮点数精度的加、减、乘、除示例 |
| [/jtool/formatter](../src/app/jtool/formatter/page.tsx) | 金额、日期格式化，手机号和姓名脱敏 |
| [/jtool/validator](../src/app/jtool/validator/page.tsx) | 手机号、邮箱和身份证号校验示例 |

验证时切换侧栏，点击示例右上角的「复制」并粘贴检查。[复制按钮](../src/components/copyCode/CopyCode.tsx)使用浏览器剪贴板 API，成功后短暂显示「已复制」。
