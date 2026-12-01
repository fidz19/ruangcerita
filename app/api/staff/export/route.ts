import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { listTickets } from "@/lib/store";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Sesi Guru BK diperlukan." },
      { status: 401 }
    );
  }

  const allTickets = await listTickets();
  const tickets =
    staff.role === "admin"
      ? allTickets
      : allTickets.filter(
          (t) => t.assignedTo === staff.id || t.assignedTo === null
        );

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ruang Cerita Digital";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Rekap Konseling");
  sheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Nama Siswa", key: "studentName", width: 24 },
    { header: "Kelas", key: "studentClass", width: 14 },
    { header: "Kategori Masalah", key: "category", width: 20 },
    { header: "Masalah yang Dihadapi", key: "story", width: 52 },
    { header: "Status Penanganan", key: "status", width: 20 },
    { header: "Tanggal Laporan", key: "createdAt", width: 16 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF3B6CD4" },
  };
  headerRow.alignment = { vertical: "middle", horizontal: "left" };
  headerRow.height = 24;

  tickets.forEach((t, index) => {
    const row = sheet.addRow({
      no: index + 1,
      studentName: t.studentName,
      studentClass: t.studentClass,
      category: t.category,
      story: t.story,
      status: t.status,
      createdAt: t.createdAt.slice(0, 10),
    });
    row.alignment = { vertical: "top", wrapText: true };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="rekap-konseling-ruang-cerita.xlsx"',
    },
  });
}
