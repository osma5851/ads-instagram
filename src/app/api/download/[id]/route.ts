import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { getVideo, removeVideo } from "@/lib/temp-files";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const video = getVideo(id);

  if (!video || !fs.existsSync(video.filePath)) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(video.filePath);
  const stat = fs.statSync(video.filePath);

  // Schedule cleanup after 60 seconds
  setTimeout(() => removeVideo(id), 60_000);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(stat.size),
      "Content-Disposition": `attachment; filename="mk-sweety-reel.mp4"`,
    },
  });
}
