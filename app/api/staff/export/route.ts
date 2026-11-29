import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { listTickets } from "@/lib/store";

function inferLevel(studentClass: string): string {
  const upper = studentClass.toUpperCase();
  if (/\b(VII|VIII|IX|7|8|9)\b/.test(upper)) return "SMP";
  if (/\b(X|XI|XII|10|11|12)\b/.test(upper)) return "SMA/SMK";
  return "Lainnya";
}

function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }

  // B-05: Anonymous statistics export (never includes student identity, contact, story, or private notes)
  const tickets =
    staff.role === "admin"
      ? listTickets()
      : listTickets().filter(
          (t) => t.assignedTo === staff.id || t.assignedTo === null
        );

  const header = [
    "Tanggal",
    "Jenjang Agregat",
    "Kategori Masalah",
    "Pilihan Konseling",
    "Status Tindak Lanjut",
    "Jenis Data",
  ].join(",");

  const rows = tickets.map((t) => {
    const dateOnly = t.createdAt.slice(0, 10);
    return [
      escapeCsv(dateOnly),
      escapeCsv(inferLevel(t.studentClass)),
      escapeCsv(t.category),
      escapeCsv(t.counselingMode),
      escapeCsv(t.status),
      escapeCsv(t.isDemo ? "Simulasi" : "Aktif"),
    ].join(",");
  });

  const csv = [header, ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="rekap-anonim-ruang-cerita.csv"',
    },
  });
}
