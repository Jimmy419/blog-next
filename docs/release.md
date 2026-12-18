# 发布与回退

[返回项目首页](../README.md) · [正式站](https://waitandsee.top/) · [部署记录](https://github.com/Jimmy419/blog-next/actions/workflows/nextjs.yml) · [工作流源码](../.github/workflows/nextjs.yml)

**上线看 `master`，标记版本看 Git tag。** 当前工作流在目标服务器上构建，用 PM2 运行 Next.js，不走仓库里的 Dockerfile。它没有按 tag 部署或自动创建 GitHub Release 的步骤。

## 发布前

1. 确认待发布提交和数据库变更。生产会执行 `prisma db push`，不是逐个执行迁移文件。涉及表结构时，先用开发库验证并备份生产库；迁移服务器或更换存储目录时另备份奖励图片。
2. 配好[本地环境](../README.md#本地启动)，执行 `npm run lint` 和 `npm run build`。构建成功后用 `npm run start` 在本地验证登录、记录进度及本次改动。开发服务和生产预览默认都用 3000 端口，不要同时占用。
3. [脚本清单](../package.json)中 `npm test` 启动的是 PM2，不是单元测试。Vitest 入口为 `npm run test:unit`，匹配 `src/**/*.test.{ts,tsx}`。部署工作流不自动执行单元测试。

## 触发部署

- **正常上线**：将已检查的代码合并或推送到 `master`。只改文档也会触发部署。
- **手动重发**：打开 [Actions → Deploy Blog-next site to server](https://github.com/Jimmy419/blog-next/actions/workflows/nextjs.yml)，点击 **Run workflow**，选择 `master`。远端脚本固定执行 `git pull --ff-only origin master`，重跑旧任务不等于部署旧提交。部署串行执行，避免同时修改服务器工作区。

```mermaid
flowchart TD
    Push["push 到 master"] --> Runner["GitHub Actions"]
    Manual["手动 Run workflow"] --> Runner
    Runner --> SSH["SSH 登录目标服务器"]
    SSH --> Pull["首次克隆仓库，拉取 master"]
    Pull --> Install["切换 Node.js，执行 npm ci"]
    Install --> Config["从 Secrets 重写根目录 .env"]
    Config --> Sync["npx prisma db push"]
    Sync --> Build["npm run build"]
    Build --> Exists{"PM2 进程存在？"}
    Exists -->|是| Restart["pm2 restart pm2.json"]
    Exists -->|否| Start["pm2 start pm2.json"]
    Restart -->|成功| Verify["核对线上提交、进程和页面"]
    Start --> Verify
```

## 首次部署或变更配置

服务器要能通过 SSH 拉取仓库、连接 MySQL，并安装好 Git、nvm、Node.js 和 PM2。工作流使用 `/root/projects/blog-next`，指定 `nvm use v24.14.0`。`npm ci` 根据 npm 锁文件安装；它可能按服务器平台改写 `yarn.lock`，工作流会先确认该文件没有本地修改，再恢复安装过程中产生的改动。

在仓库 **Settings → Secrets and variables → Actions** 管理以下 Secrets。工作流每次都会重写服务器项目的 `.env`，不要只手改服务器上的文件。

| 用途 | 名称 | 要点 |
| --- | --- | --- |
| 部署连接 | `SSH_HOST`、`SSH_USER`、`SSH_PASSWORD` | 仅供 Actions 连接目标服务器，不是应用配置 |
| 数据库和认证 | `DATABASE_URL`、`AUTH_SECRET`、`AUTH_URL` | 确认是生产库，保持会话密钥稳定；`AUTH_URL` 应为正式站根地址 `https://waitandsee.top` |
| [找回密码](./auth.md#找回密码) | `SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASS`、`SMTP_SECURE`、`MAIL_FROM_NAME`、`MAIL_FROM_ADDRESS`、`PASSWORD_RESET_TOKEN_TTL_MIN` | 验证实际收件和链接域名，未配置 SMTP 时只输出邮件预览 |
| [奖励图片](./goals.md#奖励图片) | `GOAL_REWARD_UPLOAD_DIR` | 使用持久、可读写的目录，确保所有 PM2 实例能访问相同的文件 |
| [翻译](./translator.md)和[百炼应用](./other-features.md#ai-对话) | `BAILIAN_API_KEY`、`BAILIAN_APP_ID` | 翻译只需要前者，后者供 `/api/ai` 使用 |

代码还读取 `BAILIAN_TRANSLATION_MODEL` 和 `NEXT_PUBLIC_API_BASE_URL`，但当前工作流没有把它们写入 `.env`。需要自定义时必须同步调整部署配置；`NEXT_PUBLIC_` 变量会在构建时进入浏览器代码，不能放密钥。

## 验收与版本标记

1. 在 Actions 的 **Deploy to Remote Server** 步骤里确认拉取到的提交、数据库同步、构建、重启和本地 HTTP 检查结果。远端步骤遇错即停；服务器工作区有冲突或无法快进时需先处理，不能强制覆盖未提交的修改。
2. 在服务器项目目录执行 `git rev-parse HEAD`，对照待发布提交。用 `pm2 status blog-next` 和 `pm2 logs blog-next --lines 50 --nostream` 检查进程与日志。[pm2.json](../pm2.json)配置为集群模式，应用端口 `3000`，日志在 `logs/` 下。
3. 打开[正式站](https://waitandsee.top/)和[登录页](https://waitandsee.top/login)，用测试账号确认目标列表、详情和已有奖励图片正常。本次涉及邮件或翻译时，再验证对应服务。
4. 如需标记版本，沿用已有的 `1.0.0`、`1.0.1`、`1.1.0` 格式，不加 `v`。例如下一个版本若为 `1.2.0`，在本地仓库执行以下命令，**先替换已验收的提交 SHA 和发布说明**：

```bash
git fetch origin --tags
git tag -a 1.2.0 COMMIT_SHA -m "本次发布说明"
git push origin tag 1.2.0
```

[页脚](../src/components/footer/Footer.tsx)显示的版本与 [package.json](../package.json) 的 `version` 分别维护，打标签不会自动更新它们。定位线上代码以实际部署的提交 SHA 为准。

## 发布失败或需要回退

- **部署中断**：先检查失败步骤、当前提交和 PM2 日志。确认数据库与当前代码兼容，修复原因后再手动重发 `master`。
- **代码回退**：在分支上用 `git revert` 撤销有问题的改动，检查回退后的模型与线上数据是否兼容，验证后合并到 `master`，重新走部署与验收流程。
- **数据回退**：代码回退不会还原 MySQL 数据或磁盘图片。若涉及删列、数据变换或目录迁移，先确认备份及恢复方案，再决定是否重新同步模型。
