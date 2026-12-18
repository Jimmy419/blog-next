"use client";

import { resetPassword } from "@/actions/auth.action";
import Link from "next/link";
import { useFormState } from "react-dom";
import { AuthField, AuthSubmit } from "./AuthControls";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useFormState(resetPassword, undefined);

  return (
    <form className="space-y-5" action={formAction}>
      <div className="pb-1">
        <h1 className="page-title">重置密码</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">建议使用 8 位以上的密码。重置成功后，旧密码将失效。</p>
      </div>
      <input type="hidden" name="token" value={token} />
      <AuthField name="password" label="新密码" type="password" autoComplete="new-password" minLength={6} placeholder="至少 6 位" />
      <AuthField name="passwordRepeat" label="确认新密码" type="password" autoComplete="new-password" minLength={6} placeholder="再次输入新密码" />
      {state?.error && <p role="alert" className="notice-error">{state.error}</p>}
      {state?.message && <p role="status" className="notice">{state.message}</p>}
      <AuthSubmit label="确认重置密码" pendingLabel="重置中…" />
      <p className="text-center text-sm">
        <Link href="/login" className="text-link py-2">返回登录</Link>
      </p>
    </form>
  );
}
