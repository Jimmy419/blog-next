import { GoalStatusFilter, getMyGoals } from "@/actions/goal.action";
import { GoalProgress, GoalStatus } from "@/components/goals/GoalProgress";
import { ArrowRight, Flag, Gift, Plus } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "目标列表" };

const statusOptions: { label: string; value: GoalStatusFilter }[] = [
  { label: "全部目标", value: "ALL" },
  { label: "进行中", value: "IN_PROGRESS" },
  { label: "已完成", value: "COMPLETED" },
];
type GoalItem = Awaited<ReturnType<typeof getMyGoals>>[number];

export default async function GoalsPage({
  searchParams,
}: {
  searchParams?: { status?: string };
}) {
  const status = statusOptions.find((item) => item.value === searchParams?.status)?.value ?? "ALL";
  const goals = await getMyGoals(status);

  return (
    <main className="workspace space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">目标列表</h1>
          <p className="mt-2 text-sm text-slate-400">
            {status !== "ALL" && "当前筛选下"}共 {goals.length} 个目标
          </p>
        </div>
        <Link href="/personal/goals/new" className="btn btn-primary">
          <Plus size={18} aria-hidden /> 创建目标
        </Link>
      </div>

      <nav aria-label="按目标状态筛选" className="grid grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-panel p-1 sm:w-fit">
        {statusOptions.map(({ label, value }) => (
          <Link
            key={value}
            href={`/personal/goals?status=${value}`}
            aria-current={status === value ? "page" : undefined}
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-2 text-sm font-medium text-slate-400 transition-colors hover:text-white aria-[current=page]:bg-mint/10 aria-[current=page]:text-mint sm:px-6"
          >
            {label}
          </Link>
        ))}
      </nav>

      {goals.length === 0 ? (
        <section className="panel flex flex-col items-center bg-gradient-to-b from-mint/5 to-transparent py-12 text-center sm:py-20">
          <span className="grid size-14 place-items-center rounded-2xl bg-mint/10 text-mint">
            <Flag size={26} aria-hidden />
          </span>
          <h2 className="mt-5 text-lg font-semibold">
            {status === "ALL" ? "还没有目标" : "当前筛选下暂无目标"}
          </h2>
          {status === "ALL" && (
            <p className="mt-2 text-sm leading-6 text-slate-400">从一件想坚持的小事开始，比如晨跑 30 次。</p>
          )}
          <Link href={status === "ALL" ? "/personal/goals/new" : "/personal/goals"} className="text-link mt-4 inline-flex min-h-11 items-center gap-2 text-sm">
            {status === "ALL" ? "创建第一个目标" : "查看全部目标"} <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal: GoalItem) => (
            <Link
              key={goal.id}
              href={`/personal/goals/${goal.id}`}
              className="panel group flex flex-col gap-5 transition-colors hover:border-mint/40 hover:bg-[#132335]"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-lg font-semibold text-white [overflow-wrap:anywhere]">
                  {goal.title}
                </h2>
                <GoalStatus completed={goal.status === "COMPLETED"} />
              </div>
              <GoalProgress currentValue={goal.currentValue} targetValue={goal.targetValue} />
              {(goal.rewardText || goal.rewardImage) && (
                <p className="flex gap-2 text-sm leading-6 text-slate-300">
                  <Gift size={17} className="mt-0.5 shrink-0 text-amber-300" aria-hidden />
                  <span className="line-clamp-2 [overflow-wrap:anywhere]">{goal.rewardText || "奖励图片"}</span>
                </p>
              )}
              <span className="mt-auto flex items-center justify-between border-t border-white/10 pt-4 text-sm font-medium text-mint">
                详情与记录
                <ArrowRight size={18} className="transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
