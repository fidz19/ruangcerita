"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircleHeart,
  Pause,
  Play,
  Search,
  X,
} from "lucide-react";
import { EducationArticle } from "@/lib/types";
import { EmergencyDialog } from "./EmergencyDialog";
import { PortalChrome } from "./PortalChrome";

const FILTER_CATEGORIES = [
  "Semua",
  "Belajar",
  "Pertemanan",
  "Pengembangan Diri",
  "Keluarga",
] as const;

function BreathingTimer478() {
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTick((prev) => (prev + 1) % 19);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  let phase = "Siap mulai latihan napas tenang";
  let secondsLeft = 0;
  if (running) {
    if (tick < 4) {
      phase = "Tarik napas pelan lewat hidung";
      secondsLeft = 4 - tick;
    } else if (tick < 11) {
      phase = "Tahan napas dengan rileks";
      secondsLeft = 11 - tick;
    } else {
      phase = "Hembuskan perlahan lewat mulut";
      secondsLeft = 19 - tick;
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)]/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--rc-primary)]">
            Latihan Napas 4-7-8
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--rc-text)]">
            {phase}
            {running && (
              <span className="ml-2 font-mono text-[var(--rc-primary)] tabular-nums">
                ({secondsLeft}d)
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (running) {
              setRunning(false);
              setTick(0);
            } else {
              setTick(0);
              setRunning(true);
            }
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--rc-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--rc-primary-hover)]"
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Hentikan</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Mulai 1 Siklus</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function EdukasiView() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [articles, setArticles] = useState<EducationArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const articleDialogRef = useRef<HTMLDialogElement>(null);
  const articleTriggerRef = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState(initialQ);
  const [selectedCat, setSelectedCat] = useState<string>("Semua");
  const [activeArticle, setActiveArticle] = useState<EducationArticle | null>(
    null
  );
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/articles");
        if (!res.ok) throw new Error("fetch failed");
        const data = (await res.json()) as { articles: EducationArticle[] };
        if (active) {
          setArticles(data.articles);
        }
      } catch {
        if (active) {
          setErrorMsg(
            "Materi edukasi gagal dimuat. Coba muat ulang halaman ini."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeArticle) return;
    articleDialogRef.current?.showModal();
  }, [activeArticle]);

  useEffect(() => {
    if (!activeArticle) articleTriggerRef.current?.focus();
  }, [activeArticle]);

  const filtered = useMemo(() => {
    return articles.filter((art) => {
      const catMatch =
        selectedCat === "Semua" || art.category === selectedCat;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [articles, query, selectedCat]);

  return (
    <PortalChrome title="Edukasi & Tips" showBack backHref="/">
      <div className="space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--rc-text)]">
            Edukasi & Tips Singkat
          </h1>
          <p className="mt-1 text-sm text-[var(--rc-text-muted)]">
            Bacaan ringkas dari tim Guru BK untuk membantumu mengelola stres,
            belajar, dan pertemanan.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="space-y-3">
          <div className="relative">
            <label htmlFor="edukasi-search" className="sr-only">
              Cari artikel edukasi
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rc-text-muted)]"
              aria-hidden="true"
            />
            <input
              id="edukasi-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari topik: ujian, stres, pertemanan, ruang BK..."
              className="h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] pl-10 pr-4 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filter kategori artikel"
            className="flex flex-wrap gap-2"
          >
            {FILTER_CATEGORIES.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCat(cat)}
                  className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[var(--rc-primary)] bg-[var(--rc-primary)] text-white"
                      : "border-[var(--rc-border)] bg-[var(--rc-surface)] text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)] hover:text-[var(--rc-text)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading / Error / Empty / List */}
        {loading && (
          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-8 text-center">
            <Loader2
              className="mx-auto h-6 w-6 animate-spin text-[var(--rc-primary)]"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm text-[var(--rc-text-muted)]">
              Memuat tips singkat...
            </p>
          </div>
        )}

        {!loading && errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-4 text-sm text-[var(--rc-danger-text)]"
          >
            {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && filtered.length === 0 && (
          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-8 text-center">
            <BookOpen
              className="mx-auto h-8 w-8 text-[var(--rc-text-muted)]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-bold text-[var(--rc-text)]">
              Belum ada tips yang cocok dengan pencarianmu
            </p>
            <p className="mt-1 text-xs text-[var(--rc-text-muted)]">
              Coba hapus kata kunci atau pilih kategori &ldquo;Semua&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCat("Semua");
              }}
              className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-[var(--rc-surface-tint)] px-4 text-xs font-bold text-[var(--rc-primary)]"
            >
              Tampilkan Semua Tips
            </button>
          </div>
        )}

        {!loading && !errorMsg && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((art) => (
              <article
                key={art.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 sm:p-5 shadow-xs"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-lg bg-[var(--rc-surface-tint)] px-2.5 py-0.5 text-xs font-bold text-[var(--rc-primary)]">
                      {art.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--rc-text-muted)]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {art.readTime}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[var(--rc-text)]">
                    {art.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--rc-text-muted)]">
                    {art.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(event) => {
                    articleTriggerRef.current = event.currentTarget;
                    setActiveArticle(art);
                  }}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)]"
                >
                  Baca
                </button>
              </article>
            ))}
          </div>
        )}

        {/* Emergency Strip (matches Frame 06 bottom strip) */}
        <button
          type="button"
          onClick={() => setEmergencyOpen(true)}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--rc-danger-text)] hover:opacity-95"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Darurat? Lihat Panduan Bantuan Segera</span>
        </button>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <dialog
          ref={articleDialogRef}
          className="fixed inset-0 z-50 m-0 h-full w-full max-h-none max-w-none items-end justify-center border-0 bg-slate-950/60 p-0 backdrop:bg-transparent open:flex sm:items-center sm:p-4"
          aria-labelledby="article-modal-title"
          onClose={() => setActiveArticle(null)}
          onClick={(event) => {
            if (event.target === articleDialogRef.current) setActiveArticle(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full sm:max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-7 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-lg bg-[var(--rc-surface-tint)] px-2.5 py-0.5 text-xs font-bold text-[var(--rc-primary)]">
                  {activeArticle.category}
                </span>
                <h2
                  id="article-modal-title"
                  className="mt-2 text-lg sm:text-xl font-extrabold text-[var(--rc-text)]"
                >
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Tutup bacaan"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--rc-border)] text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[var(--rc-text-muted)]">
              {activeArticle.body}
            </p>

            {activeArticle.steps.length > 0 && (
              <div className="mt-5 space-y-2.5">
                <h3 className="text-sm font-bold text-[var(--rc-text)]">
                  Langkah Praktis yang Bisa Dicoba
                </h3>
                <ul className="space-y-2">
                  {activeArticle.steps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3 text-xs sm:text-sm text-[var(--rc-text)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rc-primary)]"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeArticle.slug === "mengelola-stres-sebelum-ujian" && (
              <BreathingTimer478 />
            )}

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                href="/curhat"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)]"
              >
                <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
                <span>Butuh Teman Bicara? Cerita di Sini</span>
              </Link>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-4 text-sm font-bold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
              >
                Tutup
              </button>
            </div>
          </div>
        </dialog>
      )}

      <EmergencyDialog
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />
    </PortalChrome>
  );
}
