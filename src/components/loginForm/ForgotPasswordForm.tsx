"use client";

import { requestPasswordReset } from "@/actions/auth.action";
import Link from "next/link";
import { useFormState } from "react-dom";
import { AuthField, AuthSubmit } from "./AuthControls";

export default function ForgotPasswordForm() {
  const [state, formAction] = useFormState(requestPasswordReset, undefined);

  return (
    <form className="space-y-5" action={formAction}>
      <div className="pb-1">
        <h1 className="page-title">忘记密码</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          我们会向你的注册邮箱发送重置链接。链接默认 15 分钟内有效，仅可使用一次。
        </p>
      </div>
      <AuthField name="email" label="注册邮箱" type="email" autoComplete="email" placeholder="请输入注册邮箱" />
      {state?.error && <p role="alert" className="notice-error">{state.error}</p>}
      {state?.message && <p role="status" className="notice">{state.message}</p>}
      <AuthSubmit label="发送重置邮件" pendingLabel="发送中…" />
      <p className="text-center text-sm text-slate-400">
        想起密码了？<Link href="/login" className="text-link ml-1 py-2">返回登录</Link>
      </p>
    </form>
  );
}
