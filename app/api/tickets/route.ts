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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const studentName = String(body.studentName ?? "").trim();
    const studentClass = String(body.studentClass ?? "").trim();
    const category = body.category as ProblemCategory;
    const story = String(body.story ?? "").trim();
    const counselingMode = body.counselingMode as CounselingMode;
    const commMethod = body.commMethod as CommMethod;
    const contactInfo = String(body.contactInfo ?? "").trim();
    const preferredTime = String(body.preferredTime ?? "").trim();

    if (!studentName || studentName.length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap minimal 2 huruf." },
        { status: 400 }
      );
    }
    if (!studentClass) {
      return NextResponse.json(
        { error: "Kelas wajib diisi." },
        { status: 400 }
      );
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: "Kategori masalah tidak valid." },
        { status: 400 }
      );
    }
    if (!story || story.length < 10) {
      return NextResponse.json(
        { error: "Ringkasan cerita minimal 10 karakter." },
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
    if (!contactInfo || contactInfo.length < 5) {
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
    if (!preferredTime) {
      return NextResponse.json(
        { error: "Waktu nyaman dihubungi wajib diisi." },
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
