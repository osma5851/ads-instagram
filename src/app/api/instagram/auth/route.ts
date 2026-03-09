import { NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/instagram-api";

export async function GET() {
  const url = getAuthUrl();
  return NextResponse.redirect(url);
}
