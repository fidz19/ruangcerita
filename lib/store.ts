import fs from "node:fs";
import path from "node:path";
import { COUNSELORS, INITIAL_ARTICLES, INITIAL_TICKETS } from "./seed";
import {
  CommMethod,
  CounselingMode,
  Counselor,
  EducationArticle,
  ProblemCategory,
  PublicTicketStatus,
  Ticket,
  TicketStatus,
} from "./types";

interface StoreState {
  tickets: Ticket[];
  articles: EducationArticle[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "ruangcerita.json");

let memoryFallback: StoreState | null = null;

function createInitialState(): StoreState {
  return {
    tickets: structuredClone(INITIAL_TICKETS),
    articles: structuredClone(INITIAL_ARTICLES),
  };
}

function readState(): StoreState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as StoreState;
      if (Array.isArray(parsed.tickets) && Array.isArray(parsed.articles)) {
        memoryFallback = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to memory store if filesystem is unavailable
  }

  if (!memoryFallback) {
    memoryFallback = createInitialState();
    writeState(memoryFallback);
  }
  return memoryFallback;
}

function writeState(state: StoreState): void {
  memoryFallback = state;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Keep memoryFallback updated on read-only environments
  }
}

export function getCounselorById(id: string | null): Counselor | undefined {
  if (!id) return undefined;
  return COUNSELORS.find((c) => c.id === id);
}

export function formatShortWib(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date);
  } catch {
    return isoString;
  }
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("62")) {
    return digits;
  }
  return digits;
}

