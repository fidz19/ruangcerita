"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  MessageCircle,
  Search,
  Ticket as TicketIcon,
} from "lucide-react";
import { PublicTicketStatus, TicketStatus } from "@/lib/types";
import { PortalChrome } from "./PortalChrome";
import { StatusBadge } from "./StatusBadge";

const STAGES: { status: TicketStatus; fallbackNote: string }[] = [
  { status: "Baru Masuk", fallbackNote: "Menunggu peninjauan tim BK" },
  { status: "Dijadwalkan", fallbackNote: "Menunggu penjadwalan konselor" },
  {
    status: "Sedang Ditangani",
    fallbackNote: "Menunggu sesi konseling dimulai",
  },
  { status: "Selesai", fallbackNote: "Sesi selesai & tindak lanjut dicatat" },
];

const STAGE_ORDER: Record<TicketStatus, number> = {
  "Baru Masuk": 0,
  Dijadwalkan: 1,
  "Sedang Ditangani": 2,
  Selesai: 3,
};

async function fetchTicketByCode(cleaned: string): Promise<{
  ticket: PublicTicketStatus | null;
  error: string | null;
}> {
  try {
    const res = await fetch(`/api/tickets/${encodeURIComponent(cleaned)}`);
    const data = (await res.json()) as {
      ticket?: PublicTicketStatus;
      error?: string;
    };
    if (!res.ok || !data.ticket) {
      return {
        ticket: null,
        error:
          data.error ||
          "Kode tiket tidak ditemukan. Periksa kembali huruf dan angka tiketmu.",
      };
    }
    return { ticket: data.ticket, error: null };
  } catch {
    return {
      ticket: null,
      error: "Gagal memeriksa status tiket. Periksa koneksi internetmu.",
    };
  }
}

