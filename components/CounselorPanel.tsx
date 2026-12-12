"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Forward,
  HeartHandshake,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { COUNSELORS, SCHOOL_BK_INFO } from "@/lib/seed";
import {
  Counselor,
  EducationArticle,
  PROBLEM_CATEGORIES,
  ProblemCategory,
  SchoolBkInfo,
  Ticket,
  TicketStatus,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { useTheme } from "./ThemeProvider";

type StaffTab = "laporan" | "jadwal" | "rekap" | "edukasi" | "guru" | "offline";

const CATEGORIES: ("Semua" | ProblemCategory)[] = [
  "Semua",
  ...PROBLEM_CATEGORIES,
];

const STATUSES: ("Semua" | TicketStatus)[] = [
  "Semua",
  "Baru Masuk",
  "Dijadwalkan",
  "Sedang Ditangani",
  "Selesai",
];

function buildForwardCounselorWaHref(
  ticket: Ticket,
  counselor: Counselor
): string {
  const text = encodeURIComponent(
    `[Ruang Cerita] Teruskan Kasus ${ticket.code}\nSiswa: ${ticket.studentName} (${ticket.studentClass})\nKategori: ${ticket.category}\nPilihan: ${ticket.counselingMode} (${ticket.commMethod}: ${ticket.contactInfo})\nWaktu Nyaman: ${ticket.preferredTime}\nCerita: "${ticket.story}"`
  );
  return `https://wa.me/${counselor.whatsapp}?text=${text}`;
}

function buildStaffContactHref(ticket: Ticket, staffName: string): string {
  if (ticket.commMethod === "Email" || ticket.contactInfo.includes("@")) {
    const subject = encodeURIComponent(
      `Tindak Lanjut Konseling (${ticket.code})`
    );
    const body = encodeURIComponent(
      `Halo ${ticket.studentName},\n\nSaya ${staffName} dari tim BK. Menindaklanjuti permintaan konselingmu (${ticket.code}), kapan kita bisa menjadwalkan sesi sesuai waktu nyamanmu (${ticket.preferredTime})?\n\nSalam hangat,\n${staffName}`
    );
    return `mailto:${ticket.contactInfo}?subject=${subject}&body=${body}`;
  }

  const digits = ticket.contactInfo.replace(/\D/g, "");
  const waNumber = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const text = encodeURIComponent(
    `Halo ${ticket.studentName}, saya ${staffName} dari Guru BK. Menindaklanjuti kode tiket ${ticket.code}, apakah kamu nyaman jika sesi konseling kita jadwalkan sesuai pilihanmu (${ticket.preferredTime})?`
  );
  return `https://wa.me/${waNumber}?text=${text}`;
}

function TicketEditorForm({
  ticket,
  staff,
  counselors,
  onSaved,
}: {
  ticket: Ticket;
  staff: Counselor;
  counselors: Counselor[];
  onSaved: () => Promise<void>;
}) {
  const [editAssignedTo, setEditAssignedTo] = useState<string>(
    ticket.assignedTo || ""
  );
  const [editStatus, setEditStatus] = useState<TicketStatus>(ticket.status);
  const [editSchedule, setEditSchedule] = useState<string>(
    ticket.scheduledInfo || ""
  );
  const [editNotes, setEditNotes] = useState<string>(
    ticket.internalNotes || ""
  );
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleSaveTicket(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveToast(null);
    setSaveError(null);

    try {
      const res = await fetch(
        `/api/staff/tickets/${encodeURIComponent(ticket.code)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assignedTo: editAssignedTo || null,
            status: editStatus,
            scheduledInfo: editSchedule.trim() || null,
            internalNotes: editNotes,
          }),
        }
      );
      const data = (await res.json()) as { ticket?: Ticket; error?: string };
      if (!res.ok || !data.ticket) {
        setSaveError(data.error || "Gagal menyimpan pembaruan.");
        return;
      }
      setSaveToast("Pembaruan tiket berhasil disimpan.");
      await onSaved();
    } catch {
      setSaveError("Koneksi gagal saat menyimpan pembaruan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSaveTicket} className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-bold text-[var(--rc-primary)] tabular-nums">
            {ticket.code}
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold text-[var(--rc-text)]">
            {ticket.studentName} ({ticket.studentClass})
          </h2>
          <p className="mt-1 text-xs text-[var(--rc-text-muted)]">
            Kategori: {ticket.category} • Pilihan: {ticket.counselingMode} (
            {ticket.commMethod}: {ticket.contactInfo})
          </p>
          <p className="mt-0.5 text-xs text-[var(--rc-text-muted)]">
            Waktu Nyaman: {ticket.preferredTime}
          </p>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <blockquote className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-4 text-sm italic leading-relaxed text-[var(--rc-text)]">
        &ldquo;{ticket.story}&rdquo;
      </blockquote>

      {staff.role !== "admin" && !ticket.assignedTo && (
        <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)]/60 px-3.5 py-2.5 text-xs text-[var(--rc-text)]">
          Tiket baru ini belum ditugaskan. Menyimpan pembaruan akan otomatis
          menugaskannya kepada <strong>{staff.name}</strong>.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="assign-select"
            className="block text-xs font-bold text-[var(--rc-text)]"
          >
            Ditugaskan ke (B-03):
          </label>
          <select
            id="assign-select"
            disabled={staff.role !== "admin"}
            value={
              staff.role !== "admin" && !editAssignedTo
                ? staff.id
                : editAssignedTo
            }
            onChange={(e) => setEditAssignedTo(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm text-[var(--rc-text)] disabled:opacity-70"
          >
            <option value="">Belum Ditugaskan</option>
            {counselors
              .filter((c) => c.role === "konselor")
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="status-select"
            className="block text-xs font-bold text-[var(--rc-text)]"
          >
            Ubah Status (B-02):
          </label>
          <select
            id="status-select"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value as TicketStatus)}
            className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm font-semibold text-[var(--rc-text)]"
          >
            <option value="Baru Masuk">Baru Masuk</option>
            <option value="Dijadwalkan">Dijadwalkan</option>
            <option value="Sedang Ditangani">Sedang Ditangani</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="schedule-input"
          className="block text-xs font-bold text-[var(--rc-text)]"
        >
          Jadwal Konseling (terlihat oleh siswa di Cek Tiket):
        </label>
        <input
          id="schedule-input"
          type="text"
          value={editSchedule}
          onChange={(e) => setEditSchedule(e.target.value)}
          placeholder="Misal: Senin, 30 Nov • 15:00 WIB (Online WA)"
          className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3.5 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="internal-notes"
            className="block text-xs font-bold text-[var(--rc-text)]"
          >
            Catatan Internal Guru BK (Privat - B-04):
          </label>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--rc-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tidak tampil ke siswa
          </span>
        </div>
        <textarea
          id="internal-notes"
          rows={3}
          value={editNotes}
          onChange={(e) => setEditNotes(e.target.value)}
          placeholder="Catat hasil observasi, tindak lanjut, atau rencana sesi berikutnya..."
          className="mt-1.5 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)]/40 p-3 text-sm text-[var(--rc-text)] placeholder:text-[var(--rc-text-muted)]"
        />
      </div>

      {saveError && (
        <p
          role="alert"
          className="text-xs font-semibold text-[var(--rc-danger-text)]"
        >
          {saveError}
        </p>
      )}

      {saveToast && (
        <p
          role="status"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rc-success-text)]"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {saveToast}
        </p>
      )}

      {(() => {
        const targetCounselorId =
          editAssignedTo || (staff.role !== "admin" ? staff.id : "");
        const targetCounselor = counselors.find(
          (c) => c.id === targetCounselorId && c.whatsapp
        );
        return (
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={buildStaffContactHref(ticket, staff.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#6ee7b7] dark:border-[#047857] bg-[var(--rc-success-bg)] px-4 text-sm font-bold text-[var(--rc-success-text)] hover:opacity-90"
              >
                {ticket.commMethod === "Email" ? (
                  <>
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Hubungi Siswa via Email</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Hubungi Siswa via WA</span>
                  </>
                )}
              </a>

              {targetCounselor && (
                <a
                  href={buildForwardCounselorWaHref(ticket, targetCounselor)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)] px-4 text-sm font-bold text-[var(--rc-primary)] hover:bg-[var(--rc-surface-tint-strong)]"
                >
                  <Forward className="h-4 w-4" aria-hidden="true" />
                  <span>Forward ke WA {targetCounselor.name.split(",")[0]}</span>
                </a>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--rc-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)] disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Pembaruan"}
            </button>
          </div>
        );
      })()}
    </form>
  );
}

export function CounselorPanel() {
  const { theme, toggleTheme } = useTheme();
  const [staff, setStaff] = useState<Counselor | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form state
  const [selectedCounselorId, setSelectedCounselorId] = useState("koordinator-bk");
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<StaffTab>("laporan");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [summary, setSummary] = useState({
    baruMasuk: 0,
    dijadwalkan: 0,
    sedangDitangani: 0,
    selesai: 0,
  });
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("Semua");
  const [filterDays, setFilterDays] = useState<string>("0");
  const [filterStatus, setFilterStatus] = useState<string>("Semua");
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  // Articles state
  const [articles, setArticles] = useState<EducationArticle[]>([]);
  const [newArtTitle, setNewArtTitle] = useState("");
  const [newArtCategory, setNewArtCategory] =
    useState<ProblemCategory>("Belajar");
  const [newArtSummary, setNewArtSummary] = useState("");
  const [newArtBody, setNewArtBody] = useState("");
  const [savingArticle, setSavingArticle] = useState(false);

  // Counselors management state (Admin)
  const [counselors, setCounselors] = useState<Counselor[]>(COUNSELORS);
  const [newGuruName, setNewGuruName] = useState("");
  const [newGuruPassword, setNewGuruPassword] = useState("");
  const [newGuruWhatsapp, setNewGuruWhatsapp] = useState("");
  const [newGuruSchedule, setNewGuruSchedule] = useState("");
  const [savingGuru, setSavingGuru] = useState(false);
  const [guruMsg, setGuruMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [editingGuruId, setEditingGuruId] = useState<string | null>(null);
  const [editGuruWhatsapp, setEditGuruWhatsapp] = useState("");
  const [editGuruPassword, setEditGuruPassword] = useState("");
  const [offlineInfo, setOfflineInfo] = useState<Pick<SchoolBkInfo, "roomLocation" | "dropBoxLocations" | "offlineNote">>(SCHOOL_BK_INFO);
  const [savingOfflineInfo, setSavingOfflineInfo] = useState(false);
  const [offlineInfoMessage, setOfflineInfoMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/counselors")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as { counselors?: Counselor[] };
        if (data.counselors) {
          setCounselors(data.counselors);
        }
      })
      .catch(() => {
        // Keep initial seed counselors
      });

    fetch("/api/staff/auth")
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as { staff: Counselor | null };
          setStaff(data.staff);
        } else {
          setStaff(null);
        }
      })
      .catch(() => {
        if (active) setStaff(null);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchTicketsList = useCallback(async () => {
    setTicketsError(null);
    const params = new URLSearchParams();
    if (filterCategory !== "Semua") params.set("category", filterCategory);
    if (filterStatus !== "Semua") params.set("status", filterStatus);
    if (filterDays !== "0") params.set("days", filterDays);

    try {
      const res = await fetch(`/api/staff/tickets?${params.toString()}`);
      if (res.status === 401) {
        setStaff(null);
        setAuthError("Sesi Anda telah berakhir. Silakan masuk kembali.");
        return;
      }
      if (!res.ok) {
        setTicketsError("Gagal memuat daftar permintaan konseling.");
        return;
      }
      const data = (await res.json()) as {
        tickets: Ticket[];
        summary: {
          baruMasuk: number;
          dijadwalkan: number;
          sedangDitangani: number;
          selesai: number;
        };
      };
      setTickets(data.tickets);
      setSummary(data.summary);

      if (data.tickets.length > 0) {
        setSelectedCode((prev) =>
          prev && data.tickets.some((t) => t.code === prev)
            ? prev
            : data.tickets[0].code
        );
      } else {
        setSelectedCode(null);
      }
    } catch {
      setTicketsError("Gagal terhubung ke server saat memuat tiket.");
    } finally {
      setLoadingTickets(false);
    }
  }, [filterCategory, filterStatus, filterDays]);

  const fetchArticlesList = useCallback(async () => {
    const res = await fetch("/api/staff/articles");
    if (res.ok) {
      const data = (await res.json()) as { articles: EducationArticle[] };
      setArticles(data.articles);
    }
  }, []);

  useEffect(() => {
    if (!staff || staff.role !== "admin") return;
    fetch("/api/staff/offline-info")
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        setOfflineInfo((current) => ({ ...current, ...data }));
      })
      .catch(() => {});
  }, [staff]);

  async function handleSaveOfflineInfo(e: React.FormEvent) {
    e.preventDefault();
    setSavingOfflineInfo(true);
    setOfflineInfoMessage(null);
    try {
      const res = await fetch("/api/staff/offline-info", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(offlineInfo),
      });
      const data = await res.json() as { error?: string };
      setOfflineInfoMessage({ ok: res.ok, text: res.ok ? "Informasi layanan offline berhasil disimpan." : data.error || "Gagal menyimpan." });
    } catch {
      setOfflineInfoMessage({ ok: false, text: "Gagal terhubung ke server." });
    } finally {
      setSavingOfflineInfo(false);
    }
  }

  useEffect(() => {
    if (!staff) return;
    let active = true;

    const params = new URLSearchParams();
    if (filterCategory !== "Semua") params.set("category", filterCategory);
    if (filterStatus !== "Semua") params.set("status", filterStatus);
    if (filterDays !== "0") params.set("days", filterDays);

    fetch(`/api/staff/tickets?${params.toString()}`)
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setStaff(null);
          setAuthError("Sesi Anda telah berakhir. Silakan masuk kembali.");
          return;
        }
        if (!res.ok) {
          setTicketsError("Gagal memuat daftar permintaan konseling.");
          return;
        }
        setTicketsError(null);
        const data = (await res.json()) as {
          tickets: Ticket[];
          summary: {
            baruMasuk: number;
            dijadwalkan: number;
            sedangDitangani: number;
            selesai: number;
          };
        };
        setTickets(data.tickets);
        setSummary(data.summary);
        if (data.tickets.length > 0) {
          setSelectedCode((prev) =>
            prev && data.tickets.some((t) => t.code === prev)
              ? prev
              : data.tickets[0].code
          );
        } else {
          setSelectedCode(null);
        }
      })
      .catch(() => {
        if (active) {
          setTicketsError("Gagal terhubung ke server saat memuat tiket.");
        }
      })
      .finally(() => {
        if (active) setLoadingTickets(false);
      });

    fetch("/api/staff/articles").then(async (res) => {
      if (!active || !res.ok) return;
      const data = (await res.json()) as { articles: EducationArticle[] };
      setArticles(data.articles);
    });

    return () => {
      active = false;
    };
  }, [staff, filterCategory, filterStatus, filterDays]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.code === selectedCode) || null,
    [tickets, selectedCode]
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/staff/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ counselorId: selectedCounselorId, pin }),
      });
      const data = (await res.json()) as { staff?: Counselor; error?: string };
      if (!res.ok || !data.staff) {
        setAuthError(data.error || "PIN akses tidak sesuai.");
        return;
      }
      setLoadingTickets(true);
      setStaff(data.staff);
      setPin("");
    } catch {
      setAuthError("Gagal terhubung ke server.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/staff/auth", { method: "DELETE" });
    setStaff(null);
    setTickets([]);
    setSelectedCode(null);
  }

  async function handleCreateArticle(e: React.FormEvent) {
    e.preventDefault();
    setSavingArticle(true);
    try {
      const res = await fetch("/api/staff/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: newArtCategory,
          title: newArtTitle,
          summary: newArtSummary,
          body: newArtBody,
          steps: [],
          published: true,
        }),
      });
      if (res.ok) {
        setNewArtTitle("");
        setNewArtSummary("");
        setNewArtBody("");
        await fetchArticlesList();
      }
    } finally {
      setSavingArticle(false);
    }
  }

  async function handleDeleteArticle(id: string) {
    const res = await fetch(`/api/staff/articles?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchArticlesList();
    }
  }

  const fetchCounselorsList = useCallback(async () => {
    const res = await fetch("/api/counselors");
    if (res.ok) {
      const data = (await res.json()) as { counselors?: Counselor[] };
      if (data.counselors) setCounselors(data.counselors);
    }
  }, []);

  async function handleCreateCounselor(e: React.FormEvent) {
    e.preventDefault();
    setSavingGuru(true);
    setGuruMsg(null);
    try {
      const res = await fetch("/api/staff/counselors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newGuruName,
          password: newGuruPassword,
          whatsapp: newGuruWhatsapp,
          schedule: newGuruSchedule,
        }),
      });
      const data = (await res.json()) as {
        counselor?: Counselor;
        error?: string;
      };
      if (!res.ok || !data.counselor) {
        setGuruMsg({
          type: "err",
          text: data.error || "Gagal menambahkan guru BK baru.",
        });
        return;
      }
      setNewGuruName("");
      setNewGuruPassword("");
      setNewGuruWhatsapp("");
      setNewGuruSchedule("");
      setGuruMsg({
        type: "ok",
        text: `Guru baru "${data.counselor.name}" berhasil ditambahkan dan siap login.`,
      });
      await fetchCounselorsList();
    } catch {
      setGuruMsg({ type: "err", text: "Koneksi gagal saat menambah guru." });
    } finally {
      setSavingGuru(false);
    }
  }

  async function handleSaveGuruEdit(id: string) {
    setGuruMsg(null);
    try {
      const res = await fetch("/api/staff/counselors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          whatsapp: editGuruWhatsapp,
          password: editGuruPassword.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setGuruMsg({
          type: "err",
          text: data.error || "Gagal memperbarui data guru.",
        });
        return;
      }
      setEditingGuruId(null);
      setEditGuruPassword("");
      setGuruMsg({ type: "ok", text: "Data guru BK berhasil diperbarui." });
      await fetchCounselorsList();
    } catch {
      setGuruMsg({ type: "err", text: "Gagal terhubung ke server." });
    }
  }

  async function handleDeleteCounselor(id: string, name: string) {
    setGuruMsg(null);
    const res = await fetch(
      `/api/staff/counselors?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setGuruMsg({ type: "ok", text: `Akun guru "${name}" telah dihapus.` });
      await fetchCounselorsList();
      await fetchTicketsList();
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--rc-bg)] text-sm text-[var(--rc-text-muted)]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[var(--rc-primary)]" />
        Memeriksa sesi Guru BK...
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="min-h-screen flex flex-col justify-center bg-[var(--rc-bg)] px-4 py-10">
        <div className="mx-auto w-full max-w-md space-y-5">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-sm font-semibold text-[var(--rc-primary)] hover:underline"
            >
              ← Kembali ke Portal Siswa
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ubah tema tampilan"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] text-[var(--rc-text)]"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-amber-300" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[var(--rc-text)]">
                  Panel Tindak Lanjut Guru BK
                </h1>
                <p className="text-xs text-[var(--rc-text-muted)]">
                  Akses internal terbatas dengan pembagian kasus (RBAC).
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-3 text-xs font-medium text-[var(--rc-danger-text)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="counselor-select"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  Pilih Akun Guru BK
                </label>
                <select
                  id="counselor-select"
                  value={selectedCounselorId}
                  onChange={(e) => setSelectedCounselorId(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm text-[var(--rc-text)] focus:border-[var(--rc-primary)] focus:outline-none"
                >
                  {counselors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.roleLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="staff-pin"
                  className="block text-sm font-bold text-[var(--rc-text)]"
                >
                  PIN Akses Internal
                </label>
                <input
                  id="staff-pin"
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Masukkan PIN Guru BK"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3.5 text-sm text-[var(--rc-text)] focus:border-[var(--rc-primary)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--rc-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)] disabled:opacity-60"
              >
                {loggingIn ? "Memverifikasi..." : "Masuk ke Panel BK"}
              </button>
            </form>

          </div>
        </div>
      </div>
    );
  }

  const categoryStats = PROBLEM_CATEGORIES.map((cat) => ({
    category: cat,
    count: tickets.filter((t) => t.category === cat).length,
  }));
  const maxCatCount = Math.max(1, ...categoryStats.map((s) => s.count));

  const NAV_TABS: { id: StaffTab; label: string; icon: React.ElementType }[] = [
    { id: "laporan", label: "Daftar Laporan", icon: FileText },
    { id: "jadwal", label: "Jadwal Konseling", icon: Calendar },
    { id: "rekap", label: "Rekap Statistik", icon: BarChart3 },
    { id: "edukasi", label: "Kelola Edukasi", icon: BookOpen },
    ...(staff.role === "admin"
      ? [
          { id: "guru" as const, label: "Kelola Guru BK", icon: Users },
          { id: "offline" as const, label: "Layanan Offline", icon: MapPin },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--rc-bg)] text-[var(--rc-text)]">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--rc-border)] bg-[var(--rc-surface)] px-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu panel Guru BK"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--rc-border)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <p className="text-sm font-extrabold text-[var(--rc-primary)]">
              Ruang Cerita
            </p>
            <p className="text-[11px] text-[var(--rc-text-muted)]">
              {staff.name}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Ubah tema"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)]"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5 text-amber-300" aria-hidden="true" />
          ) : (
            <Moon className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? "fixed inset-0 z-40 flex" : "hidden lg:flex"
        } lg:w-64 lg:shrink-0 lg:flex-col`}
      >
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-950/50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <div className="relative z-10 flex h-full w-64 flex-col justify-between border-r border-[var(--rc-border)] bg-[var(--rc-surface)] p-4">
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-2 px-1">
              <div>
                <div className="flex items-center gap-2">
                  <HeartHandshake
                    className="h-5 w-5 text-[var(--rc-primary)]"
                    aria-hidden="true"
                  />
                  <span className="text-base font-extrabold text-[var(--rc-primary)]">
                    Ruang Cerita
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--rc-text-muted)]">
                  Panel Tindak Lanjut Guru BK
                </p>
              </div>
              {mobileMenuOpen && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rc-border)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <nav aria-label="Menu Panel Guru BK" className="space-y-1.5">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]"
                        : "text-[var(--rc-text-muted)] hover:bg-[var(--rc-bg)] hover:text-[var(--rc-text)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2.5 border-t border-[var(--rc-border)] pt-4">
            <div className="rounded-2xl bg-[var(--rc-bg)] p-3">
              <p className="text-sm font-bold text-[var(--rc-text)]">
                {staff.name}
              </p>
              <p className="text-xs text-[var(--rc-text-muted)]">
                {staff.roleLabel} • Aktif
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-2 text-xs font-semibold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-300" />
                    <span>Terang</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Gelap</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] px-2 text-xs font-bold text-[var(--rc-danger-text)] hover:opacity-90"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>

            <Link
              href="/"
              className="block text-center text-xs font-semibold text-[var(--rc-primary)] hover:underline pt-1"
            >
              Lihat Portal Siswa
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {activeTab === "laporan" && (
          <div className="mx-auto max-w-6xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--rc-text)]">
                  Daftar Permintaan Konseling
                </h1>
                <p className="text-xs sm:text-sm text-[var(--rc-text-muted)]">
                  {staff.role === "admin"
                    ? "Mode Administrator BK: menampilkan semua tiket masuk untuk pembagian tugas."
                    : `RBAC Aktif: menampilkan tiket milik ${staff.name} dan antrean baru masuk.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoadingTickets(true);
                    void fetchTicketsList();
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] px-3.5 text-xs sm:text-sm font-bold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Muat Ulang</span>
                </button>
                <a
                  href="/api/staff/export"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] px-4 text-xs sm:text-sm font-bold text-[var(--rc-primary)] hover:bg-[var(--rc-surface-tint)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Ekspor Excel (.xlsx)</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-danger-bg)] font-mono text-lg font-extrabold text-[var(--rc-danger-text)] tabular-nums">
                  {summary.baruMasuk}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[var(--rc-text)]">
                  Baru Masuk
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-warn-bg)] font-mono text-lg font-extrabold text-[var(--rc-warn-text)] tabular-nums">
                  {summary.dijadwalkan}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[var(--rc-text)]">
                  Dijadwalkan
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] font-mono text-lg font-extrabold text-[var(--rc-primary)] tabular-nums">
                  {summary.sedangDitangani}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[var(--rc-text)]">
                  Sedang Ditangani
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-success-bg)] font-mono text-lg font-extrabold text-[var(--rc-success-text)] tabular-nums">
                  {summary.selesai}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[var(--rc-text)]">
                  Selesai
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-3.5">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="filter-cat"
                  className="text-xs font-bold text-[var(--rc-text-muted)]"
                >
                  Kategori:
                </label>
                <select
                  id="filter-cat"
                  value={filterCategory}
                  onChange={(e) => {
                    setLoadingTickets(true);
                    setFilterCategory(e.target.value);
                  }}
                  className="h-10 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-2.5 text-xs font-semibold text-[var(--rc-text)]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c === "Semua" ? "Semua Kategori" : c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="filter-days"
                  className="text-xs font-bold text-[var(--rc-text-muted)]"
                >
                  Periode:
                </label>
                <select
                  id="filter-days"
                  value={filterDays}
                  onChange={(e) => {
                    setLoadingTickets(true);
                    setFilterDays(e.target.value);
                  }}
                  className="h-10 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-2.5 text-xs font-semibold text-[var(--rc-text)]"
                >
                  <option value="0">Semua Waktu</option>
                  <option value="7">7 Hari Terakhir</option>
                  <option value="30">30 Hari Terakhir</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="filter-status"
                  className="text-xs font-bold text-[var(--rc-text-muted)]"
                >
                  Status:
                </label>
                <select
                  id="filter-status"
                  value={filterStatus}
                  onChange={(e) => {
                    setLoadingTickets(true);
                    setFilterStatus(e.target.value);
                  }}
                  className="h-10 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-2.5 text-xs font-semibold text-[var(--rc-text)]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s === "Semua" ? "Semua Status" : s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-sm font-bold text-[var(--rc-text)]">
                    {staff.role === "admin"
                      ? "Semua Tiket Masuk"
                      : "Tiket Anda & Antrean Baru"}
                  </h2>
                  <span className="text-xs font-mono text-[var(--rc-text-muted)] tabular-nums">
                    {tickets.length} tiket
                  </span>
                </div>

                {loadingTickets ? (
                  <div className="py-10 text-center text-xs text-[var(--rc-text-muted)]">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[var(--rc-primary)]" />
                    <p className="mt-2">Memuat daftar tiket...</p>
                  </div>
                ) : ticketsError ? (
                  <div
                    role="alert"
                    className="rounded-2xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] p-4 text-center text-xs text-[var(--rc-danger-text)] space-y-2"
                  >
                    <p className="font-semibold">{ticketsError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setLoadingTickets(true);
                        void fetchTicketsList();
                      }}
                      className="inline-flex min-h-9 items-center rounded-xl bg-[var(--rc-surface)] px-3 text-xs font-bold text-[var(--rc-text)]"
                    >
                      Coba Lagi
                    </button>
                  </div>
                ) : tickets.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[var(--rc-border)] p-6 text-center text-xs text-[var(--rc-text-muted)]">
                    Tidak ada laporan yang sesuai dengan filter saat ini.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {tickets.map((t) => {
                      const active = t.code === selectedCode;
                      return (
                        <button
                          key={t.code}
                          type="button"
                          onClick={() => setSelectedCode(t.code)}
                          className={`w-full text-left rounded-2xl border p-3.5 transition-colors ${
                            active
                              ? "border-[var(--rc-primary)] bg-[var(--rc-surface-tint)]/60"
                              : "border-[var(--rc-border)] bg-[var(--rc-bg)] hover:bg-[var(--rc-surface-tint)]/30"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[var(--rc-primary)] tabular-nums">
                              {t.code}
                            </span>
                            <StatusBadge status={t.status} />
                          </div>
                          <p className="mt-1.5 text-sm font-bold text-[var(--rc-text)]">
                            {t.studentName} • {t.studentClass}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--rc-text-muted)]">
                            {t.category} • {t.counselingMode}{" "}
                            {t.commMethod === "WhatsApp" ? "WA" : "Email"}
                            {!t.assignedTo ? " • Belum Ditugaskan" : ""}
                            {t.isDemo ? " • Simulasi" : ""}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-6">
                {!activeTicket ? (
                  <div className="py-12 text-center text-sm text-[var(--rc-text-muted)]">
                    Pilih salah satu tiket di sebelah kiri untuk melihat detail
                    dan mencatat tindak lanjut.
                  </div>
                ) : (
                  <TicketEditorForm
                    key={`${activeTicket.code}-${activeTicket.updatedAt}`}
                    ticket={activeTicket}
                    staff={staff}
                    counselors={counselors}
                    onSaved={fetchTicketsList}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "jadwal" && (
          <div className="mx-auto max-w-4xl space-y-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--rc-text)]">
                Jadwal Konseling Aktif
              </h1>
              <p className="text-sm text-[var(--rc-text-muted)]">
                Daftar sesi berstatus Dijadwalkan dan Sedang Ditangani.
              </p>
            </div>

            <div className="space-y-3">
              {tickets.filter(
                (t) =>
                  t.status === "Dijadwalkan" ||
                  t.status === "Sedang Ditangani"
              ).length === 0 ? (
                <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-8 text-center text-sm text-[var(--rc-text-muted)]">
                  Belum ada jadwal konseling aktif saat ini.
                </div>
              ) : (
                tickets
                  .filter(
                    (t) =>
                      t.status === "Dijadwalkan" ||
                      t.status === "Sedang Ditangani"
                  )
                  .map((t) => (
                    <div
                      key={t.code}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 sm:p-5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--rc-primary)]">
                            {t.code}
                          </span>
                          <StatusBadge status={t.status} />
                        </div>
                        <p className="text-sm font-bold text-[var(--rc-text)]">
                          {t.studentName} ({t.studentClass})
                        </p>
                        <p className="text-xs text-[var(--rc-text-muted)]">
                          Jadwal: {t.scheduledInfo || t.preferredTime} •{" "}
                          {t.counselingMode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCode(t.code);
                          setActiveTab("laporan");
                        }}
                        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--rc-surface-tint)] px-4 text-xs font-bold text-[var(--rc-primary)] hover:bg-[var(--rc-surface-tint-strong)]"
                      >
                        Buka Detail Tiket
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {activeTab === "rekap" && (
          <div className="mx-auto max-w-4xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--rc-text)]">
                  Rekap & Ekspor Data Konseling
                </h1>
                <p className="text-sm text-[var(--rc-text-muted)]">
                  Ringkasan per kategori masalah serta ekspor Excel (.xlsx) berisi
                  Nama Siswa, Kelas, Kategori, Masalah yang Dihadapi, dan Status
                  Penanganan.
                </p>
              </div>
              <a
                href="/api/staff/export"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Unduh Excel (.xlsx)</span>
              </a>
            </div>

            <div className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 sm:p-6 space-y-4">
              <h2 className="text-sm font-bold text-[var(--rc-text)]">
                Distribusi Kasus per Kategori Masalah
              </h2>
              <div className="space-y-3">
                {categoryStats.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[var(--rc-text)]">
                        {item.category}
                      </span>
                      <span className="font-mono text-[var(--rc-primary)] tabular-nums">
                        {item.count} kasus
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--rc-surface-tint)]">
                      <div
                        className="h-full rounded-full bg-[var(--rc-primary)]"
                        style={{
                          width: `${Math.round((item.count / maxCatCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "edukasi" && (
          <div className="mx-auto max-w-4xl space-y-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--rc-text)]">
                Kelola Artikel Edukasi & Tips (F-05)
              </h1>
              <p className="text-sm text-[var(--rc-text-muted)]">
                Artikel yang dipublikasikan langsung tampil di halaman Edukasi
                Portal Siswa.
              </p>
            </div>

            <form
              onSubmit={handleCreateArticle}
              className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 space-y-4"
            >
              <h2 className="text-sm font-bold text-[var(--rc-text)] flex items-center gap-2">
                <Plus className="h-4 w-4 text-[var(--rc-primary)]" />
                Tambah Materi Edukasi Baru
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="art-title"
                    className="block text-xs font-bold text-[var(--rc-text)]"
                  >
                    Judul Artikel
                  </label>
                  <input
                    id="art-title"
                    type="text"
                    required
                    value={newArtTitle}
                    onChange={(e) => setNewArtTitle(e.target.value)}
                    placeholder="Contoh: Tips Mengatur Waktu Belajar"
                    className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="art-cat"
                    className="block text-xs font-bold text-[var(--rc-text)]"
                  >
                    Kategori
                  </label>
                  <select
                    id="art-cat"
                    value={newArtCategory}
                    onChange={(e) =>
                      setNewArtCategory(e.target.value as ProblemCategory)
                    }
                    className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                  >
                    {PROBLEM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="art-summary"
                  className="block text-xs font-bold text-[var(--rc-text)]"
                >
                  Ringkasan Singkat (1 kalimat)
                </label>
                <input
                  id="art-summary"
                  type="text"
                  required
                  value={newArtSummary}
                  onChange={(e) => setNewArtSummary(e.target.value)}
                  placeholder="Ringkasan yang tampil di kartu edukasi..."
                  className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="art-body"
                  className="block text-xs font-bold text-[var(--rc-text)]"
                >
                  Isi Bacaan
                </label>
                <textarea
                  id="art-body"
                  rows={3}
                  required
                  value={newArtBody}
                  onChange={(e) => setNewArtBody(e.target.value)}
                  placeholder="Tuliskan penjelasan ramah dan praktis untuk siswa..."
                  className="mt-1 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingArticle}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)] disabled:opacity-60"
              >
                {savingArticle ? "Menerbitkan..." : "Publikasikan Artikel"}
              </button>
            </form>

            <div className="space-y-2.5">
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[var(--rc-primary)]">
                      {art.category}
                    </span>
                    <p className="text-sm font-bold text-[var(--rc-text)] truncate">
                      {art.title}
                    </p>
                    <p className="text-xs text-[var(--rc-text-muted)] truncate">
                      {art.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(art.id)}
                    aria-label={`Hapus artikel ${art.title}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] text-[var(--rc-danger-text)] hover:opacity-90"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "guru" && staff.role === "admin" && (
          <div className="mx-auto max-w-4xl space-y-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--rc-text)]">
                Kelola Guru BK & Nomor WhatsApp
              </h1>
              <p className="text-sm text-[var(--rc-text-muted)]">
                Tambahkan akun Guru BK baru beserta password login dan nomor
                WhatsApp untuk meneruskan (forward) pesan konseling.
              </p>
            </div>

            {guruMsg && (
              <div
                role={guruMsg.type === "err" ? "alert" : "status"}
                className={`rounded-2xl border p-3.5 text-xs sm:text-sm font-semibold ${
                  guruMsg.type === "err"
                    ? "border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] text-[var(--rc-danger-text)]"
                    : "border-[#6ee7b7] dark:border-[#047857] bg-[var(--rc-success-bg)] text-[var(--rc-success-text)]"
                }`}
              >
                {guruMsg.text}
              </div>
            )}

            <form
              onSubmit={handleCreateCounselor}
              className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 space-y-4"
            >
              <h2 className="text-sm font-bold text-[var(--rc-text)] flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[var(--rc-primary)]" />
                Tambah Guru BK Baru
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="guru-name"
                    className="block text-xs font-bold text-[var(--rc-text)]"
                  >
                    Nama Guru <span className="text-[var(--rc-danger-text)]">*</span>
                  </label>
                  <input
                    id="guru-name"
                    type="text"
                    required
                    minLength={2}
                    value={newGuruName}
                    onChange={(e) => setNewGuruName(e.target.value)}
                    placeholder="Contoh: Pak Andi, S.Pd"
                    className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="guru-password"
                    className="block text-xs font-bold text-[var(--rc-text)]"
                  >
                    Password Login <span className="text-[var(--rc-danger-text)]">*</span>
                  </label>
                  <input
                    id="guru-password"
                    type="password"
                    required
                    minLength={6}
                    value={newGuruPassword}
                    onChange={(e) => setNewGuruPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="guru-wa"
                    className="block text-xs font-bold text-[var(--rc-text)]"
                  >
                    Nomor WA Guru (Forwarding Chat){" "}
                    <span className="text-[var(--rc-danger-text)]">*</span>
                  </label>
                  <input
                    id="guru-wa"
                    type="tel"
                    required
                    value={newGuruWhatsapp}
                    onChange={(e) => setNewGuruWhatsapp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="guru-schedule"
                    className="block text-xs font-bold text-[var(--rc-text)]"
                  >
                    Jadwal Piket (Opsional)
                  </label>
                  <input
                    id="guru-schedule"
                    type="text"
                    value={newGuruSchedule}
                    onChange={(e) => setNewGuruSchedule(e.target.value)}
                    placeholder="Contoh: Senin & Rabu • 08.00 - 14.00"
                    className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingGuru}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)] disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{savingGuru ? "Menyimpan..." : "Simpan Akun Guru BK"}</span>
              </button>
            </form>

            <div className="space-y-2.5">
              {counselors.map((guru) => {
                const isEditing = editingGuruId === guru.id;
                return (
                  <div
                    key={guru.id}
                    className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[var(--rc-text)]">
                            {guru.name}
                          </p>
                          <span className="rounded-full bg-[var(--rc-surface-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--rc-primary)]">
                            {guru.roleLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--rc-text-muted)]">
                          WA Forwarding:{" "}
                          <span className="font-mono font-semibold text-[var(--rc-text)]">
                            +{guru.whatsapp}
                          </span>{" "}
                          • {guru.schedule}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingGuruId(null);
                            } else {
                              setEditingGuruId(guru.id);
                              setEditGuruWhatsapp(guru.whatsapp);
                              setEditGuruPassword("");
                            }
                          }}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-xs font-bold text-[var(--rc-text)] hover:bg-[var(--rc-surface-tint)]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isEditing ? "Batal" : "Ubah WA / Password"}</span>
                        </button>

                        {guru.role !== "admin" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteCounselor(guru.id, guru.name)
                            }
                            aria-label={`Hapus akun ${guru.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] text-[var(--rc-danger-text)] hover:opacity-90"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-t border-[var(--rc-border)] pt-3">
                        <input
                          type="tel"
                          aria-label="Nomor WhatsApp baru"
                          value={editGuruWhatsapp}
                          onChange={(e) => setEditGuruWhatsapp(e.target.value)}
                          placeholder="Nomor WA baru (08...)"
                          className="h-10 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-xs"
                        />
                        <input
                          type="password"
                          aria-label="Password baru opsional"
                          value={editGuruPassword}
                          onChange={(e) => setEditGuruPassword(e.target.value)}
                          placeholder="Password baru (opsional)"
                          className="h-10 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveGuruEdit(guru.id)}
                          className="h-10 rounded-xl bg-[var(--rc-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--rc-primary-hover)]"
                        >
                          Simpan Perubahan
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "offline" && staff.role === "admin" && (
          <div className="mx-auto max-w-3xl space-y-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--rc-text)]">Kelola Layanan Offline</h1>
              <p className="text-sm text-[var(--rc-text-muted)]">Informasi ini tampil di halaman Info BK untuk siswa.</p>
            </div>
            {offlineInfoMessage && (
              <p role={offlineInfoMessage.ok ? "status" : "alert"} className={`rounded-xl border p-3 text-sm font-semibold ${offlineInfoMessage.ok ? "border-[#6ee7b7] bg-[var(--rc-success-bg)] text-[var(--rc-success-text)]" : "border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] text-[var(--rc-danger-text)]"}`}>
                {offlineInfoMessage.text}
              </p>
            )}
            <form onSubmit={handleSaveOfflineInfo} className="space-y-4 rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5">
              <div>
                <label htmlFor="offline-room" className="block text-xs font-bold text-[var(--rc-text)]">Lokasi Ruang BK</label>
                <input id="offline-room" required maxLength={200} value={offlineInfo.roomLocation} onChange={(e) => setOfflineInfo({ ...offlineInfo, roomLocation: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="offline-boxes" className="block text-xs font-bold text-[var(--rc-text)]">Lokasi Kotak Curhat Fisik</label>
                <p className="mt-1 text-xs text-[var(--rc-text-muted)]">Satu lokasi per baris, maksimal 10 lokasi.</p>
                <textarea id="offline-boxes" required rows={4} value={offlineInfo.dropBoxLocations.join("\n")} onChange={(e) => setOfflineInfo({ ...offlineInfo, dropBoxLocations: e.target.value.split("\n") })} className="mt-1 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3 text-sm" />
              </div>
              <div>
                <label htmlFor="offline-note" className="block text-xs font-bold text-[var(--rc-text)]">Petunjuk Layanan Offline</label>
                <textarea id="offline-note" required maxLength={1000} rows={4} value={offlineInfo.offlineNote} onChange={(e) => setOfflineInfo({ ...offlineInfo, offlineNote: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3 text-sm" />
              </div>
              <button type="submit" disabled={savingOfflineInfo} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)] disabled:opacity-60">
                {savingOfflineInfo ? "Menyimpan..." : "Simpan Informasi Offline"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