export function buildWhatsAppLink(phone: string, text: string): string {
  const normalized = normalizeWhatsappNumber(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function listTickets(): Ticket[] {
  const state = readState();
  return [...state.tickets].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getTicketByCode(code: string): Ticket | undefined {
  const normalized = code.trim().toUpperCase();
  return readState().tickets.find((t) => t.code.toUpperCase() === normalized);
}

export function getPublicTicketByCode(
  code: string
): PublicTicketStatus | undefined {
  const ticket = getTicketByCode(code);
  if (!ticket) return undefined;

  const counselor = getCounselorById(ticket.assignedTo);
  return {
    code: ticket.code,
    category: ticket.category,
    counselingMode: ticket.counselingMode,
    commMethod: ticket.commMethod,
    status: ticket.status,
    counselorName: counselor ? counselor.name : null,
    counselorWhatsapp: counselor ? counselor.whatsapp : null,
    scheduledInfo: ticket.scheduledInfo,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    timeline: ticket.timeline,
    isDemo: ticket.isDemo,
  };
}

export interface CreateTicketInput {
  studentName: string;
  studentClass: string;
  category: ProblemCategory;
  story: string;
  counselingMode: CounselingMode;
  commMethod: CommMethod;
  contactInfo: string;
  preferredTime: string;
}

export function createTicket(input: CreateTicketInput): Ticket {
  const state = readState();
  const existingCodes = new Set(state.tickets.map((t) => t.code));
  let code = "";
  for (let i = 0; i < 20; i++) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `RCD-2026-${suffix}`;
    if (!existingCodes.has(candidate)) {
      code = candidate;
      break;
    }
  }
  if (!code) {
    code = `RCD-2026-${Date.now().toString().slice(-4)}`;
  }

  const now = new Date().toISOString();
  const ticket: Ticket = {
    code,
    studentName: input.studentName.trim(),
    studentClass: input.studentClass.trim(),
    category: input.category,
    story: input.story.trim(),
    counselingMode: input.counselingMode,
    commMethod: input.commMethod,
    contactInfo: input.contactInfo.trim(),
    preferredTime: input.preferredTime.trim(),
    status: "Baru Masuk",
    assignedTo: null,
    scheduledInfo: null,
    internalNotes: "",
    createdAt: now,
    updatedAt: now,
    isDemo: false,
    timeline: [
      {
        status: "Baru Masuk",
        note: `Laporan diterima sistem • ${formatShortWib(now)}`,
        at: now,
      },
    ],
  };

  state.tickets.unshift(ticket);
  writeState(state);
  return ticket;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  assignedTo?: string | null;
  scheduledInfo?: string | null;
  internalNotes?: string;
}

export function updateTicket(
  code: string,
  patch: UpdateTicketInput
): Ticket | undefined {
  const state = readState();
  const idx = state.tickets.findIndex(
    (t) => t.code.toUpperCase() === code.trim().toUpperCase()
  );
  if (idx === -1) return undefined;

  const current = state.tickets[idx];
  const now = new Date().toISOString();
  const nextStatus = patch.status ?? current.status;
  const nextAssigned =
    patch.assignedTo !== undefined ? patch.assignedTo : current.assignedTo;
  const nextSchedule =
    patch.scheduledInfo !== undefined
      ? patch.scheduledInfo
      : current.scheduledInfo;
  const nextNotes =
    patch.internalNotes !== undefined
      ? patch.internalNotes
      : current.internalNotes;

  const timeline = [...current.timeline];
  const counselor = getCounselorById(nextAssigned);

  if (nextStatus !== current.status || nextAssigned !== current.assignedTo) {
    let note = `Status diperbarui ke ${nextStatus} • ${formatShortWib(now)}`;
    if (nextStatus === "Dijadwalkan" && counselor) {
      note = `Ditugaskan ke ${counselor.name} • ${formatShortWib(now)}`;
    } else if (nextStatus === "Sedang Ditangani") {
      note = `Sesi konseling dimulai${counselor ? ` bersama ${counselor.name}` : ""} • ${formatShortWib(now)}`;
    } else if (nextStatus === "Selesai") {
      note = `Sesi selesai & tindak lanjut dicatat • ${formatShortWib(now)}`;
    } else if (nextAssigned !== current.assignedTo && counselor) {
      note = `Ditugaskan ke ${counselor.name} • ${formatShortWib(now)}`;
    }

    const existingIdx = timeline.findIndex((item) => item.status === nextStatus);
    if (existingIdx !== -1 && nextStatus === current.status) {
      timeline[existingIdx] = { status: nextStatus, note, at: now };
    } else {
      timeline.push({ status: nextStatus, note, at: now });
    }
  }

  const updated: Ticket = {
    ...current,
    status: nextStatus,
    assignedTo: nextAssigned,
    scheduledInfo: nextSchedule,
    internalNotes: nextNotes,
    updatedAt: now,
    timeline,
  };

  state.tickets[idx] = updated;
  writeState(state);
  return updated;
}

export function listArticles(includeUnpublished = false): EducationArticle[] {
  const state = readState();
  return state.articles.filter((a) => includeUnpublished || a.published);
}

export function createOrUpdateArticle(
  article: Omit<EducationArticle, "id" | "slug" | "updatedAt"> & {
    id?: string;
  }
): EducationArticle {
  const state = readState();
  const now = new Date().toISOString();
  const slugBase = article.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  if (article.id) {
    const idx = state.articles.findIndex((a) => a.id === article.id);
    if (idx !== -1) {
      const updated: EducationArticle = {
        ...state.articles[idx],
        ...article,
        id: article.id,
        slug: slugBase || state.articles[idx].slug,
        updatedAt: now,
      };
      state.articles[idx] = updated;
      writeState(state);
      return updated;
    }
  }

  const created: EducationArticle = {
    id: `art-${Date.now().toString(36)}`,
    slug: slugBase || `artikel-${Date.now().toString(36)}`,
    category: article.category,
    title: article.title.trim(),
    summary: article.summary.trim(),
    readTime: article.readTime.trim() || "3 menit baca",
    steps: article.steps.filter((s) => s.trim().length > 0),
    body: article.body.trim(),
    published: article.published,
    updatedAt: now,
  };

  state.articles.unshift(created);
  writeState(state);
  return created;
}

export function deleteArticle(id: string): boolean {
  const state = readState();
  const next = state.articles.filter((a) => a.id !== id);
  if (next.length === state.articles.length) return false;
  state.articles = next;
  writeState(state);
  return true;
}
