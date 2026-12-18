---
name: testing-and-documentation
description: 自动生成 Vitest 单元测试，并在代码变更后同步更新技术文档（README.md 及 docs/ 模块文档）。Use when the user asks to generate unit tests, add test coverage, or keep documentation synced with code changes, or mentions 单元测试、测试生成、文档同步、更新文档.
---

# Testing & Documentation

为 blog-next（Next.js 14 + TypeScript）项目自动化单元测试生成与技术文档同步。

## 核心原则

1. 测试与文档基于真实代码生成，禁止凭空编造 API、环境变量或行为
2. 生成的测试必须通过 `npx vitest run` 实际运行验证
3. 文档必须与当前代码事实一致，不确定时先读代码再写
4. 代码变更后按顺序执行：补测试 → 同步文档

## 工作流一：单元测试生成

### 步骤

1. **确定变更范围**：运行 `git status` / `git diff`，列出新增或修改的函数、组件、模块
2. **确认 Vitest 已初始化**：检查根目录是否存在 `vitest.config.ts`；不存在则按 [vitest-setup.md](vitest-setup.md) 完成初始化
3. **生成测试文件**：
   - 纯函数、lib、actions：与被测文件同目录，命名为 `<name>.test.ts`
   - React 组件：命名为 `<name>.test.tsx`，使用 @testing-library/react
4. **用例要求**：
   - 覆盖正常路径、边界条件、错误路径
   - 外部依赖（Prisma 数据库、fetch、next-auth）用 `vi.mock` 模拟
   - 每个 describe 用中文注明被测行为
5. **运行验证**：执行 `npx vitest run`，必须全部通过；失败时修复用例或被测代码，禁止删除用例回避失败

### 测试内容边界

- 测试 lib/、actions/ 及工具函数中的纯逻辑与业务校验
- 组件测试聚焦交互与渲染（输入 → 行为 → 断言）
- 不做数据库真实读写的集成测试，统一 mock

## 工作流二：技术文档同步

### 步骤

1. **确定变更范围**：`git status` / `git diff`，归纳变更涉及的功能点
2. **盘点受影响文档**（写作规范见 [docs-writing-guide.md](docs-writing-guide.md)）：
   - `README.md`：功能导航表、安装/启动步骤、环境变量、npm scripts、技术栈变更时更新
   - `docs/` 模块文档：新模块首次需要文档时创建 `docs/<module>.md`，已有模块更新对应内容
   - 根目录其他文档（如 `study.md`）：主题相关时同步
3. **更新规则**：
   - 新增功能 → 更新 README 功能列表，并创建/更新模块文档
   - 新增或变更 npm script → 同步 README 中的脚本说明
   - 新增环境变量 → 同步 README 环境变量清单（不写入真实密钥值）
   - 函数/接口签名变更 → 更新对应模块文档中的说明与示例
   - 删除功能 → 同步删除文档中相关内容
4. **验证一致性**：对照变更后的代码重读文档，确保无过时描述、无虚构内容，代码示例可直接运行

## 输出规范

- 测试与文档说明使用中文
- 文档中的代码示例必须与项目实际写法一致（TypeScript、ESM、`@/` 路径别名）
