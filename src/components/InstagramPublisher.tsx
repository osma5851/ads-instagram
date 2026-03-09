"use client";

import { useState, useEffect } from "react";

interface InstagramPublisherProps {
  videoId: string | null;
}

export default function InstagramPublisher({ videoId }: InstagramPublisherProps) {
  const [igToken, setIgToken] = useState<string | null>(null);
  const [igUserId, setIgUserId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [caption, setCaption] = useState(
    "حلويات العيد من MK Sweety ✨\n\n#mksweety #حلويات_العيد #معمول"
  );

  // Check for token in URL hash after OAuth redirect
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get("ig_token");
      const userId = params.get("ig_user");
      if (token && userId) {
        setIgToken(token);
        setIgUserId(userId);
        // Clean up URL
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
  }, []);

  const handlePublish = async () => {
    if (!videoId || !igToken || !igUserId) return;

    setPublishing(true);
    setResult(null);

    try {
      // Video must be at a public URL for Instagram API
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      const videoUrl = `${baseUrl}/api/download/${videoId}`;

      const res = await fetch("/api/instagram/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: igToken,
          igUserId,
          videoUrl,
          caption,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(`Published! Media ID: ${data.mediaId}`);
      } else {
        setResult(`Error: ${data.error}`);
      }
    } catch (err) {
      setResult(`Error: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setPublishing(false);
    }
  };

  if (!videoId) return null;

  return (
    <div className="space-y-4 border-t border-[#3C2415]/10 pt-6">
      <h3 className="text-lg font-semibold text-[#3C2415]">Publish to Instagram</h3>

      {!igToken ? (
        <a
          href="/api/instagram/auth"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
          Connect Instagram
        </a>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-green-600 font-medium">Connected to Instagram</p>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            dir="rtl"
            rows={3}
            className="w-full bg-[#F5EDE3] border border-[#3C2415]/20 rounded-xl px-4 py-2.5 text-[#3C2415] text-right focus:outline-none focus:ring-2 focus:ring-[#3C2415]/30"
            placeholder="Post caption..."
          />
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {publishing ? "Publishing..." : "Publish Reel"}
          </button>
          {result && (
            <p className={`text-sm ${result.startsWith("Error") ? "text-red-500" : "text-green-600"}`}>
              {result}
            </p>
          )}
        </div>
      )}

      <p className="text-xs text-[#3C2415]/40">
        Note: Instagram API requires your app to be deployed at a public HTTPS URL for video upload.
      </p>
    </div>
  );
}
