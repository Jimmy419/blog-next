import ResetPasswordForm from "@/components/loginForm/ResetPasswordForm";
import Link from "next/link";

export const metadata = { title: "重置密码" };

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: { token?: string };
}) {
  const token = `${searchParams?.token || ""}`.trim();

  if (!token) {
    return (
      <div className="space-y-5">
        <h1 className="page-title">链接无效</h1>
        <p className="text-sm leading-6 text-slate-400">请重新申请密码重置链接后再试。</p>
        <Link href="/forgot-password" className="btn btn-primary w-full">
          重新申请重置链接
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}
