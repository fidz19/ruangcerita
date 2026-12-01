import { NextResponse } from "next/server";
import {
  createStaffToken,
  getAuthenticatedStaff,
  STAFF_COOKIE_NAME,
  verifyStaffCredentials,
} from "@/lib/auth";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ staff: null }, { status: 401 });
  }
  return NextResponse.json({ staff });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      counselorId?: string;
      pin?: string;
    };
    const counselorId = String(body.counselorId ?? "");
    const pin = String(body.pin ?? "");

    const staff = await verifyStaffCredentials(counselorId, pin);
    if (!staff) {
      return NextResponse.json(
        { error: "Akun atau PIN akses BK tidak sesuai." },
        { status: 401 }
      );
    }

    const token = createStaffToken(staff.id);
    const response = NextResponse.json({ staff });
    response.cookies.set(STAFF_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses permintaan masuk." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(STAFF_COOKIE_NAME);
  return response;
}
