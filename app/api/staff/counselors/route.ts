import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import {
  createCounselor,
  deleteCounselor,
  listCounselors,
  updateCounselor,
} from "@/lib/store";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }
  return NextResponse.json({ counselors: await listCounselors() });
}

export async function POST(request: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }
  if (staff.role !== "admin") {
    return NextResponse.json(
      { error: "Hanya Administrator BK yang dapat menambah guru baru." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      password?: string;
      whatsapp?: string;
      schedule?: string;
      room?: string;
    };

    const name = String(body.name ?? "").trim();
    const password = String(body.password ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();
    const digitsOnly = whatsapp.replace(/\D/g, "");

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Nama guru minimal 2 karakter." },
        { status: 400 }
      );
    }
    if (password.length < 6 || password.length > 64) {
      return NextResponse.json(
        { error: "Password guru minimal 6 karakter." },
        { status: 400 }
      );
    }
    if (digitsOnly.length < 9 || digitsOnly.length > 16) {
      return NextResponse.json(
        { error: "Nomor WhatsApp guru tidak valid (9 sampai 16 digit)." },
        { status: 400 }
      );
    }

    const counselor = await createCounselor({
      name,
      password,
      whatsapp,
      schedule: body.schedule,
      room: body.room,
    });

    return NextResponse.json({ counselor }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambahkan guru BK baru." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }
  if (staff.role !== "admin") {
    return NextResponse.json(
      { error: "Hanya Administrator BK yang dapat mengubah data guru." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      password?: string;
      whatsapp?: string;
      schedule?: string;
      room?: string;
    };

    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json(
        { error: "ID guru diperlukan." },
        { status: 400 }
      );
    }

    if (body.password && body.password.trim().length < 6) {
      return NextResponse.json(
        { error: "Password baru minimal 6 karakter." },
        { status: 400 }
      );
    }
    if (body.whatsapp) {
      const digits = body.whatsapp.replace(/\D/g, "");
      if (digits.length < 9 || digits.length > 16) {
        return NextResponse.json(
          { error: "Nomor WhatsApp guru tidak valid." },
          { status: 400 }
        );
      }
    }

    const updated = await updateCounselor(id, {
      name: body.name,
      password: body.password?.trim() || undefined,
      whatsapp: body.whatsapp,
      schedule: body.schedule,
      room: body.room,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Guru BK tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ counselor: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui data guru." },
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
  if (staff.role !== "admin") {
    return NextResponse.json(
      { error: "Hanya Administrator BK yang dapat menghapus akun guru." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "ID guru diperlukan." },
      { status: 400 }
    );
  }

  const deleted = await deleteCounselor(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Akun guru tidak ditemukan atau tidak dapat dihapus." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
