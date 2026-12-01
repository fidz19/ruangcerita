import { connection, NextResponse } from "next/server";
import { listCounselors } from "@/lib/store";

export async function GET() {
  await connection();
  const counselors = await listCounselors();
  return NextResponse.json({ counselors });
}
