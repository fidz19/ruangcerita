import { connection, NextResponse } from "next/server";
import { listArticles } from "@/lib/store";

export async function GET() {
  await connection();
  const articles = await listArticles(false);
  return NextResponse.json({ articles });
}
