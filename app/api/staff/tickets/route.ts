import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { listTickets } from "@/lib/store";

export async function GET(request: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "Semua";
  const status = searchParams.get("status") || "Semua";
  const days = Number(searchParams.get("days") || "0");

  let tickets = await listTickets();

  // RBAC: Counselors see tickets assigned to them and unassigned incoming tickets;
  // once assigned to a specific counselor, other counselors cannot view it.
  if (staff.role !== "admin") {
    tickets = tickets.filter(
      (t) => t.assignedTo === staff.id || t.assignedTo === null
    );
  }

  const scopedAll = tickets;

  if (category !== "Semua") {
    tickets = tickets.filter((t) => t.category === category);
  }
  if (status !== "Semua") {
    tickets = tickets.filter((t) => t.status === status);
  }
  if (days > 0) {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    tickets = tickets.filter((t) => new Date(t.createdAt).getTime() >= cutoff);
  }

  const summary = {
    baruMasuk: scopedAll.filter((t) => t.status === "Baru Masuk").length,
    dijadwalkan: scopedAll.filter((t) => t.status === "Dijadwalkan").length,
    sedangDitangani: scopedAll.filter((t) => t.status === "Sedang Ditangani")
      .length,
    selesai: scopedAll.filter((t) => t.status === "Selesai").length,
  };

  return NextResponse.json({ tickets, summary, staff });
}
