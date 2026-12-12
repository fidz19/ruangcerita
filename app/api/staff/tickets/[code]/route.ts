import { NextResponse } from "next/server";
import { readLimitedJson } from "@/lib/request";
import { getAuthenticatedStaff } from "@/lib/auth";
import { getTicketByCode, listCounselors, updateTicket } from "@/lib/store";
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
  const existing = await getTicketByCode(code);
  if (!existing) {
    return NextResponse.json(
      { error: "Tiket tidak ditemukan." },
      { status: 404 }
    );
  }

  // RBAC: Counselors can modify tickets assigned to them or claim unassigned tickets
  if (
    staff.role !== "admin" &&
    existing.assignedTo !== null &&
    existing.assignedTo !== staff.id
  ) {
    return NextResponse.json(
      { error: "Anda tidak memiliki akses ke tiket ini." },
      { status: 403 }
    );
  }

  try {
    const body = (await readLimitedJson(request, 8 * 1024)) as {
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
    if (body.assignedTo !== undefined && body.assignedTo !== null) {
      const counselors = await listCounselors();
      if (!counselors.some((counselor) => counselor.id === body.assignedTo)) {
        return NextResponse.json(
          { error: "Guru BK yang dipilih tidak ditemukan." },
          { status: 400 }
        );
      }
    }
    if (
      (body.scheduledInfo !== undefined && body.scheduledInfo !== null && (typeof body.scheduledInfo !== "string" || body.scheduledInfo.length > 300)) ||
      (body.internalNotes !== undefined && (typeof body.internalNotes !== "string" || body.internalNotes.length > 5000))
    ) {
      return NextResponse.json(
        { error: "Jadwal atau catatan melebihi batas panjang." },
        { status: 400 }
      );
    }

    const resolvedAssignedTo =
      staff.role === "admin"
        ? body.assignedTo
        : existing.assignedTo === null
          ? staff.id
          : existing.assignedTo;

    const updated = await updateTicket(code, {
      status: body.status,
      assignedTo: resolvedAssignedTo,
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
