import { NextResponse } from "next/server";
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
    const body = (await request.json()) as Partial<EducationArticle>;
    if (!body.title || !body.summary || !body.category || !body.body) {
      return NextResponse.json(
        { error: "Judul, ringkasan, kategori, dan isi materi wajib diisi." },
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
