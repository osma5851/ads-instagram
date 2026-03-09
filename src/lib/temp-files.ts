import fs from "fs";
import path from "path";
import os from "os";
import { v4 as uuidv4 } from "uuid";

const TEMP_PREFIX = "mksweety-reel-";

export function createTempDir(): string {
  const dirName = `${TEMP_PREFIX}${uuidv4()}`;
  const dirPath = path.join(os.tmpdir(), dirName);
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
}

export function cleanupTempDir(dirPath: string): void {
  try {
    if (fs.existsSync(dirPath)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
    }
  } catch (err) {
    console.error(`Failed to cleanup temp dir ${dirPath}:`, err);
  }
}

// Store mapping of video IDs to their file paths for download
const videoStore = new Map<string, { filePath: string; tempDir: string; createdAt: number }>();

export function storeVideo(videoId: string, filePath: string, tempDir: string): void {
  videoStore.set(videoId, { filePath, tempDir, createdAt: Date.now() });
}

export function getVideo(videoId: string): { filePath: string; tempDir: string } | null {
  const entry = videoStore.get(videoId);
  if (!entry) return null;
  return { filePath: entry.filePath, tempDir: entry.tempDir };
}

export function removeVideo(videoId: string): void {
  const entry = videoStore.get(videoId);
  if (entry) {
    cleanupTempDir(entry.tempDir);
    videoStore.delete(videoId);
  }
}

// Cleanup videos older than 10 minutes
export function cleanupStaleVideos(): void {
  const maxAge = 10 * 60 * 1000;
  const now = Date.now();
  for (const [id, entry] of videoStore.entries()) {
    if (now - entry.createdAt > maxAge) {
      removeVideo(id);
    }
  }
}
