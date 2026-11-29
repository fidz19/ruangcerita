"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AlertTriangle, Phone, ShieldAlert, X } from "lucide-react";
import { SCHOOL_BK_INFO } from "@/lib/seed";

export function EmergencyDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 z-50 m-0 h-full w-full max-h-none max-w-none items-end justify-center border-0 bg-slate-950/60 p-0 backdrop:bg-transparent open:flex sm:items-center sm:p-4"
      aria-labelledby="emergency-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-surface)] p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-danger-bg)] text-[var(--rc-danger-text)]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="emergency-modal-title"
                className="text-base font-bold text-[var(--rc-danger-text)]"
              >
                Panduan Bantuan Segera (Kondisi Darurat)
              </h2>
              <p className="text-xs text-[var(--rc-text-muted)]">
                Formulir online bukan layanan darurat. Keselamatanmu yang utama.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan darurat"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--rc-border)] text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)] hover:text-[var(--rc-text)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-3.5 text-sm text-[var(--rc-danger-text)]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              Jika kamu sedang mengalami perundungan berat, kekerasan fisik,
              ancaman, atau keinginan menyakiti diri, segera minta bantuan
              langsung ke orang dewasa tepercaya di sekitarmu.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {SCHOOL_BK_INFO.emergencyContacts.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3.5"
            >
              <p className="text-sm font-semibold text-[var(--rc-text)]">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                {item.detail}
              </p>
              {item.actionHref && (
                <a
                  href={item.actionHref}
                  className="mt-2.5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--rc-danger-text)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Hubungi 112 Sekarang
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/info-bk"
            onClick={onClose}
            className="flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] px-4 text-sm font-semibold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
          >
            Lihat Lokasi Ruang BK
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[var(--rc-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--rc-primary-hover)]"
          >
            Saya Mengerti
          </button>
        </div>
      </div>
    </dialog>
  );
}
