"use client";

import { CircleAlert } from "lucide-react";
import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main role="alert" className="workspace flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <CircleAlert size={40} className="text-amber-300" aria-hidden />
      <h1 className="page-title">页面加载失败</h1>
      <p className="text-sm leading-6 text-slate-400">请稍后重试，或返回首页继续浏览。</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">重新加载</button>
        <Link href="/" className="btn btn-secondary">返回首页</Link>
      </div>
    </main>
  );
}
