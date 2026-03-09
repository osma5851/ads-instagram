import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";
import { SLIDE_DURATIONS, VIDEO_FPS, VIDEO_CODEC, VIDEO_PRESET, REEL_WIDTH, REEL_HEIGHT } from "./constants";

/**
 * Assemble slide images into an MP4 video using FFmpeg concat demuxer
 */
export async function assembleVideo(
  slideImagePaths: string[],
  outputPath: string,
  durations?: number[]
): Promise<string> {
  const durs = durations || SLIDE_DURATIONS.slice(0, slideImagePaths.length);

  // Ensure we have enough durations
  while (durs.length < slideImagePaths.length) {
    durs.push(2.0);
  }

  // Create concat list file
  const concatDir = path.dirname(outputPath);
  const concatListPath = path.join(concatDir, "concat_list.txt");

  const lines = slideImagePaths.map((p, i) => {
    return `file '${p}'\nduration ${durs[i]}`;
  });
  // Add last file again (FFmpeg concat demuxer quirk)
  lines.push(`file '${slideImagePaths[slideImagePaths.length - 1]}'`);

  fs.writeFileSync(concatListPath, lines.join("\n"), "utf-8");

  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(concatListPath)
      .inputOptions(["-f", "concat", "-safe", "0"])
      .outputOptions([
        `-vf`, `scale=${REEL_WIDTH}:${REEL_HEIGHT}:force_original_aspect_ratio=decrease,pad=${REEL_WIDTH}:${REEL_HEIGHT}:(ow-iw)/2:(oh-ih)/2`,
        `-c:v`, VIDEO_CODEC,
        `-preset`, VIDEO_PRESET,
        `-r`, String(VIDEO_FPS),
        `-pix_fmt`, `yuv420p`,
        `-movflags`, `+faststart`,
        `-an`,
      ])
      .output(outputPath)
      .on("end", () => {
        // Clean up concat list
        try { fs.unlinkSync(concatListPath); } catch {}
        resolve(outputPath);
      })
      .on("error", (err) => {
        reject(new Error(`FFmpeg error: ${err.message}`));
      })
      .run();
  });
}
