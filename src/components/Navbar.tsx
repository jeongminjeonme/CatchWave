"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/ThemeProvider";

const NAV_LINKS = [
  { href: "/briefing", label: "브리핑" },
  { href: "/dashboard", label: "대시보드" },
  { href: "/mypage", label: "마이페이지", auth: true },
];

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-50 h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <nav className="mx-auto flex h-full max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="text-lg font-bold text-[#0066FF] tracking-tight"
          >
            CatchWave
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            {NAV_LINKS.filter((link) => !("auth" in link) || user).map(
              (link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-3 py-1 text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? "text-[#0066FF]"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-[#0066FF]" />
                    )}
                  </Link>
                );
              }
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="테마 전환"
          >
            {theme === "light" ? (
              <svg className="h-5 w-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="h-5 w-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          {loading ? (
            <div className="h-8 w-16" />
          ) : user ? (
            <button
              onClick={signOut}
              className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-[#0066FF] transition-colors duration-150"
            >
              로그아웃
            </button>
          ) : (
            <Link
              href="/auth/login"
              className="rounded-lg bg-[#0066FF] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#0052cc] transition-colors duration-150"
            >
              로그인
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
