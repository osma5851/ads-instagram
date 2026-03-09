"use client";

interface VideoPreviewProps {
  videoId: string | null;
  duration?: number;
}

export default function VideoPreview({ videoId, duration }: VideoPreviewProps) {
  if (!videoId) return null;

  const videoUrl = `/api/download/${videoId}`;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-[#3C2415]">Preview</h3>
      <div className="relative max-w-xs mx-auto">
        <video
          src={videoUrl}
          controls
          className="w-full rounded-2xl shadow-lg"
          style={{ aspectRatio: "9/16" }}
        />
      </div>
      {duration && (
        <p className="text-center text-sm text-[#3C2415]/60">
          Duration: {duration.toFixed(1)}s
        </p>
      )}
      <div className="flex justify-center">
        <a
          href={videoUrl}
          download="mk-sweety-reel.mp4"
          className="bg-[#3C2415] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#3C2415]/90 transition-colors inline-flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3" />
          </svg>
          Download Reel
        </a>
      </div>
    </div>
  );
}