export function TicketLookup() {
  const searchParams = useSearchParams();
  const initialKode = (searchParams.get("kode") || "").trim();
  const inputRef = useRef<HTMLInputElement>(null);

  const [inputCode, setInputCode] = useState(initialKode);
  const [ticket, setTicket] = useState<PublicTicketStatus | null>(null);
  const [loading, setLoading] = useState(Boolean(initialKode));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(Boolean(initialKode));

  async function lookupCode(rawCode: string) {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) {
      setTicket(null);
      setHasSearched(true);
      setErrorMsg(
        "Masukkan kode tiket terlebih dahulu, misalnya RCD-2026-0412."
      );
      inputRef.current?.focus();
      return;
    }
    setInputCode(cleaned);
    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    const result = await fetchTicketByCode(cleaned);
    setTicket(result.ticket);
    setErrorMsg(result.error);
    setLoading(false);
  }

  useEffect(() => {
    const cleaned = initialKode.trim().toUpperCase();
    if (!cleaned) return;
    let active = true;
    fetchTicketByCode(cleaned).then((result) => {
      if (!active) return;
      setTicket(result.ticket);
      setErrorMsg(result.error);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [initialKode]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rawValue = inputRef.current?.value ?? inputCode;
    lookupCode(rawValue);
  }

  const currentStageIdx = ticket ? STAGE_ORDER[ticket.status] : -1;

  const waHref =
    ticket?.counselorWhatsapp && ticket.counselorName
      ? `https://wa.me/${ticket.counselorWhatsapp}?text=${encodeURIComponent(
          `Halo ${ticket.counselorName}, saya ingin mengonfirmasi jadwal konseling untuk kode tiket ${ticket.code}.`
        )}`
      : null;

  return (
    <PortalChrome title="Cek Status Tiket" showBack backHref="/">
      <div className="mx-auto max-w-2xl space-y-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="ticket-code-input" className="sr-only">
                Masukkan kode tiket konseling
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rc-text-muted)]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="ticket-code-input"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                onInput={(e) =>
                  setInputCode((e.target as HTMLInputElement).value)
                }
                placeholder="Contoh: RCD-2026-0412"
                className="h-12 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] pl-10 pr-3 font-mono text-sm font-semibold uppercase text-[var(--rc-text)] placeholder:font-sans placeholder:normal-case placeholder:font-normal placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
              />
            </div>
            <button
              id="check-ticket-btn"
              type="submit"
              disabled={loading}
              className="inline-flex h-12 min-w-[76px] shrink-0 items-center justify-center rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                "Cek"
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--rc-text-muted)]">
            <span>Contoh simulasi:</span>
            {["RCD-2026-0412", "RCD-2026-0411"].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => lookupCode(sample)}
                className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2.5 py-1 font-mono font-semibold text-[var(--rc-primary)] hover:bg-[var(--rc-surface-tint)]"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>

        {loading && (
          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-8 text-center">
            <Loader2
              className="mx-auto h-7 w-7 animate-spin text-[var(--rc-primary)]"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-medium text-[var(--rc-text-muted)]">
              Memeriksa status tiket...
            </p>
          </div>
        )}

        {!loading && errorMsg && (
          <div
            role="alert"
            className="rounded-3xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-5 text-[var(--rc-danger-text)]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="space-y-2">
                <p className="text-sm font-bold">
                  {inputCode.trim()
                    ? "Tiket Tidak Ditemukan"
                    : "Kode Tiket Belum Diisi"}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed">{errorMsg}</p>
                <Link
                  href="/curhat"
                  className="inline-flex min-h-10 items-center rounded-xl bg-[var(--rc-surface)] px-3.5 text-xs font-bold text-[var(--rc-text)] hover:opacity-90"
                >
                  Belum punya tiket? Cerita di Sini
                </Link>
              </div>
            </div>
          </div>
        )}

        {!loading && !errorMsg && !ticket && !hasSearched && (
          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-7 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
              <TicketIcon className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-lg font-extrabold text-[var(--rc-text)]">
              Pantau Progres Tanpa Login
            </h1>
            <p className="mt-1.5 text-sm text-[var(--rc-text-muted)] max-w-md mx-auto">
              Masukkan kode tiket yang kamu dapatkan setelah mengirim formulir
              curhat untuk melihat perkembangan tindak lanjut dari Guru BK.
            </p>
          </div>
        )}

        {!loading && ticket && (
          <div className="space-y-4">
            <section className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold tracking-wider uppercase text-[var(--rc-primary)]">
                  KODE TIKET KAMU
                </p>
                {ticket.isDemo && (
                  <span className="rounded-full bg-[var(--rc-surface-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rc-text-muted)]">
                    Data Simulasi
                  </span>
                )}
              </div>

              <h1 className="mt-1 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[var(--rc-text)] tabular-nums">
                {ticket.code}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <StatusBadge status={ticket.status} />
                <span className="text-xs sm:text-sm font-medium text-[var(--rc-text-muted)]">
                  Kategori: {ticket.category} • {ticket.counselingMode}
                </span>
              </div>
            </section>

            <section className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-6 shadow-xs">
              <h2 className="text-base font-bold text-[var(--rc-text)]">
                Progres Tindak Lanjut
              </h2>

              <ol className="mt-4 space-y-4">
                {STAGES.map((stage, idx) => {
                  const matchedEvent = [...ticket.timeline]
                    .reverse()
                    .find((ev) => ev.status === stage.status);
                  const reached = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;

                  return (
                    <li key={stage.status} className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {reached ? (
                          <CheckCircle2
                            className={`h-5 w-5 ${
                              isCurrent
                                ? "text-[var(--rc-primary)]"
                                : "text-[var(--rc-success-text)]"
                            }`}
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-5 w-5 text-[var(--rc-border)]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-bold ${
                            reached
                              ? "text-[var(--rc-text)]"
                              : "text-[var(--rc-text-muted)]"
                          }`}
                        >
                          {stage.status}
                        </p>
                        <p className="mt-0.5 text-xs sm:text-sm text-[var(--rc-text-muted)]">
                          {matchedEvent ? matchedEvent.note : stage.fallbackNote}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {(ticket.counselorName || ticket.scheduledInfo) && (
              <section className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)]/60 p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface)] text-[var(--rc-primary)]">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-[var(--rc-text)]">
                      Jadwal Konseling Disetujui
                    </h2>
                    {ticket.counselorName && (
                      <p className="mt-1 text-sm text-[var(--rc-text)]">
                        Konselor:{" "}
                        <span className="font-semibold">
                          {ticket.counselorName}
                        </span>
                      </p>
                    )}
                    {ticket.scheduledInfo && (
                      <p className="mt-0.5 text-sm text-[var(--rc-text-muted)]">
                        Waktu: {ticket.scheduledInfo}
                      </p>
                    )}

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--rc-success-bg)] border border-[#6ee7b7] dark:border-[#047857] px-4 py-2.5 text-sm font-bold text-[var(--rc-success-text)] hover:opacity-90"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Konfirmasi via WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </section>
            )}

            <p className="text-center text-xs text-[var(--rc-text-muted)]">
              Simpan kode tiketmu untuk mengecek status kapan saja tanpa login.
            </p>
          </div>
        )}
      </div>
    </PortalChrome>
  );
}
