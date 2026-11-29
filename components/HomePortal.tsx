"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  HeartHandshake,
  Inbox,
  MessageCircleHeart,
  Search,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { EmergencyDialog } from "./EmergencyDialog";
import { PortalChrome } from "./PortalChrome";

export function HomePortal() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = (searchInputRef.current?.value ?? query).trim();
    if (!q) {
      searchInputRef.current?.focus();
      return;
    }

    if (/^RCD-/i.test(q)) {
      router.push(`/tiket?kode=${encodeURIComponent(q.toUpperCase())}`);
      return;
    }

    if (/(jadwal|piket|lokasi|ruang|kotak|offline|darurat)/i.test(q)) {
      router.push("/info-bk");
      return;
    }

    router.push(`/edukasi?q=${encodeURIComponent(q)}`);
  }

  return (
    <PortalChrome>
      <div className="space-y-6">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} role="search" className="relative">
          <label htmlFor="home-search" className="sr-only">
            Cari tips stres, jadwal BK, atau kode tiket
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--rc-text-muted)]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="home-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            placeholder="Cari tips stres, jadwal BK, atau kode tiket (misal RCD-2026-0412)..."
            className="h-12 w-full rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] pl-11 pr-24 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] shadow-xs transition-colors focus:border-[var(--rc-primary)] focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-xl bg-[var(--rc-surface-tint)] px-3.5 py-2 text-xs font-bold text-[var(--rc-primary)] hover:bg-[var(--rc-surface-tint-strong)]"
          >
            Cari
          </button>
        </form>

        {/* Hero Greeting Card (combines Frame 01 motif + Frame 02/07 layout) */}
        <section
          aria-labelledby="hero-greeting"
          className="relative overflow-hidden rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-7 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--rc-surface-tint)] px-3 py-1 text-xs font-semibold text-[var(--rc-primary)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Ruang Cerita Digital • Tanpa Login</span>
              </div>
              <h1
                id="hero-greeting"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--rc-text)]"
              >
                Hai, Kamu!
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[var(--rc-text-muted)]">
                Ada yang lagi bikin kepikiran? Cerita di sini aman kok. Media
                pendukung layanan BK yang ramah, tenang, dan tanpa menghakimi.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/curhat"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[var(--rc-primary-hover)]"
                >
                  <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
                  <span>Mulai Curhat</span>
                </Link>
                <Link
                  href="/tiket"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-5 py-2.5 text-sm font-bold text-[var(--rc-primary)] transition-colors hover:bg-[var(--rc-surface-tint)]"
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  <span>Cek Kode Tiket</span>
                </Link>
              </div>
            </div>

            {/* Identity Motif from FigCraft Frame 01 */}
            <div
              aria-hidden="true"
              className="hidden sm:flex h-28 w-28 shrink-0 items-center justify-center rounded-full border border-[var(--rc-border)] bg-gradient-to-br from-[#3b6cd4] to-[#5b8def] text-white shadow-sm"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/40 bg-white/15">
                <HeartHandshake className="h-10 w-10" />
              </div>
            </div>
          </div>
        </section>

        {/* Offline Drop Box Quick Link (F-01) */}
        <Link
          href="/info-bk#offline"
          className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)] px-4 py-3 text-sm font-semibold text-[var(--rc-text)] transition-colors hover:bg-[var(--rc-surface-tint-strong)]"
        >
          <span className="flex items-center gap-2.5">
            <Inbox
              className="h-4 w-4 shrink-0 text-[var(--rc-primary)]"
              aria-hidden="true"
            />
            <span>Kotak Curhat Fisik: Depan Ruang BK (Lt. 1)</span>
          </span>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[var(--rc-primary)]"
            aria-hidden="true"
          />
        </Link>

        {/* Emergency Banner (F-04) */}
        <button
          type="button"
          onClick={() => setEmergencyOpen(true)}
          className="w-full text-left rounded-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-4 transition-opacity hover:opacity-95"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/70 dark:bg-black/25 text-[var(--rc-danger-text)]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--rc-danger-text)]">
                  Kondisi Darurat / Butuh Bantuan Segera?
                </p>
                <p className="mt-0.5 text-xs sm:text-sm leading-relaxed text-[var(--rc-danger-text)]/90">
                  Jika mengalami perundungan berat atau bahaya, segera temui
                  Guru BK atau orang dewasa tepercaya. Ketuk untuk panduan cepat.
                </p>
              </div>
            </div>
            <ArrowRight
              className="mt-1 h-4 w-4 shrink-0 text-[var(--rc-danger-text)]"
              aria-hidden="true"
            />
          </div>
        </button>

        {/* Primary Action Hub ("Apa yang kamu butuhkan?") */}
        <section aria-labelledby="section-need" className="space-y-3.5">
          <h2
            id="section-need"
            className="text-base sm:text-lg font-bold tracking-tight text-[var(--rc-text)]"
          >
            Apa yang kamu butuhkan?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Link
              href="/curhat"
              className="group flex items-start gap-3.5 rounded-2xl border-2 border-[var(--rc-primary)]/35 bg-[var(--rc-surface)] p-4 shadow-xs transition-all hover:border-[var(--rc-primary)] hover:bg-[var(--rc-surface-tint)]/40"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-primary)] text-white">
                <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[var(--rc-text)]">
                    Cerita di Sini
                  </p>
                  <span className="rounded-full bg-[var(--rc-surface-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--rc-primary)]">
                    Utama
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  Kirim curhat atau ajukan jadwal konseling tanpa login.
                </p>
              </div>
            </Link>

            <Link
              href="/info-bk"
              className="group flex items-start gap-3.5 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 shadow-xs transition-colors hover:border-[var(--rc-primary)]/50 hover:bg-[var(--rc-surface-tint)]/30"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--rc-text)]">
                  Jadwal & Info BK
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  Piket guru, lokasi ruang BK, dan kotak curhat fisik.
                </p>
              </div>
            </Link>

            <Link
              href="/edukasi"
              className="group flex items-start gap-3.5 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 shadow-xs transition-colors hover:border-[var(--rc-primary)]/50 hover:bg-[var(--rc-surface-tint)]/30"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--rc-text)]">
                  Edukasi & Tips
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  Panduan singkat mengelola stres, belajar, dan pertemanan.
                </p>
              </div>
            </Link>

            <Link
              href="/tiket"
              className="group flex items-start gap-3.5 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 shadow-xs transition-colors hover:border-[var(--rc-primary)]/50 hover:bg-[var(--rc-surface-tint)]/30"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--rc-text)]">
                  Cek Status Tiket
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  Pantau progres laporan dan jadwal konselingmu.
                </p>
              </div>
            </Link>
          </div>
        </section>
      </div>

      <EmergencyDialog
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />
    </PortalChrome>
  );
}
