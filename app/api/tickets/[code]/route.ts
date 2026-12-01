import { NextResponse } from "next/server";
import { getPublicTicketByCode } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  if (!code || code.trim().length < 4) {
    return NextResponse.json(
      { error: "Masukkan kode tiket yang valid." },
      { status: 400 }
    );
  }

  const ticket = await getPublicTicketByCode(code);
  if (!ticket) {
    return NextResponse.json(
      {
        error:
          "Kode tiket tidak ditemukan. Periksa kembali huruf dan angka tiketmu.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ ticket });
}
