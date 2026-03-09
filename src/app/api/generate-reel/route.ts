import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";
import { processSlide, createOutroCard } from "@/lib/image-processing";
import { assembleVideo } from "@/lib/video-assembly";
import { createTempDir, storeVideo, cleanupStaleVideos } from "@/lib/temp-files";
import { DEFAULT_CAPTIONS, SLIDE_DURATIONS } from "@/lib/constants";
import sharp from "sharp";

export async function POST(request: NextRequest) {
  // Cleanup old videos
  cleanupStaleVideos();

  try {
    const formData = await request.formData();
    const imageFiles = formData.getAll("images") as File[];
    const captionsRaw = formData.get("captions") as string | null;
    const bgMode = (formData.get("bgMode") as string) || "original";
    const bgColor = (formData.get("bgColor") as string) || "#F5EDE3";
    const durationsRaw = formData.get("durations") as string | null;

    if (!imageFiles.length) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 });
    }

    if (imageFiles.length > 6) {
      return NextResponse.json({ error: "Maximum 6 images allowed" }, { status: 400 });
    }

    const captions: string[] = captionsRaw
      ? JSON.parse(captionsRaw)
      : DEFAULT_CAPTIONS.slice(0, imageFiles.length);

    // Ensure captions match images
    while (captions.length < imageFiles.length) {
      captions.push(DEFAULT_CAPTIONS[captions.length % DEFAULT_CAPTIONS.length]);
    }

    const tempDir = createTempDir();

    // Read all image buffers upfront
    const imageBuffers = await Promise.all(
      imageFiles.map(async (file) => Buffer.from(await file.arrayBuffer()))
    );

    // Process all slides + outro in parallel
    const slidePromises = imageBuffers.map((buffer, i) =>
      processSlide(buffer, captions[i], bgMode as any, bgColor)
    );
    const outroPromise = createOutroCard().then((buf) =>
      sharp(buf).jpeg({ quality: 95 }).toBuffer()
    );

    const [slideBuffers, outroBuffer] = await Promise.all([
      Promise.all(slidePromises),
      outroPromise,
    ]);

    // Write all slides to disk
    const slideImagePaths: string[] = [];
    for (let i = 0; i < slideBuffers.length; i++) {
      const slidePath = path.join(tempDir, `slide_${i + 1}.jpg`);
      fs.writeFileSync(slidePath, slideBuffers[i]);
      slideImagePaths.push(slidePath);
    }

    const outroPath = path.join(tempDir, "slide_outro.jpg");
    fs.writeFileSync(outroPath, outroBuffer);
    slideImagePaths.push(outroPath);

    // Assemble video
    const videoId = uuidv4();
    const outputPath = path.join(tempDir, `${videoId}.mp4`);
    const durations: number[] = durationsRaw
      ? JSON.parse(durationsRaw)
      : SLIDE_DURATIONS.slice(0, slideImagePaths.length);

    await assembleVideo(slideImagePaths, outputPath, durations);

    // Store for download
    storeVideo(videoId, outputPath, tempDir);

    const totalDuration = durations.reduce((a, b) => a + b, 0);

    return NextResponse.json({
      videoId,
      duration: totalDuration,
    });
  } catch (error) {
    console.error("Reel generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate reel" },
      { status: 500 }
    );
  }
}
