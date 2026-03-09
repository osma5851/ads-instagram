import { NextRequest, NextResponse } from "next/server";
import { publishReel } from "@/lib/instagram-api";

export async function POST(request: NextRequest) {
  try {
    const { accessToken, igUserId, videoUrl, caption } = await request.json();

    if (!accessToken || !igUserId || !videoUrl) {
      return NextResponse.json(
        { error: "Missing required fields: accessToken, igUserId, videoUrl" },
        { status: 400 }
      );
    }

    const mediaId = await publishReel(accessToken, igUserId, videoUrl, caption);

    return NextResponse.json({ success: true, mediaId });
  } catch (error) {
    console.error("Instagram publish error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Publish failed" },
      { status: 500 }
    );
  }
}
