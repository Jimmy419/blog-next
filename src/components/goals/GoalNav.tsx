import BackButton from "@/components/common/BackButton";
import Link from "next/link";

export default function GoalNav() {
  return (
    <nav aria-label="目标导航" className="flex items-center gap-3 text-sm text-slate-400">
      <BackButton label="返回" />
      <span className="h-3.5 w-px bg-white/15" />
      <Link href="/personal/goals" className="inline-flex min-h-11 items-center hover:text-mint">
        目标列表
      </Link>
    </nav>
  );
}
