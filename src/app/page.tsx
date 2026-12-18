import { GoalProgress, GoalStatus } from "@/components/goals/GoalProgress";
import { ArrowRight, ChartSpline, Eye, Footprints, Gift, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import styles from "./page.module.css";

const features = [
  {
    icon: Target,
    color: "bg-mint/10 text-mint",
    title: "设定目标",
    description: "目标数量不限，自由设置每个目标的达成值。",
  },
  {
    icon: ChartSpline,
    color: "bg-sky-400/10 text-sky-300",
    title: "追踪进度",
    description: "自动计算完成率，随时回顾每次记录的时间和备注。",
  },
  {
    icon: Gift,
    color: "bg-amber-400/10 text-amber-300",
    title: "专属奖励",
    description: "用文字和图片记录心愿，给坚持多一份期待。",
  },
  {
    icon: ShieldCheck,
    color: "bg-violet-400/10 text-violet-300",
    title: "安全保护",
    description: "删除目标或历史记录前，需要输入密码确认。",
  },
];

const steps = [
  ["定下目标", "比如晨跑 30 次，完成后去露营。"],
  ["随手记录", "每跑一次记下时间、次数和当天的感受。"],
  ["回顾与奖励", "进度满 100% 时，目标自动标记为已完成。"],
];

export default function Home() {
  return (
    <main>
      <section className={styles.hero}>
        <div className="site-width md:py-14">
          <p className="flex items-center justify-center gap-3 text-sm font-medium tracking-[0.2em] text-mint md:justify-start">
            <span className="h-px w-8 bg-mint/70" />
            个人目标管理
            <span className="h-px w-8 bg-mint/70 md:hidden" />
          </p>
          <h1 className={`${styles.headline} mt-5 font-bold text-white lg:mt-6`}>
            记录每一步，<br />
            看见<span className="bg-gradient-to-r from-teal-200 to-mint bg-clip-text text-transparent">每一次成长。</span>
          </h1>
          <p className="mt-5 text-sm leading-7 text-slate-300 sm:text-base sm:leading-8 lg:mt-6 lg:text-lg lg:leading-8">
            设定目标，追踪进度，给坚持一份奖励。<br />
            让每一个日常的小行动，都有迹可循。
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start lg:mt-9 lg:gap-4">
            <Link href="/login" prefetch={false} className="btn btn-primary min-h-12 gap-3 min-[360px]:px-5 sm:px-7 sm:text-base lg:min-h-[3.25rem]">
              开始记录 <ArrowRight size={19} aria-hidden />
            </Link>
            <a href="#example" className="btn btn-secondary min-h-12 min-[360px]:px-5 sm:px-6 sm:text-base">
              <Eye size={18} aria-hidden /> 查看示例
            </a>
          </div>
        </div>
      </section>

      <section
        id="features"
        aria-label="功能介绍"
        className="site-width relative grid grid-cols-2 gap-3 sm:gap-5 lg:-mt-3 lg:grid-cols-4"
      >
        {features.map(({ icon: Icon, color, title, description }) => (
          <article key={title} className="rounded-2xl border border-white/10 bg-gradient-to-br from-panel to-panel/50 p-4 sm:p-6">
            <span className={`grid size-10 place-items-center rounded-xl sm:size-12 sm:rounded-2xl ${color}`}>
              <Icon className="size-[22px] sm:size-[26px]" strokeWidth={1.8} aria-hidden />
            </span>
            <h2 className="mt-4 font-semibold text-white sm:mt-5 sm:text-lg">{title}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400 sm:text-sm sm:leading-6">
              {description}
            </p>
          </article>
        ))}
      </section>

      <section id="example" className="site-width grid items-center gap-8 py-16 md:grid-cols-2 md:gap-12 lg:gap-20 lg:py-28">
        <div className="lg:pl-8">
          <p className="text-sm font-medium tracking-[0.2em] text-mint">使用指南</p>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">从第一步，到达成目标</h2>
          <ol className="my-8 space-y-5">
            {steps.map(([title, description], index) => (
              <li key={title} className="flex gap-4">
                <span className="pt-0.5 text-sm font-semibold tabular-nums text-mint">0{index + 1}</span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/login" prefetch={false} className="text-link inline-flex min-h-11 items-center gap-2">
            开始我的目标 <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <article className="panel space-y-6 bg-gradient-to-br from-teal-400/[0.06] to-transparent lg:p-9" aria-label="目标示例">
          <div className="flex items-center gap-3">
            <span className="hidden size-11 place-items-center rounded-xl bg-mint/10 text-mint min-[340px]:grid">
              <Footprints size={22} aria-hidden />
            </span>
            <h3 className="flex-1 text-lg font-semibold">晨跑 30 次</h3>
            <GoalStatus completed={false} />
          </div>
          <GoalProgress currentValue={12} targetValue={30} />
          <p className="flex items-center gap-2 text-sm text-slate-300">
            <Gift size={17} className="text-amber-300" aria-hidden /> 奖励 · 周末去露营
          </p>
          <div className="border-t border-white/10 pt-5">
            <h4 className="text-sm font-medium">最近记录</h4>
            {[
              { note: "沿河慢跑 3 公里", time: "05/10 07:20" },
              { note: "清晨公园跑步", time: "05/09 07:32" },
            ].map(({ note, time }) => (
              <p key={note} className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                <span className="font-medium text-mint">+1</span>
                {note}
                <span className="ml-auto text-xs tabular-nums text-slate-400">{time}</span>
              </p>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
