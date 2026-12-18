"use client";

import { register } from "@/actions/auth.action";
import { AuthField, AuthSubmit } from "@/components/loginForm/AuthControls";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFormState } from "react-dom";

export default function RegisterForm() {
  const [state, formAction] = useFormState(register, undefined);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) router.push("/login");
  }, [state?.success, router]);

  return (
    <form className="space-y-5" action={formAction}>
      <div>
        <h1 className="page-title">创建账号</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">注册 GoalManager，开始你的第一个目标。</p>
      </div>
      <div className="space-y-4">
        <AuthField name="username" label="用户名" autoComplete="username" minLength={2} placeholder="至少 2 个字符" />
        <AuthField name="email" type="email" label="邮箱" autoComplete="email" placeholder="用于找回密码" />
        <AuthField name="password" type="password" label="密码" autoComplete="new-password" minLength={6} placeholder="至少 6 位" />
        <AuthField name="passwordRepeat" type="password" label="确认密码" autoComplete="new-password" minLength={6} placeholder="再次输入密码" />
      </div>
      {state?.error && <p role="alert" className="notice-error">{state.error}</p>}
      <AuthSubmit label="创建账号" pendingLabel="注册中…" />
      <p className="text-center text-sm text-slate-400">
        已有账号？<Link href="/login" className="text-link ml-1 py-2">去登录</Link>
      </p>
    </form>
  );
}
