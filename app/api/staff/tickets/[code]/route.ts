import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { getTicketByCode, updateTicket } from "@/lib/store";
import { TicketStatus } from "@/lib/types";

const VALID_STATUSES: TicketStatus[] = [
  "Baru Masuk",
  "Dijadwalkan",
  "Sedang Ditangani",
  "Selesai",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }

  const { code } = await context.params;
  const existing = getTicketByCode(code);
  if (!existing) {
    return NextResponse.json(
      { error: "Tiket tidak ditemukan." },
      { status: 404 }
    );
  }

  // RBAC: Counselors can only modify tickets assigned to them
  if (staff.role !== "admin" && existing.assignedTo !== staff.id) {
    return NextResponse.json(
      { error: "Anda tidak memiliki akses ke tiket ini." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      status?: TicketStatus;
      assignedTo?: string | null;
      scheduledInfo?: string | null;
      internalNotes?: string;
    };

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Status tiket tidak valid." },
        { status: 400 }
      );
    }

    const updated = updateTicket(code, {
      status: body.status,
      assignedTo:
        staff.role === "admin" || body.assignedTo === staff.id
          ? body.assignedTo
          : existing.assignedTo,
      scheduledInfo: body.scheduledInfo,
      internalNotes: body.internalNotes,
    });

    return NextResponse.json({ ticket: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan pembaruan tiket." },
      { status: 500 }
    );
  }
}
