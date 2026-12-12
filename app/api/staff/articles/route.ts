import { NextResponse } from "next/server";
import { readLimitedJson } from "@/lib/request";
import { getAuthenticatedStaff } from "@/lib/auth";
import {
  createOrUpdateArticle,
  deleteArticle,
  listArticles,
} from "@/lib/store";
import { EducationArticle } from "@/lib/types";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }
  return NextResponse.json({ articles: await listArticles(true) });
}

export async function POST(request: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }

  try {
    const body = (await readLimitedJson(request, 64 * 1024)) as Partial<EducationArticle>;
    if (
      typeof body.title !== "string" || body.title.trim().length < 1 || body.title.length > 120 ||
      typeof body.summary !== "string" || body.summary.trim().length < 1 || body.summary.length > 500 ||
      typeof body.category !== "string" || !["Masalah Pribadi", "Sosial", "Belajar", "Karir"].includes(body.category) ||
      typeof body.body !== "string" || body.body.trim().length < 1 || body.body.length > 20000 ||
      (body.id !== undefined && typeof body.id !== "string") ||
      (body.steps !== undefined && (!Array.isArray(body.steps) || body.steps.some((step) => typeof step !== "string" || step.length > 500))) ||
      (body.published !== undefined && typeof body.published !== "boolean") ||
      (body.readTime !== undefined && (typeof body.readTime !== "string" || body.readTime.length > 40))
    ) {
      return NextResponse.json(
        { error: "Data artikel tidak valid atau melebihi batas panjang." },
        { status: 400 }
      );
    }

    const saved = await createOrUpdateArticle({
      id: body.id,
      category: body.category,
      title: body.title,
      summary: body.summary,
      readTime: body.readTime || "3 menit baca",
      steps: Array.isArray(body.steps) ? body.steps : [],
      body: body.body,
      published: body.published ?? true,
    });

    return NextResponse.json({ article: saved });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan artikel edukasi." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "ID artikel diperlukan." },
      { status: 400 }
    );
  }

  const deleted = await deleteArticle(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Artikel tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
