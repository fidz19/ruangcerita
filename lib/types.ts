export const PROBLEM_CATEGORIES = [
  "Masalah Pribadi",
  "Sosial",
  "Belajar",
  "Karir",
] as const;

export type ProblemCategory = (typeof PROBLEM_CATEGORIES)[number];

export type CounselingMode = "Online" | "Offline";

export type CommMethod = "WhatsApp" | "Email";

export type TicketStatus =
  | "Baru Masuk"
  | "Dijadwalkan"
  | "Sedang Ditangani"
  | "Selesai";

export type StaffRole = "konselor" | "admin";

export interface Counselor {
  id: string;
  name: string;
  role: StaffRole;
  roleLabel: string;
  schedule: string;
  whatsapp: string;
  email: string;
  room: string;
  isCustom?: boolean;
}

export interface StoredCounselor extends Counselor {
  passwordHash?: string;
}

export interface TimelineEvent {
  status: TicketStatus;
  note: string;
  at: string;
}

export interface Ticket {
  code: string;
  studentName: string;
  studentClass: string;
  category: ProblemCategory;
  story: string;
  counselingMode: CounselingMode;
  commMethod: CommMethod;
  contactInfo: string;
  preferredTime: string;
  status: TicketStatus;
  assignedTo: string | null;
  scheduledInfo: string | null;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEvent[];
  isDemo?: boolean;
}

/** Public view returned to students checking ticket status (never exposes internalNotes or raw story) */
export interface PublicTicketStatus {
  code: string;
  category: ProblemCategory;
  counselingMode: CounselingMode;
  commMethod: CommMethod;
  status: TicketStatus;
  counselorName: string | null;
  counselorWhatsapp: string | null;
  scheduledInfo: string | null;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEvent[];
  isDemo?: boolean;
}

export interface EducationArticle {
  id: string;
  slug: string;
  category: ProblemCategory;
  title: string;
  summary: string;
  readTime: string;
  steps: string[];
  body: string;
  published: boolean;
  updatedAt: string;
}

export interface SchoolBkInfo {
  roomLocation: string;
  dropBoxLocations: string[];
  offlineNote: string;
  services: { title: string; description: string }[];
  emergencyContacts: { label: string; detail: string; actionHref?: string }[];
}
