import crypto from "node:crypto";
import { SCHOOL_BK_INFO } from "./seed";
import { getSupabaseAdmin } from "./supabase";
import {
  CommMethod,
  CounselingMode,
  Counselor,
  EducationArticle,
  ProblemCategory,
  PublicTicketStatus,
  SchoolBkInfo,
  StaffRole,
  StoredCounselor,
  Ticket,
  TicketStatus,
  TimelineEvent,
} from "./types";

interface CounselorRow {
  id: string;
  name: string;
  role: StaffRole;
  role_label: string;
  schedule: string;
  whatsapp: string;
  email: string;
  room: string;
  is_custom: boolean;
  password_hash: string | null;
}

interface TicketRow {
  code: string;
  student_name: string;
  student_class: string;
  category: ProblemCategory;
  story: string;
  counseling_mode: CounselingMode;
  comm_method: CommMethod;
  contact_info: string;
  preferred_time: string;
  status: TicketStatus;
  assigned_to: string | null;
  scheduled_info: string | null;
  internal_notes: string;
  timeline: TimelineEvent[] | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

interface ArticleRow {
  id: string;
  slug: string;
  category: ProblemCategory;
  title: string;
  summary: string;
  read_time: string;
  steps: string[] | null;
  body: string;
  published: boolean;
  updated_at: string;
}

interface SchoolBkInfoRow {
  id: string;
  room_location: string;
  drop_box_locations: string[] | null;
  offline_note: string;
  services: SchoolBkInfo["services"] | null;
  emergency_contacts: SchoolBkInfo["emergencyContacts"] | null;
}

function mapCounselorRow(row: CounselorRow): StoredCounselor {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    roleLabel: row.role_label,
    schedule: row.schedule,
    whatsapp: row.whatsapp,
    email: row.email,
    room: row.room,
    isCustom: row.is_custom,
    passwordHash: row.password_hash ?? undefined,
  };
}

function mapTicketRow(row: TicketRow): Ticket {
  return {
    code: row.code,
    studentName: row.student_name,
    studentClass: row.student_class,
    category: row.category,
    story: row.story,
    counselingMode: row.counseling_mode,
    commMethod: row.comm_method,
    contactInfo: row.contact_info,
    preferredTime: row.preferred_time,
    status: row.status,
    assignedTo: row.assigned_to,
    scheduledInfo: row.scheduled_info,
    internalNotes: row.internal_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
    isDemo: row.is_demo,
  };
}

function mapArticleRow(row: ArticleRow): EducationArticle {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    title: row.title,
    summary: row.summary,
    readTime: row.read_time,
    steps: Array.isArray(row.steps) ? row.steps : [],
    body: row.body,
    published: row.published,
    updatedAt: row.updated_at,
  };
}

function mapSchoolBkInfoRow(row: SchoolBkInfoRow): SchoolBkInfo {
  return {
    roomLocation: row.room_location,
    dropBoxLocations: Array.isArray(row.drop_box_locations)
      ? row.drop_box_locations
      : SCHOOL_BK_INFO.dropBoxLocations,
    offlineNote: row.offline_note,
    services: Array.isArray(row.services) ? row.services : SCHOOL_BK_INFO.services,
    emergencyContacts: Array.isArray(row.emergency_contacts)
      ? row.emergency_contacts
      : SCHOOL_BK_INFO.emergencyContacts,
  };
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
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("counselors")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Gagal memuat data konselor: ${error.message}`);
  }
  return ((data ?? []) as CounselorRow[]).map((row) =>
    sanitizeCounselor(mapCounselorRow(row))
  );
}

export async function getSchoolBkInfo(): Promise<SchoolBkInfo> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("school_bk_info")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat info layanan BK: ${error.message}`);
  }
  if (!data) {
    return structuredClone(SCHOOL_BK_INFO);
  }
  return mapSchoolBkInfoRow(data as SchoolBkInfoRow);
}

