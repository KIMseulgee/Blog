"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/blog", label: "블로그" },
  { href: "/tags", label: "태그" },
  { href: "/search", label: "검색" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50">
      <div className="relative">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-white/[0.74] dark:bg-gray-950/[0.74] backdrop-blur-[32px]" />
        {/* Bottom divider */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-black/5 dark:bg-white/10" />

        {/* Content */}
        <div className="relative mx-auto flex max-w-[1440px] items-center justify-between px-[20px] py-[14px]">

          {/* Left: Logo + Nav */}
          <div className="flex items-center gap-[64px]">
            {/* Logo */}
            <Link href="/" className="flex h-[32px] items-center">
              <span
                className="text-[15px] font-semibold text-[#171719] dark:text-white"
                style={{ fontFeatureSettings: "'ss10'" }}
              >
                내 블로그
              </span>
            </Link>

            {/* Nav menu */}
            <nav className="flex items-center gap-[40px]">
              {NAV_LINKS.map(({ href, label }) => {
                const active = pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`text-[15px] font-semibold transition-colors ${
                      active
                        ? "text-[#171719] dark:text-white"
                        : "text-[#171719]/50 hover:text-[#171719] dark:text-white/40 dark:hover:text-white"
                    }`}
                    style={{ lineHeight: "1.467", letterSpacing: "0.144px", fontFeatureSettings: "'ss10'" }}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Icons + Theme toggle */}
          <div className="flex items-center gap-[20px]">
            <div className="flex items-center gap-[16px]">
              {/* Icon group */}
              <div className="flex items-center gap-[16px]">
                {/* Search icon */}
                <Link
                  href="/search"
                  className="flex h-[32px] w-[32px] items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <svg
                    className="h-5 w-5 text-[#171719] dark:text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </Link>

                {/* Theme toggle */}
                <ThemeToggle />
              </div>
            </div>

            {/* CTA button */}
            <Link
              href="/blog"
              className="rounded-lg border border-gray-300 px-[14px] py-[7px] text-[14px] font-semibold text-[#171719] transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-white dark:hover:bg-white/5"
              style={{ letterSpacing: "0.144px" }}
            >
              아티클 보기
            </Link>
          </div>

        </div>
      </div>
    </header>
  );
}
