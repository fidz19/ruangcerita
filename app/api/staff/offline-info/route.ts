import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { getSchoolBkInfo, updateOfflineInfo } from "@/lib/store";
import { readLimitedJson } from "@/lib/request";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Sesi Guru BK diperlukan." }, { status: 401 });
  if (staff.role !== "admin") return NextResponse.json({ error: "Hanya Administrator BK yang dapat mengubah informasi ini." }, { status: 403 });
  const info = await getSchoolBkInfo();
  return NextResponse.json({ roomLocation: info.roomLocation, dropBoxLocations: info.dropBoxLocations, offlineNote: info.offlineNote });
}

export async function PATCH(request: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Sesi Guru BK diperlukan." }, { status: 401 });
  if (staff.role !== "admin") return NextResponse.json({ error: "Hanya Administrator BK yang dapat mengubah informasi ini." }, { status: 403 });
  try {
    const body = await readLimitedJson(request, 8 * 1024) as Record<string, unknown>;
    const locations = body.dropBoxLocations;
    if (typeof body.roomLocation !== "string" || body.roomLocation.trim().length < 1 || body.roomLocation.length > 200 ||
        typeof body.offlineNote !== "string" || body.offlineNote.trim().length < 1 || body.offlineNote.length > 1000 ||
        !Array.isArray(locations) || locations.length < 1 || locations.length > 10 ||
        locations.some((location) => typeof location !== "string" || !location.trim() || location.length > 200)) {
      return NextResponse.json({ error: "Lokasi dan petunjuk layanan offline tidak valid." }, { status: 400 });
    }
    await updateOfflineInfo({
      roomLocation: body.roomLocation.trim(),
      dropBoxLocations: (locations as string[]).map((location) => location.trim()),
      offlineNote: body.offlineNote.trim(),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan informasi layanan offline." }, { status: 400 });
  }
}