export async function updateOfflineInfo(
  patch: Pick<SchoolBkInfo, "roomLocation" | "dropBoxLocations" | "offlineNote">
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const current = await getSchoolBkInfo();
  const { error } = await supabase.from("school_bk_info").upsert(
    {
      id: "default",
      room_location: patch.roomLocation,
      drop_box_locations: patch.dropBoxLocations,
      offline_note: patch.offlineNote,
      services: current.services,
      emergency_contacts: current.emergencyContacts,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Gagal menyimpan info layanan offline: ${error.message}`);
  }
}

export async function getStoredCounselorById(
  id: string | null
): Promise<StoredCounselor | undefined> {
  if (!id) return undefined;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("counselors")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat konselor: ${error.message}`);
  }
  return data ? mapCounselorRow(data as CounselorRow) : undefined;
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
  const supabase = getSupabaseAdmin();
  const baseSlug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 28);
  let id = baseSlug || "guru-bk";

  const { data: existing, error: listErr } = await supabase
    .from("counselors")
    .select("id");
  if (listErr) {
    throw new Error(`Gagal memeriksa ID konselor: ${listErr.message}`);
  }
  const existingIds = new Set(
    ((existing ?? []) as { id: string }[]).map((c) => c.id)
  );
  while (existingIds.has(id)) {
    id = `${baseSlug || "guru-bk"}-${crypto.randomBytes(4).toString("hex")}`;
  }

  const rowToInsert: CounselorRow = {
    id,
    name: input.name.trim(),
    role: "konselor",
    role_label: "Konselor BK",
    schedule:
      input.schedule?.trim() || "Senin - Jumat • Sesuai Jadwal Konseling",
    whatsapp: normalizeWhatsappNumber(input.whatsapp),
    email: `${id}@sekolah.example.id`,
    room: input.room?.trim() || "Ruang Konseling BK (Gedung Utama Lt. 1)",
    is_custom: true,
    password_hash: hashPassword(input.password),
  };

  const { data, error } = await supabase
    .from("counselors")
    .insert(rowToInsert)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Gagal membuat akun konselor: ${error.message}`);
  }
  return sanitizeCounselor(mapCounselorRow(data as CounselorRow));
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
  const current = await getStoredCounselorById(id);
  if (!current) return undefined;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("counselors")
    .update({
      name: patch.name?.trim() || current.name,
      whatsapp: patch.whatsapp
        ? normalizeWhatsappNumber(patch.whatsapp)
        : current.whatsapp,
      schedule: patch.schedule?.trim() || current.schedule,
      room: patch.room?.trim() || current.room,
      password_hash: patch.password
        ? hashPassword(patch.password)
        : (current.passwordHash ?? null),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Gagal memperbarui konselor: ${error.message}`);
  }
  return sanitizeCounselor(mapCounselorRow(data as CounselorRow));
}

export async function deleteCounselor(id: string): Promise<boolean> {
  const target = await getStoredCounselorById(id);
  if (!target || target.role === "admin") return false;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("counselors").delete().eq("id", id);
  if (error) {
    throw new Error(`Gagal menghapus konselor: ${error.message}`);
  }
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
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tickets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat daftar tiket: ${error.message}`);
  }
  return ((data ?? []) as TicketRow[]).map(mapTicketRow);
}

export async function getTicketByCode(
  code: string
): Promise<Ticket | undefined> {
  const normalized = code.trim().toUpperCase();
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tickets")
    .select("*")
    .eq("code", normalized)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat tiket: ${error.message}`);
  }
  return data ? mapTicketRow(data as TicketRow) : undefined;
}

