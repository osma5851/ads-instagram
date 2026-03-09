import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForToken, getInstagramAccountId } from "@/lib/instagram-api";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  if (!code) {
    return NextResponse.redirect(`${baseUrl}?error=no_code`);
  }

  try {
    const accessToken = await exchangeCodeForToken(code);
    const igUserId = await getInstagramAccountId(accessToken);

    // Redirect back with token info as hash params (client-side only)
    const redirectUrl = new URL(baseUrl);
    redirectUrl.hash = `ig_token=${accessToken}&ig_user=${igUserId}`;
    return NextResponse.redirect(redirectUrl.toString());
  } catch (error) {
    console.error("Instagram auth error:", error);
    return NextResponse.redirect(`${baseUrl}?error=auth_failed`);
  }
}
