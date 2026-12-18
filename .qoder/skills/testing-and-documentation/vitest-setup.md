# Vitest 初始化步骤（blog-next 专用）

当根目录不存在 `vitest.config.ts` 时，按以下步骤完成初始化。

## 1. 安装依赖

注意：必须使用以下版本约束。vitest@5 / @testing-library/jest-dom@8 要求 `@types/node@^22`，与本项目（Next.js 14 + `@types/node@20`）冲突。

```bash
npm install -D vitest@^3 @vitejs/plugin-react@^4 jsdom @testing-library/react @testing-library/jest-dom@^6 @testing-library/user-event
```

## 2. 创建 vitest.config.ts（根目录）

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

## 3. 创建 vitest.setup.ts（根目录）

```ts
import "@testing-library/jest-dom";
```

## 4. package.json 新增脚本

注意：现有 `test` 脚本被 pm2 占用，不要覆盖，新增以下两个：

```json
"test:unit": "vitest run",
"test:watch": "vitest"
```

## 5. 验证

```bash
npx vitest run
```

应正常启动（无测试文件时报告 "No test files found"）。

## 常用 mock 模式

```ts
// mock 数据库（src/db/index.ts 默认导出 prisma）
vi.mock("@/db", () => ({
  default: { user: { findUnique: vi.fn() }, blog: { findMany: vi.fn() } },
}));

// mock next-auth 会话
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
}));

// mock 全局 fetch
global.fetch = vi.fn().mockResolvedValue({ json: () => ({}) });
```

## 说明

- 默认 jsdom 环境用于组件测试；纯 Node 逻辑（如 lib）的测试文件首行加 `// @vitest-environment node`
- `@/` 别名已在配置中映射到 `src/`，测试中可直接使用
- Server actions 作为普通异步函数导入测试即可
