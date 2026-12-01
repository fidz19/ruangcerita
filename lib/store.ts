import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { get as getBlob, put as putBlob } from "@vercel/blob";
import { COUNSELORS, INITIAL_ARTICLES, INITIAL_TICKETS } from "./seed";
import {
  CommMethod,
  CounselingMode,
  Counselor,
  EducationArticle,
  ProblemCategory,
  PublicTicketStatus,
  StoredCounselor,
  Ticket,
  TicketStatus,
} from "./types";

interface StoreState {
  tickets: Ticket[];
  articles: EducationArticle[];
  counselors: StoredCounselor[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "ruangcerita-data")
  : path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "ruangcerita.json");
const BLOB_PATH = "ruangcerita-state.json";

let memoryFallback: StoreState | null = null;

function hasBlobConfig(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN)
  );
}

function createInitialState(): StoreState {
  return {
    tickets: structuredClone(INITIAL_TICKETS),
    articles: structuredClone(INITIAL_ARTICLES),
    counselors: structuredClone(COUNSELORS),
  };
}

function normalizeLoadedState(raw: Partial<StoreState>): StoreState {
  return {
    tickets: Array.isArray(raw.tickets)
      ? raw.tickets
      : structuredClone(INITIAL_TICKETS),
    articles: Array.isArray(raw.articles)
      ? raw.articles
      : structuredClone(INITIAL_ARTICLES),
    counselors: Array.isArray(raw.counselors)
      ? raw.counselors
      : structuredClone(COUNSELORS),
  };
}

async function readState(): Promise<StoreState> {
  if (hasBlobConfig()) {
    try {
      const result = await getBlob(BLOB_PATH, {
        access: "private",
        useCache: false,
      });
      if (result && result.statusCode === 200 && result.stream) {
        const rawText = await new Response(result.stream).text();
        const parsed = JSON.parse(rawText) as Partial<StoreState>;
        if (parsed && typeof parsed === "object") {
          memoryFallback = normalizeLoadedState(parsed);
          return memoryFallback;
        }
      }
      const initial = createInitialState();
      await writeState(initial);
      return initial;
    } catch {
      // Fall through to local/memory fallback if Blob call fails temporarily
    }
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed: unknown = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      if (
        parsed &&
        typeof parsed === "object" &&
        Array.isArray((parsed as StoreState).tickets) &&
        Array.isArray((parsed as StoreState).articles)
      ) {
        memoryFallback = normalizeLoadedState(parsed as Partial<StoreState>);
        return memoryFallback;
      }
    }
  } catch {
    // Fall back to in-memory seed if filesystem read fails
  }

  if (!memoryFallback) {
    memoryFallback = createInitialState();
    await writeState(memoryFallback);
  }
  return memoryFallback;
}

async function writeState(state: StoreState): Promise<void> {
  memoryFallback = state;

  if (hasBlobConfig()) {
    try {
      await putBlob(BLOB_PATH, JSON.stringify(state, null, 2), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
      return;
    } catch {
      // Fall back to local disk if Blob write fails
    }
  }

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const temporaryFile = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(temporaryFile, DATA_FILE);
  } catch {
    // Keep memoryFallback updated on read-only filesystems
  }
}

export function sanitizeCounselor(c: StoredCounselor): Counselor {
  const { passwordHash: _ignored, ...safe } = c;
  void _ignored;
  return safe;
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

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 32);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export async function listCounselors(): Promise<Counselor[]> {
  const state = await readState();
  return state.counselors.map(sanitizeCounselor);
}

export async function getStoredCounselorById(
  id: string | null
): Promise<StoredCounselor | undefined> {
  if (!id) return undefined;
  const state = await readState();
  return state.counselors.find((c) => c.id === id);
}

export async function getCounselorById(
  id: string | null
): Promise<Counselor | undefined> {
  const found = await getStoredCounselorById(id);
  return found ? sanitizeCounselor(found) : undefined;
}

export interface CreateCounselorInput {
  name: string;
  password: string;
  whatsapp: string;
  schedule?: string;
  room?: string;
}

