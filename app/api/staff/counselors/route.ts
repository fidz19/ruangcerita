import { NextResponse } from "next/server";
import { readLimitedJson } from "@/lib/request";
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
    const body = (await readLimitedJson(request, 16 * 1024)) as {
      name?: string;
      password?: string;
      whatsapp?: string;
      schedule?: string;
      room?: string;
    };

    if (typeof body.name !== "string" || typeof body.password !== "string" || typeof body.whatsapp !== "string") {
      return NextResponse.json({ error: "Data guru BK tidak valid." }, { status: 400 });
    }
    const name = body.name.trim();
    const password = body.password.trim();
    const whatsapp = body.whatsapp.trim();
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
    if ((body.schedule?.length ?? 0) > 200 || (body.room?.length ?? 0) > 200) {
      return NextResponse.json({ error: "Jadwal atau lokasi maksimal 200 karakter." }, { status: 400 });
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
    const body = (await readLimitedJson(request, 16 * 1024)) as {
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
    if (
      (body.name !== undefined && (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 80)) ||
      (body.password !== undefined && (typeof body.password !== "string" || body.password.trim().length < 6 || body.password.trim().length > 64)) ||
      (body.whatsapp !== undefined && typeof body.whatsapp !== "string") ||
      (body.schedule !== undefined && (typeof body.schedule !== "string" || body.schedule.length > 200)) ||
      (body.room !== undefined && (typeof body.room !== "string" || body.room.length > 200))
    ) {
      return NextResponse.json({ error: "Data guru BK tidak valid." }, { status: 400 });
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
