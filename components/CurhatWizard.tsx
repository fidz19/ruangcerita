"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { CommMethod, CounselingMode, ProblemCategory } from "@/lib/types";
import { EmergencyDialog } from "./EmergencyDialog";
import { PortalChrome } from "./PortalChrome";

const CATEGORIES: ProblemCategory[] = [
  "Belajar",
  "Pertemanan",
  "Keluarga",
  "Pengembangan Diri",
  "Lainnya",
];

export function CurhatWizard() {
  const [step, setStep] = useState<"consent" | "form" | "success">("consent");
  const [agreed, setAgreed] = useState(false);
  const [consentNotice, setConsentNotice] = useState(false);
  const checkboxRef = useRef<HTMLInputElement>(null);
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [category, setCategory] = useState<ProblemCategory>("Belajar");
  const [story, setStory] = useState("");
  const [counselingMode, setCounselingMode] =
    useState<CounselingMode>("Online");
  const [commMethod, setCommMethod] = useState<CommMethod>("WhatsApp");
  const [contactInfo, setContactInfo] = useState("");
  const [preferredTime, setPreferredTime] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string>("");
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          studentClass,
          category,
          story,
          counselingMode,
          commMethod,
          contactInfo,
          preferredTime,
        }),
      });

      const data = (await res.json()) as { code?: string; error?: string };
      if (!res.ok || !data.code) {
        setErrorMsg(
          data.error ||
            "Ceritamu belum berhasil dikirim. Periksa kembali isian formulir lalu coba lagi."
        );
        return;
      }

      setCreatedCode(data.code);
      setStep("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg(
        "Koneksi terganggu. Pastikan internetmu aktif lalu coba kirim kembali."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCode() {
    if (!createdCode) return;
    try {
      await navigator.clipboard.writeText(createdCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback if clipboard API blocked
    }
  }

  return (
    <PortalChrome
      title={step === "consent" ? "Sebelum Bercerita" : "Cerita di Sini"}
      showBack
      backHref="/"
    >
      {step === "consent" && (
        <div className="mx-auto max-w-2xl">
          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 sm:p-6 shadow-xs">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="mt-2.5 text-lg sm:text-xl font-extrabold tracking-tight text-[var(--rc-text)]">
                Ruang Aman & Batas Kerahasiaan
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[var(--rc-text-muted)] max-w-md">
                Baca sebentar ya, supaya kamu merasa nyaman dan paham hakmu
                sebelum mengirim cerita.
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3 sm:p-3.5">
                <h2 className="text-xs sm:text-sm font-bold text-[var(--rc-text)]">
                  1. Bercerita Seperlunya
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  Kamu bebas menulis cerita sesuai kenyamananmu. Tidak ada
                  paksaan membuka detail yang belum siap kamu bagikan.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3 sm:p-3.5">
                <h2 className="text-xs sm:text-sm font-bold text-[var(--rc-text)]">
                  2. Rahasia Terjaga Ketat
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  Ceritamu hanya dapat diakses oleh Guru BK yang ditugaskan,
                  tidak pernah dibagikan ke siswa lain atau pihak luar.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-3 sm:p-3.5">
                <h2 className="text-xs sm:text-sm font-bold text-[var(--rc-danger-text)]">
                  3. Batas Kerahasiaan (Keselamatan)
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--rc-danger-text)]/90">
                  Jika terdapat ancaman keselamatan diri atau orang lain, Guru
                  BK berwenang menghubungi pihak terkait demi keselamatanmu.
                </p>
              </div>
            </div>

            <div
              className={`mt-4 rounded-2xl border p-3 transition-colors ${
                agreed
                  ? "border-[var(--rc-primary)] bg-[var(--rc-surface-tint)]"
                  : "border-[var(--rc-border)] bg-[var(--rc-surface-tint)]/45"
              }`}
            >
              <label
                htmlFor="consent-checkbox"
                className="flex min-h-10 cursor-pointer items-center gap-3 text-xs sm:text-sm font-semibold text-[var(--rc-text)]"
              >
                <input
                  ref={checkboxRef}
                  id="consent-checkbox"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (e.target.checked) setConsentNotice(false);
                  }}
                  className="h-5 w-5 shrink-0 rounded border-[var(--rc-border)] accent-[var(--rc-primary)]"
                />
                <span>
                  Saya memahami panduan & batas kerahasiaan di atas.
                </span>
              </label>
            </div>

            {consentNotice && (
              <p
                role="alert"
                className="mt-2.5 text-xs font-semibold text-[var(--rc-danger-text)]"
              >
                Centang kotak persetujuan di atas terlebih dahulu untuk
                melanjutkan ke formulir curhat.
              </p>
            )}

            <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <button
                id="proceed-curhat-btn"
                type="button"
                onClick={() => {
                  const isChecked =
                    agreed || Boolean(checkboxRef.current?.checked);
                  if (!isChecked) {
                    setConsentNotice(true);
                    checkboxRef.current?.focus();
                    return;
                  }
                  setStep("form");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`inline-flex h-12 w-full sm:flex-1 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-xs transition-colors ${
                  agreed
                    ? "bg-[var(--rc-primary)] hover:bg-[var(--rc-primary-hover)]"
                    : "bg-[var(--rc-primary)]/60 hover:bg-[var(--rc-primary)]/75"
                }`}
              >
                <span>Lanjut ke Formulir Curhat</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setEmergencyOpen(true)}
                className="inline-flex h-12 w-full sm:w-auto shrink-0 items-center justify-center rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] px-4 text-xs sm:text-sm font-bold text-[var(--rc-danger-text)] hover:opacity-90"
              >
                Butuh Bantuan Darurat?
              </button>
            </div>
          </div>
        </div>
      )}

      {step === "form" && (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--rc-text)]">
                Cerita di Sini
              </h1>
              <p className="text-sm text-[var(--rc-text-muted)]">
                Isi seperlunya saja. Tanpa login.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep("consent")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] px-3.5 text-xs font-semibold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Panduan</span>
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-7 shadow-xs space-y-5"
          >
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-3.5 text-sm text-[var(--rc-danger-text)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="studentName"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Nama Lengkap <span className="text-[var(--rc-danger-text)]">*</span>
                </label>
                <input
                  id="studentName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Contoh: Nadia Putri"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3.5 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="studentClass"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Kelas <span className="text-[var(--rc-danger-text)]">*</span>
                </label>
                <input
                  id="studentClass"
                  type="text"
                  required
                  maxLength={40}
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="Contoh: VIII-B / XI IPA 1"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3.5 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span
                id="category-label"
                className="block text-sm font-bold text-[var(--rc-text)]"
              >
                Kategori Masalah <span className="text-[var(--rc-danger-text)]">*</span>
              </span>
              <div
                role="group"
                aria-labelledby="category-label"
                className="mt-2 flex flex-wrap gap-2"
              >
                {CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCategory(cat)}
                      className={`min-h-11 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                        selected
                          ? "border-[var(--rc-primary)] bg-[var(--rc-primary)] text-white"
                          : "border-[var(--rc-border)] bg-[var(--rc-bg)] text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)] hover:text-[var(--rc-text)]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="story"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Ringkasan Cerita <span className="text-[var(--rc-danger-text)]">*</span>
                </label>
                <span className="text-xs text-[var(--rc-text-muted)] tabular-nums">
                  {story.length}/3000 karakter
                </span>
              </div>
              <textarea
                id="story"
                required
                minLength={10}
                maxLength={3000}
                rows={4}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Ceritakan apa yang sedang kamu rasakan atau alami (minimal 10 karakter)..."
                className="mt-1.5 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3.5 text-sm leading-relaxed text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span
                  id="mode-label"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Pilihan Konseling <span className="text-[var(--rc-danger-text)]">*</span>
                </span>
                <div
                  role="group"
                  aria-labelledby="mode-label"
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  {(["Online", "Offline"] as CounselingMode[]).map((mode) => {
                    const selected = counselingMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setCounselingMode(mode)}
                        className={`min-h-11 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          selected
                            ? "border-[var(--rc-primary)] bg-[var(--rc-primary)] text-white"
                            : "border-[var(--rc-border)] bg-[var(--rc-bg)] text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)] hover:text-[var(--rc-text)]"
                        }`}
                      >
                        {mode === "Offline" ? "Offline (Ruang BK)" : "Online"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span
                  id="comm-label"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Metode Komunikasi <span className="text-[var(--rc-danger-text)]">*</span>
                </span>
                <div
                  role="group"
                  aria-labelledby="comm-label"
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  {(["WhatsApp", "Email"] as CommMethod[]).map((method) => {
                    const selected = commMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setCommMethod(method)}
                        className={`min-h-11 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          selected
                            ? "border-[var(--rc-primary)] bg-[var(--rc-surface-tint-strong)] text-[var(--rc-primary)]"
                            : "border-[var(--rc-border)] bg-[var(--rc-bg)] text-[var(--rc-text-muted)] hover:bg-[var(--rc-surface-tint)] hover:text-[var(--rc-text)]"
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contactInfo"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  {commMethod === "WhatsApp"
                    ? "Nomor WhatsApp Aktif *"
                    : "Alamat Email Aktif *"}
                </label>
                <input
                  id="contactInfo"
                  type={commMethod === "WhatsApp" ? "tel" : "email"}
                  required
                  maxLength={254}
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder={
                    commMethod === "WhatsApp"
                      ? "Contoh: 081234567890"
                      : "Contoh: nadia@siswa.sch.id"
                  }
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3.5 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="preferredTime"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Waktu Nyaman Dihubungi <span className="text-[var(--rc-danger-text)]">*</span>
                </label>
                <input
                  id="preferredTime"
                  type="text"
                  required
                  maxLength={120}
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  placeholder="Contoh: Jam istirahat ke-2 / Pulang sekolah (15.00)"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3.5 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)] focus:border-[var(--rc-primary)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-6 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[var(--rc-primary-hover)] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mengirim Cerita...</span>
                </>
              ) : (
                <span>Kirim Cerita & Dapatkan Kode Tiket</span>
              )}
            </button>
          </form>
        </div>
      )}

      {step === "success" && (
        <div className="mx-auto max-w-xl">
          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-6 sm:p-8 text-center shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--rc-success-bg)] text-[var(--rc-success-text)]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>

            <h1 className="mt-4 text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--rc-text)]">
              Ceritamu Berhasil Terkirim
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--rc-text-muted)]">
              Terima kasih sudah berani bercerita. Simpan kode tiket di bawah ini
              untuk memantau progres tindak lanjut Guru BK tanpa perlu login.
            </p>

            <div className="mt-6 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)] p-5">
              <p className="text-xs font-bold tracking-wider uppercase text-[var(--rc-primary)]">
                KODE TIKET KAMU
              </p>
              <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[var(--rc-text)] tabular-nums">
                {createdCode}
              </p>
              <button
                type="button"
                onClick={handleCopyCode}
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] px-4 text-xs font-bold text-[var(--rc-text)] hover:bg-[var(--rc-bg)]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--rc-success-text)]" aria-hidden="true" />
                    <span>Kode Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Kode Tiket</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                href={`/tiket?kode=${encodeURIComponent(createdCode)}`}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)]"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Pantau Status Tiket</span>
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-5 text-sm font-bold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      )}

      <EmergencyDialog
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />
    </PortalChrome>
  );
}