export async function createCounselor(
  input: CreateCounselorInput
): Promise<Counselor> {
  const state = await readState();
  const baseSlug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 28);
  let id = baseSlug || "guru-bk";
  const existingIds = new Set(state.counselors.map((c) => c.id));
  if (existingIds.has(id)) {
    id = `${id}-${crypto.randomInt(100, 999)}`;
  }

  const created: StoredCounselor = {
    id,
    name: input.name.trim(),
    role: "konselor",
    roleLabel: "Konselor BK",
    schedule:
      input.schedule?.trim() || "Senin - Jumat • Sesuai Jadwal Konseling",
    whatsapp: normalizeWhatsappNumber(input.whatsapp),
    email: `${id}@sekolah.example.id`,
    room: input.room?.trim() || "Ruang Konseling BK (Gedung Utama Lt. 1)",
    isCustom: true,
    passwordHash: hashPassword(input.password),
  };

  state.counselors.push(created);
  await writeState(state);
  return sanitizeCounselor(created);
}

export interface UpdateCounselorInput {
  name?: string;
  password?: string;
  whatsapp?: string;
  schedule?: string;
  room?: string;
}

export async function updateCounselor(
  id: string,
  patch: UpdateCounselorInput
): Promise<Counselor | undefined> {
  const state = await readState();
  const idx = state.counselors.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;

  const current = state.counselors[idx];
  const updated: StoredCounselor = {
    ...current,
    name: patch.name?.trim() || current.name,
    whatsapp: patch.whatsapp
      ? normalizeWhatsappNumber(patch.whatsapp)
      : current.whatsapp,
    schedule: patch.schedule?.trim() || current.schedule,
    room: patch.room?.trim() || current.room,
    passwordHash: patch.password
      ? hashPassword(patch.password)
      : current.passwordHash,
  };

  state.counselors[idx] = updated;
  await writeState(state);
  return sanitizeCounselor(updated);
}

export async function deleteCounselor(id: string): Promise<boolean> {
  const state = await readState();
  const target = state.counselors.find((c) => c.id === id);
  if (!target || target.role === "admin") return false;

  state.counselors = state.counselors.filter((c) => c.id !== id);
  state.tickets = state.tickets.map((t) =>
    t.assignedTo === id ? { ...t, assignedTo: null } : t
  );
  await writeState(state);
  return true;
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

export async function listTickets(): Promise<Ticket[]> {
  const state = await readState();
  return [...state.tickets].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getTicketByCode(
  code: string
): Promise<Ticket | undefined> {
  const normalized = code.trim().toUpperCase();
  const state = await readState();
  return state.tickets.find((t) => t.code.toUpperCase() === normalized);
}

export async function getPublicTicketByCode(
  code: string
): Promise<PublicTicketStatus | undefined> {
  const state = await readState();
  const normalized = code.trim().toUpperCase();
  const ticket = state.tickets.find(
    (t) => t.code.toUpperCase() === normalized
  );
  if (!ticket) return undefined;

  const counselor = ticket.assignedTo
    ? state.counselors.find((c) => c.id === ticket.assignedTo)
    : undefined;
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

export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const state = await readState();
  const existingCodes = new Set(state.tickets.map((t) => t.code.toUpperCase()));
  let code = "";
  for (let i = 0; i < 30; i++) {
    const num = crypto.randomInt(1000, 10000);
    const candidate = `RC-${num}`;
    if (!existingCodes.has(candidate)) {
      code = candidate;
      break;
    }
  }
  if (!code) {
    code = `RC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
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
  await writeState(state);
  return ticket;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  assignedTo?: string | null;
  scheduledInfo?: string | null;
  internalNotes?: string;
}

export async function updateTicket(
  code: string,
  patch: UpdateTicketInput
): Promise<Ticket | undefined> {
  const state = await readState();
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
  const counselor = nextAssigned
    ? state.counselors.find((c) => c.id === nextAssigned)
    : undefined;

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
  await writeState(state);
  return updated;
}

export async function listArticles(
  includeUnpublished = false
): Promise<EducationArticle[]> {
  const state = await readState();
  return state.articles.filter((a) => includeUnpublished || a.published);
}

export async function createOrUpdateArticle(
  article: Omit<EducationArticle, "id" | "slug" | "updatedAt"> & {
    id?: string;
  }
): Promise<EducationArticle> {
  const state = await readState();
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
      await writeState(state);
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
  await writeState(state);
  return created;
}

export async function deleteArticle(id: string): Promise<boolean> {
  const state = await readState();
  const next = state.articles.filter((a) => a.id !== id);
  if (next.length === state.articles.length) return false;
  state.articles = next;
  await writeState(state);
  return true;
}
