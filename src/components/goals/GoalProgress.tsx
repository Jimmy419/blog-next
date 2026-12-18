import { CircleCheck } from "lucide-react";

export function GoalStatus({ completed }: { completed: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        completed ? "bg-mint/10 text-mint" : "bg-sky-400/10 text-sky-300"
      }`}
    >
      {completed ? (
        <CircleCheck size={14} aria-hidden />
      ) : (
        <span className="size-1.5 rounded-full bg-current" />
      )}
      {completed ? "已完成" : "进行中"}
    </span>
  );
}

export function GoalProgress({ currentValue, targetValue }: { currentValue: number; targetValue: number }) {
  const percent = Math.min(100, Math.floor((currentValue / targetValue) * 100));

  return (
    <div className="space-y-2.5 tabular-nums">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm text-slate-400">
        <span>
          <strong className="mr-1 text-xl font-semibold text-white">{currentValue}</strong> / {targetValue}
        </span>
        <span className="font-semibold text-mint">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="目标进度"
        aria-valuenow={percent}
        className="h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-500 to-mint transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