export async function getPublicTicketByCode(
  code: string
): Promise<PublicTicketStatus | undefined> {
  const ticket = await getTicketByCode(code);
  if (!ticket) return undefined;

  const counselor = ticket.assignedTo
    ? await getCounselorById(ticket.assignedTo)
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
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();
  const initialTimeline: TimelineEvent[] = [
    {
      status: "Baru Masuk",
      note: `Laporan diterima sistem • ${formatShortWib(now)}`,
      at: now,
    },
  ];

  for (let attempt = 0; attempt < 15; attempt++) {
    const code =
      attempt < 10
        ? `RC-${crypto.randomInt(1000, 10000)}`
        : `RC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const { data, error } = await supabase
      .from("tickets")
      .insert({
        code,
        student_name: input.studentName.trim(),
        student_class: input.studentClass.trim(),
        category: input.category,
        story: input.story.trim(),
        counseling_mode: input.counselingMode,
        comm_method: input.commMethod,
        contact_info: input.contactInfo.trim(),
        preferred_time: input.preferredTime.trim(),
        status: "Baru Masuk",
        assigned_to: null,
        scheduled_info: null,
        internal_notes: "",
        timeline: initialTimeline,
        is_demo: false,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();

    if (!error && data) {
      return mapTicketRow(data as TicketRow);
    }

    // Retry only on primary-key collision (PostgreSQL unique_violation 23505)
    if (error && error.code === "23505") {
      continue;
    }

    throw new Error(`Gagal membuat tiket: ${error?.message ?? "Unknown error"}`);
  }

  throw new Error("Gagal menghasilkan kode tiket unik. Silakan coba lagi.");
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
  const current = await getTicketByCode(code);
  if (!current) return undefined;

  const now = new Date().toISOString();
  const nextStatus = patch.status ?? current.status;
  const nextAssigned =
    patch.assignedTo !== undefined ? patch.assignedTo : current.assignedTo;

  const counselor = nextAssigned
    ? await getCounselorById(nextAssigned)
    : undefined;
  if (nextAssigned !== null && !counselor) {
    throw new Error("Assigned counselor does not exist.");
  }

  const nextSchedule =
    patch.scheduledInfo !== undefined
      ? patch.scheduledInfo
      : current.scheduledInfo;
  const nextNotes =
    patch.internalNotes !== undefined
      ? patch.internalNotes
      : current.internalNotes;

  const timeline = [...current.timeline];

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

    const existingIdx = timeline.findIndex(
      (item) => item.status === nextStatus
    );
    if (existingIdx !== -1 && nextStatus === current.status) {
      timeline[existingIdx] = { status: nextStatus, note, at: now };
    } else {
      timeline.push({ status: nextStatus, note, at: now });
    }
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tickets")
    .update({
      status: nextStatus,
      assigned_to: nextAssigned,
      scheduled_info: nextSchedule,
      internal_notes: nextNotes,
      updated_at: now,
      timeline,
    })
    .eq("code", current.code)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Gagal memperbarui tiket: ${error.message}`);
  }
  return mapTicketRow(data as TicketRow);
}

export async function listArticles(
  includeUnpublished = false
): Promise<EducationArticle[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("articles")
    .select("*")
    .order("updated_at", { ascending: false });

  if (!includeUnpublished) {
    query = query.eq("published", true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Gagal memuat artikel: ${error.message}`);
  }
  return ((data ?? []) as ArticleRow[]).map(mapArticleRow);
}

export async function createOrUpdateArticle(
  article: Omit<EducationArticle, "id" | "slug" | "updatedAt"> & {
    id?: string;
  }
): Promise<EducationArticle> {
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();
  const slugBase = article.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  const cleanSteps = article.steps.filter((s) => s.trim().length > 0);

  if (article.id) {
    const { data: existing, error: findErr } = await supabase
      .from("articles")
      .select("id, slug")
      .eq("id", article.id)
      .maybeSingle();

    if (findErr) {
      throw new Error(`Gagal memeriksa artikel: ${findErr.message}`);
    }

    if (existing) {
      const { data, error } = await supabase
        .from("articles")
        .update({
          slug: slugBase || (existing as { slug: string }).slug,
          category: article.category,
          title: article.title.trim(),
          summary: article.summary.trim(),
          read_time: article.readTime.trim() || "3 menit baca",
          steps: cleanSteps,
          body: article.body.trim(),
          published: article.published,
          updated_at: now,
        })
        .eq("id", article.id)
        .select("*")
        .single();

      if (error) {
        throw new Error(`Gagal memperbarui artikel: ${error.message}`);
      }
      return mapArticleRow(data as ArticleRow);
    }
  }

  const id = `art-${Date.now().toString(36)}`;
  const { data, error } = await supabase
    .from("articles")
    .insert({
      id,
      slug: slugBase || `artikel-${Date.now().toString(36)}`,
      category: article.category,
      title: article.title.trim(),
      summary: article.summary.trim(),
      read_time: article.readTime.trim() || "3 menit baca",
      steps: cleanSteps,
      body: article.body.trim(),
      published: article.published,
      updated_at: now,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Gagal membuat artikel: ${error.message}`);
  }
  return mapArticleRow(data as ArticleRow);
}

export async function deleteArticle(id: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("articles")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Gagal menghapus artikel: ${error.message}`);
  }
  return Array.isArray(data) && data.length > 0;
}
