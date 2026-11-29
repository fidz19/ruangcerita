"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Home,
  Info,
  MessageCircleHeart,
  Moon,
  Sun,
  Ticket,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/curhat", label: "Curhat", icon: MessageCircleHeart },
  { href: "/edukasi", label: "Edukasi", icon: BookOpen },
  { href: "/tiket", label: "Tiket", icon: Ticket },
  { href: "/info-bk", label: "Info BK", icon: Info },
];

export function handleQuickExit() {
  // Replace history entry so back button does not immediately return to sensitive view
  window.location.replace("https://www.google.com");
}

export function PortalChrome({
  title,
  showBack = false,
  backHref,
  children,
}: {
  title?: string;
  showBack?: boolean;
  backHref?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--rc-bg)] text-[var(--rc-text)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--rc-border)] bg-[var(--rc-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            {showBack ? (
              <button
                type="button"
                onClick={() => (backHref ? router.push(backHref) : router.back())}
                aria-label="Kembali ke halaman sebelumnya"
                className="flex h-11 w-10 sm:w-11 shrink-0 items-center justify-center rounded-xl text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <Link
                href="/"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]"
                aria-label="Portal Belajar Beranda"
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </Link>
            )}

            <div className="min-w-0">
              {showBack && title ? (
                <span className="block truncate text-sm sm:text-base font-bold text-[var(--rc-text)]">
                  {title}
                </span>
              ) : (
                <Link
                  href="/"
                  className="block truncate text-base font-extrabold tracking-tight text-[var(--rc-primary)]"
                >
                  Portal Belajar
                </Link>
              )}
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi Utama Siswa"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[var(--rc-surface-tint-strong)] text-[var(--rc-primary)]"
                      : "text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)] hover:text-[var(--rc-text)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Privacy Controls: Dark Mode & Quick Exit */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Aktifkan mode terang"
                  : "Aktifkan mode gelap untuk kenyamanan mata"
              }
              title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] text-[var(--rc-text)] transition-colors hover:bg-[var(--rc-surface-tint-strong)]"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-amber-300" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleQuickExit}
              aria-label="Keluar cepat ke halaman netral Google"
              className="inline-flex h-11 items-center gap-1 rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] px-2.5 sm:px-3.5 text-xs sm:text-sm font-bold text-[var(--rc-danger-text)] transition-opacity hover:opacity-90"
            >
              <span>Keluar Cepat</span>
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-28 sm:px-6 md:pb-12">
        {children}
      </main>

      {/* Subtle Footer (Desktop + above bottom nav on mobile) */}
      <footer className="border-t border-[var(--rc-border)] bg-[var(--rc-surface)] pb-24 md:pb-6">
        <div className="mx-auto flex max-w-4xl flex-col sm:flex-row items-center justify-between gap-3 px-4 py-4 sm:px-6 text-xs text-[var(--rc-text-muted)]">
          <p>
            Ruang Cerita Digital • Tanpa perlu login • Data hanya dibaca Guru BK
            terkait
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/info-bk"
              className="font-semibold text-[var(--rc-primary)] hover:underline"
            >
              Info & Layanan Offline
            </Link>
            <Link
              href="/panel-bk"
              className="font-semibold text-[var(--rc-text)] hover:text-[var(--rc-primary)] hover:underline"
            >
              Panel Guru BK
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (matches FigCraft Frames 02-07) */}
      <nav
        aria-label="Menu Bawah Siswa"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#2f5ec4] bg-[#3b6cd4] dark:border-[#334155] dark:bg-[#1e3a5f] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-white/20 text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
