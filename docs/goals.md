# 目标、进度与奖励

[返回项目首页](../README.md) · [账号与会话](./auth.md)

想弄清「为什么目标又变成进行中」，先看 [goal.action.ts](../src/actions/goal.action.ts) 的当前值和状态计算，再看[详情交互](../src/components/goals/GoalDetailManager.tsx)。列表使用数据库里保存的状态，不在浏览器里累加历史。

## 页面入口

| 页面 | 数据和操作 |
| --- | --- |
| [目标列表](../src/app/personal/goals/page.tsx) `/personal/goals` | `getMyGoals` 只查当前用户的目标，按创建时间倒序。`?status=ALL`、`IN_PROGRESS`、`COMPLETED` 分别对应全部、进行中、已完成。 |
| [创建目标](../src/app/personal/goals/new/page.tsx) `/personal/goals/new` | 填名称和正整数目标值，可选奖励文字（最多 200 字）和图片。新目标从 `0`、`IN_PROGRESS` 开始。 |
| [目标详情](../src/app/personal/goals/[goalId]/page.tsx) `/personal/goals/{id}` | `getMyGoalDetail` 取目标和历史。记录按 `recordDate` 倒序，同一时间按 ID 倒序。可编辑目标、预览奖励、增删改记录或删除目标。 |

目标操作从会话取得 `authorId`，不让表单指定所有者。详情 ID 无效、目标不存在或不属于当前用户时，详情页显示 404。修改或删除记录还会检查记录是否属于该目标。

## 一笔进度如何生效

```mermaid
flowchart TD
    Start["详情页提交记录操作"] --> Check["检查会话和输入参数"]
    Check --> Kind{"操作类型"}
    Kind -->|新增| Owner["核对目标归属及相关记录"]
    Kind -->|修改或删除| Password{"登录密码正确？"}
    Password -->|否| Stop["拒绝操作，不写入"]
    Password -->|是| Owner
    Owner -->|不匹配| Stop
    Owner -->|通过| Write["事务中写入、修改或删除 GoalRecord"]
    Write --> Calc["按差值计算新的 currentValue，最低为 0"]
    Calc --> Limit{"达到或超过 targetValue？"}
    Limit -->|是| Done["COMPLETED"]
    Limit -->|否| Active["IN_PROGRESS"]
    Done --> Save["同一事务更新 Goal 并提交"]
    Active --> Save
    Save --> Refresh["使列表和详情缓存失效，刷新页面"]
```

单次增量是 `-100` 到 `100` 的整数，允许负数和零。可以补录时间、添加最多 500 字的备注。设操作前进度为 `current`：

| 操作 | 新的 `currentValue` | 再次输入登录密码 |
| --- | --- | --- |
| 新增记录 `addGoalRecord` | `max(0, current + 新值)` | 否 |
| 修改记录 `updateGoalRecord` | `max(0, current - 旧值 + 新值)` | 是 |
| 删除记录 `deleteGoalRecord` | `max(0, current - 旧值)` | 是 |
| 编辑目标 `updateGoal` | 进度不变，按新目标值重判状态 | 否 |
| 删除目标 `deleteGoal` | [数据库关系](../prisma/schema.prisma)级联删除该目标的所有记录 | 是 |

**注意下限和上限的区别**：每次写入时把负进度截到 0，不按记录时间重放历史。例如从 0 先记 `-2` 再记 `+3`，结果是 `3`，不是 `1`。进度可以超过目标值，只有 [GoalProgress 组件](../src/components/goals/)显示的百分比向下取整且封顶 100%。降低进度或提高目标值都可能让已完成目标重新变为进行中。

## 奖励图片

```mermaid
sequenceDiagram
    participant F as 目标表单
    participant A as 图片接口
    participant S as 服务器磁盘
    participant G as 目标 Action
    F->>A: 选图后立即 POST /api/upload/goal-reward
    A->>S: 校验登录态、文件类型和大小后写入
    A-->>F: 返回 /api/goal-reward-file/文件名
    F->>G: 保存目标时提交 rewardImage 路径
    F->>A: 预览时 GET 图片路径
    A->>S: 检查会话和文件名后读取
    S-->>A: 图片内容
    A-->>F: 返回图片
```

- [创建和编辑表单](../src/components/goals/)使用 `FormData` 的 `file` 字段。[上传接口](../src/app/api/upload/goal-reward/route.ts)接受 JPEG、PNG、WebP，最大 2 MiB。[读取接口](../src/app/api/goal-reward-file/[fileName]/route.ts)按文件名读取，两个接口都要求登录。
- [存储目录](../src/lib/goal-reward-storage.ts)由 `GOAL_REWARD_UPLOAD_DIR` 指定，默认是项目下的 `public/uploads/goal-rewards/`。[路径转换工具](../src/lib/goal-reward-image.ts)兼容旧的 `/uploads/goal-rewards/` 路径。
- **文件和数据库分开保存**。选图后取消、替换或移除图片、删除目标都不会自动清理磁盘文件。换服务器时除了数据库，还要迁移图片目录并检查读写权限。

## 快速验证

创建「晨跑 3 次」并上传图片，依次记 `+1`、`+2`，确认目标进入「已完成」。用登录密码把第二笔改成 `+1`，应回到「进行中」，进度为 `2 / 3`。刷新详情，检查备注、记录时间和奖励大图仍能显示。
