import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: {
    default: "내 블로그",
    template: "%s | 내 블로그",
  },
  description: "Next.js와 MDX로 만든 개인 블로그",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="https://mcp.figma.com/mcp/html-to-design/capture.js" async></script>
      </head>
      <body className="antialiased">
        <Providers>
          <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <Header />
            <main className="mx-auto max-w-[1280px] px-8 py-8">{children}</main>
            <footer className="border-t border-gray-200 dark:border-gray-800">
              <div className="mx-auto max-w-[1280px] px-8 py-8">
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <p>© {new Date().getFullYear()} 내 블로그. All rights reserved.</p>
                  <div className="flex gap-6">
                    <span>이용약관</span>
                    <span>개인정보처리방침</span>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
