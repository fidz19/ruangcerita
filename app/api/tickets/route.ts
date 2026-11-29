import { NextResponse } from "next/server";
import { createTicket } from "@/lib/store";
import { CommMethod, CounselingMode, ProblemCategory } from "@/lib/types";

const VALID_CATEGORIES: ProblemCategory[] = [
  "Belajar",
  "Pertemanan",
  "Keluarga",
  "Pengembangan Diri",
  "Lainnya",
];
const VALID_MODES: CounselingMode[] = ["Online", "Offline"];
const VALID_METHODS: CommMethod[] = ["WhatsApp", "Email"];
const MAX_BODY_BYTES = 16 * 1024;
const submissionWindows = new Map<
  string,
  { startedAt: number; count: number }
>();
let lastRateLimitCleanup = 0;

// shortcut: trusts client IP headers from the single reverse proxy; use a shared limiter when scaling out.
function isRateLimited(request: Request): boolean {
  const now = Date.now();
  if (now - lastRateLimitCleanup >= 60_000) {
    for (const [ip, window] of submissionWindows) {
      if (now - window.startedAt >= 60_000) submissionWindows.delete(ip);
    }
    lastRateLimitCleanup = now;
  }

  const ip =
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown";
  let window = submissionWindows.get(ip);
  if (!window || now - window.startedAt >= 60_000) {
    if (!window && submissionWindows.size >= 5_000) return true;
    window = { startedAt: now, count: 0 };
    submissionWindows.set(ip, window);
  }
  if (window.count >= 120) return true;
  window.count++;
  return false;
}

async function readJson(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing request body.");

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError("Request body is too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function POST(request: Request) {
  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: "Terlalu banyak pengiriman. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof RangeError
            ? "Ukuran formulir terlalu besar."
            : "Isi formulir tidak valid.",
      },
      { status: error instanceof RangeError ? 413 : 400 }
    );
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Isi formulir tidak valid." },
      { status: 400 }
    );
  }

  try {
    const fields = body as Record<string, unknown>;
    const studentName =
      typeof fields.studentName === "string" ? fields.studentName.trim() : "";
    const studentClass =
      typeof fields.studentClass === "string"
        ? fields.studentClass.trim()
        : "";
    const category = fields.category as ProblemCategory;
    const story = typeof fields.story === "string" ? fields.story.trim() : "";
    const counselingMode = fields.counselingMode as CounselingMode;
    const commMethod = fields.commMethod as CommMethod;
    const contactInfo =
      typeof fields.contactInfo === "string" ? fields.contactInfo.trim() : "";
    const preferredTime =
      typeof fields.preferredTime === "string"
        ? fields.preferredTime.trim()
        : "";

    if (studentName.length < 2 || studentName.length > 100) {
      return NextResponse.json(
        { error: "Nama lengkap harus 2 sampai 100 karakter." },
        { status: 400 }
      );
    }
    if (!studentClass) {
      return NextResponse.json(
        { error: "Kelas wajib diisi." },
        { status: 400 }
      );
    }
    if (studentClass.length > 40) {
      return NextResponse.json(
        { error: "Kelas maksimal 40 karakter." },
        { status: 400 }
      );
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: "Kategori masalah tidak valid." },
        { status: 400 }
      );
    }
    if (story.length < 10 || story.length > 3000) {
      return NextResponse.json(
        { error: "Ringkasan cerita harus 10 sampai 3000 karakter." },
        { status: 400 }
      );
    }
    if (!VALID_MODES.includes(counselingMode)) {
      return NextResponse.json(
        { error: "Pilihan konseling tidak valid." },
        { status: 400 }
      );
    }
    if (!VALID_METHODS.includes(commMethod)) {
      return NextResponse.json(
        { error: "Metode komunikasi tidak valid." },
        { status: 400 }
      );
    }
    if (contactInfo.length < 5) {
      return NextResponse.json(
        {
          error:
            commMethod === "WhatsApp"
              ? "Nomor WhatsApp aktif wajib diisi agar Guru BK bisa menghubungimu."
              : "Alamat email aktif wajib diisi agar Guru BK bisa menghubungimu.",
        },
        { status: 400 }
      );
    }
    if (contactInfo.length > 254) {
      return NextResponse.json(
        { error: "Informasi kontak maksimal 254 karakter." },
        { status: 400 }
      );
    }
    if (!preferredTime) {
      return NextResponse.json(
        { error: "Waktu nyaman dihubungi wajib diisi." },
        { status: 400 }
      );
    }
    if (preferredTime.length > 120) {
      return NextResponse.json(
        { error: "Waktu maksimal 120 karakter." },
        { status: 400 }
      );
    }

    const ticket = createTicket({
      studentName,
      studentClass,
      category,
      story,
      counselingMode,
      commMethod,
      contactInfo,
      preferredTime,
    });

    return NextResponse.json(
      {
        code: ticket.code,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses formulir. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
