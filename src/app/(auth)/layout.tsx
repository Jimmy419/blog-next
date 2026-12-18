import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="site-width flex flex-1 items-center justify-center py-7 sm:py-12">
      <div className="grid w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-panel shadow-2xl shadow-black/20 md:min-h-[30rem] md:max-w-[60rem] md:grid-cols-[1fr_minmax(23rem,1.05fr)]">
        <div className="relative hidden bg-ink p-9 md:block lg:p-12" aria-hidden="true">
          <div className="absolute inset-x-0 bottom-0 h-[72%]">
            <Image
              src="/summit.svg"
              alt=""
              fill
              priority
              className="object-cover object-[87%_bottom]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink/30" />
          </div>
          <p className="relative text-3xl font-semibold leading-snug tracking-tight lg:text-4xl lg:leading-snug">
            每一次坚持，<br />
            <span className="text-mint">都值得记录。</span>
          </p>
        </div>
        <div className="min-w-0 self-center p-5 sm:p-8 lg:p-12">
          {children}
        </div>
      </div>
    </main>
  );
}
