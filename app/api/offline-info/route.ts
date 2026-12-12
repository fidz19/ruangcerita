import { connection, NextResponse } from "next/server";
import { getSchoolBkInfo } from "@/lib/store";

export async function GET() {
  await connection();
  const { roomLocation, dropBoxLocations, offlineNote } = await getSchoolBkInfo();
  return NextResponse.json({ roomLocation, dropBoxLocations, offlineNote });
}
