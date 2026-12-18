"use client";

import { login } from "@/actions/auth.action";
import Link from "next/link";
import { useFormState } from "react-dom";
import { AuthField, AuthSubmit } from "./AuthControls";

export default function LoginForm() {
  const [state, formAction] = useFormState(login, undefined);
  const errorText = state && state !== "User Signed In!" ? state : "";

  return (
    <form className="space-y-5" action={formAction}>
      <div className="pb-1">
        <h1 className="page-title">欢迎回来</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">登录 GoalManager，继续记录你的进度。</p>
      </div>
      <AuthField name="username" label="用户名" placeholder="请输入用户名" autoComplete="username" />
      <AuthField
        name="password"
        type="password"
        label="密码"
        placeholder="请输入密码"
        autoComplete="current-password"
        action={<Link href="/forgot-password" className="text-link -my-2 py-2">忘记密码？</Link>}
      />
      {errorText && <p role="alert" className="notice-error">{errorText}</p>}
      <AuthSubmit label="登录" pendingLabel="登录中…" />
      <p className="text-center text-sm text-slate-400">
        还没有账号？<Link href="/register" className="text-link ml-1 py-2">去注册</Link>
      </p>
    </form>
  );
}
