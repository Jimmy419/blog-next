import { Compass } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "页面不存在" };

export default function NotFound() {
  return (
    <main className="workspace flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <Compass size={40} className="text-mint" aria-hidden />
      <h1 className="page-title">404 · 找不到页面</h1>
      <p className="text-sm leading-6 text-slate-400">页面不存在，或你暂时无法访问。</p>
      <Link href="/" className="btn btn-primary mt-2">返回首页</Link>
    </main>
  );
}
