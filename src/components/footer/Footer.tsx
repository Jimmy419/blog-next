import { ArrowUp } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer border-t border-white/[0.07]">
      <div className="site-width flex min-h-16 items-center justify-between gap-3 text-xs text-slate-400">
        <span>
          <span className="mr-3 text-sm font-semibold tracking-tight text-slate-300">GoalManager</span>
          v1.0.0
        </span>
        <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 hover:text-mint">
          返回顶部 <ArrowUp size={15} aria-hidden />
        </a>
      </div>
    </footer>
  );
}
