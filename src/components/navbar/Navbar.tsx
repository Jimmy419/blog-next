import { auth } from "@/lib/auth";
import Image from "next/image";
import Links from "./links/Links";

const Navbar = async () => {
  const session = await auth();

  return (
    <header className="site-navbar sticky top-0 z-30 border-b border-white/[0.07] bg-ink/90 backdrop-blur-xl">
      <div className="site-width flex h-16 items-center justify-between gap-3 md:grid md:h-[4.5rem] md:grid-cols-[1fr_auto_1fr]">
        <a
          href="/#top"
          className="flex h-11 shrink-0 items-center justify-self-start gap-2 font-bold tracking-tight text-white min-[360px]:text-lg md:text-xl"
          aria-label="GoalManager 首页"
        >
          <Image
            src="/goalmanager-logo.svg"
            alt=""
            width={36}
            height={36}
            className="size-8 md:size-9"
            priority
          />
          GoalManager
        </a>
        <Links session={session} />
      </div>
    </header>
  );
};

export default Navbar;
