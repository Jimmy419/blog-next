"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

export default function BackButton({
  fallbackHref = "/personal/goals",
  label = "返回上一页",
  className = "",
}: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    // 微信等内置浏览器历史栈可能不可用，兜底跳到 fallback 页面
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex min-h-11 items-center gap-2 text-sm text-slate-300 transition-colors hover:text-mint ${className}`}
    >
      <ArrowLeft size={17} aria-hidden /> {label}
    </button>
  );
}
