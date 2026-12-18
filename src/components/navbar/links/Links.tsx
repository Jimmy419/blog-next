"use client";

import { handleLogout } from "@/actions/auth.action";
import Dialog from "@/components/common/Dialog";
import {
  ChevronRight, CirclePlus, Compass, Home, Languages, LogOut, Menu, Sparkles, Target,
} from "lucide-react";
import type { Session } from "next-auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const translator = { title: "翻译助手", path: "/personal/translator", icon: Languages };
const publicLinks = [
  { title: "首页", path: "/#top", icon: Home },
  { title: "功能介绍", path: "/#features", icon: Sparkles },
  { title: "使用指南", path: "/#example", icon: Compass },
  translator,
];
const goalLinks = [
  { title: "目标列表", path: "/personal/goals", icon: Target },
  { title: "创建目标", path: "/personal/goals/new", icon: CirclePlus },
  translator,
];

export default function Links({ session }: { session: Session | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [homeSection, setHomeSection] = useState("/#top");
  const user = session?.user;
  const displayName = user?.name || user?.email || `用户#${user?.id || ""}`;
  const links = user ? goalLinks : publicLinks;
  const isLogin = pathname === "/login";
  const activePath = pathname === "/" ? homeSection : pathname;

  useEffect(() => {
    setOpen(false);
    if (user || pathname !== "/") return;

    const syncSection = () => {
      const path = `/${window.location.hash}`;
      setHomeSection(publicLinks.some((item) => item.path === path) ? path : "/#top");
    };
    syncSection();
    window.addEventListener("hashchange", syncSection);
    return () => window.removeEventListener("hashchange", syncSection);
  }, [pathname, user]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  function navigation(mobile: boolean) {
    return (
      <nav
        aria-label="主导航"
        className={mobile ? "grid gap-1" : "hidden h-full items-center gap-5 md:flex lg:gap-9"}
      >
        {links.map(({ title, path, icon: Icon }) => {
          const Item = path.startsWith("/#") ? "a" : Link;
          const active = activePath === path ||
            (path === "/personal/goals" && /^\/personal\/goals\/\d+$/.test(pathname));
          return (
            <Item
              href={path}
              key={path}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-mint ${
                mobile
                  ? "min-h-12 rounded-xl px-3 aria-[current=page]:bg-mint/10"
                  : "nav-link relative h-full"
              } ${active ? "text-mint" : "text-slate-300"}`}
            >
              {mobile || path === translator.path ? <Icon size={18} aria-hidden /> : null}
              {title}
              {mobile && <ChevronRight size={16} className="ml-auto" aria-hidden />}
            </Item>
          );
        })}
      </nav>
    );
  }

  const account = user ? (
    <>
      <span className="flex min-w-0 items-center gap-2 text-sm text-slate-200" title={displayName}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint/10 font-semibold uppercase text-mint">
          {Array.from(displayName)[0]}
        </span>
        <span className="truncate md:hidden lg:block lg:max-w-32">{displayName}</span>
      </span>
      <form action={handleLogout}>
        <button
          type="submit"
          className="flex min-h-11 items-center gap-1.5 whitespace-nowrap px-2 text-sm text-slate-400 hover:text-rose-300"
          aria-label="退出登录"
          title="退出登录"
        >
          <LogOut size={17} aria-hidden />
          <span className="md:hidden xl:inline">退出</span>
        </button>
      </form>
    </>
  ) : (
    <>
      {!isLogin && (
        <Link href="/login" prefetch={false} onClick={() => setOpen(false)} className="btn btn-ghost">
          登录
        </Link>
      )}
      {pathname !== "/register" && (
        <Link href="/register" prefetch={false} onClick={() => setOpen(false)} className="btn btn-primary">
          注册账号
        </Link>
      )}
    </>
  );

  return (
    <>
      {navigation(false)}
      <div className="hidden items-center justify-self-end gap-2 md:flex">{account}</div>
      <div className="-mr-2 flex items-center gap-1 md:hidden">
        {!user && (
          <Link
            href={isLogin ? "/register" : "/login"}
            prefetch={false}
            className="inline-flex min-h-11 items-center whitespace-nowrap px-2 text-sm font-semibold text-mint sm:px-3"
          >
            {isLogin ? "注册" : "登录"}
          </Link>
        )}
        <button
          type="button"
          className="icon-button"
          onClick={() => setOpen(true)}
          aria-label="打开菜单"
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          <Menu size={23} aria-hidden />
        </button>
      </div>
      {open && (
        <Dialog title="导航" onClose={() => setOpen(false)} className="mobile-menu max-w-md">
          {navigation(true)}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
            {account}
          </div>
        </Dialog>
      )}
    </>
  );
}
