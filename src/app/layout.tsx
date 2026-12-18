import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import { Providers } from "./providers";
import { ThemeProvider } from "next-themes";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "GoalManager · 个人目标管理",
    template: "%s · GoalManager",
  },
  description: "设定目标，记录每一次进度，回顾成长轨迹，为达成目标的自己准备一份奖励。",
  icons: { icon: "/goalmanager-logo.svg" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "GoalManager",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080f1b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${inter.className} bg-ink text-slate-100 antialiased`}>
        <Providers>
          <ThemeProvider attribute="class" defaultTheme="dark">
            <div id="top" className="site-shell flex min-h-[100dvh] flex-col">
              <Navbar />
              <div className="flex min-w-0 flex-1 flex-col">{children}</div>
              <Footer />
            </div>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
