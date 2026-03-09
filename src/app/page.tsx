"use client";

import { useState } from "react";
import ImageUploader from "@/components/ImageUploader";
import SlideEditor from "@/components/SlideEditor";
import BackgroundPicker from "@/components/BackgroundPicker";
import VideoPreview from "@/components/VideoPreview";
import ProgressBar from "@/components/ProgressBar";
import InstagramPublisher from "@/components/InstagramPublisher";
import type { ReelProgress, BackgroundSettings } from "@/types";

const DEFAULT_CAPTIONS = [
  "حلويات العيد من MK Sweety",
  "تشكيلة أنيقة بطعم يميز ضيافتكم",
  "معمول وبسكويت محضّر بعناية",
  "خيارات متنوعة للضيافة والهدايا",
  "تغليف فاخر يليق بالعيد",
  "اطلبوا الآن قبل اكتمال الحجوزات",
];

const DEFAULT_DURATIONS = [2.2, 2.0, 2.0, 2.0, 2.0, 2.2, 2.3]; // last one is outro

export default function Home() {
  const [images, setImages] = useState<File[]>([]);
  const [captions, setCaptions] = useState<string[]>([...DEFAULT_CAPTIONS]);
  const [durations, setDurations] = useState<number[]>([...DEFAULT_DURATIONS]);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [progress, setProgress] = useState<ReelProgress>({
    stage: "done",
    percent: 0,
    message: "",
  });
  const [bgSettings, setBgSettings] = useState<BackgroundSettings>({
    mode: "original",
    color: "#F5EDE3",
  });
  const [error, setError] = useState<string | null>(null);

  const handleImagesChange = (newImages: File[]) => {
    setImages(newImages);
    // Grow captions/durations arrays if needed
    const newCaptions = [...captions];
    const newDurations = [...durations];
    while (newCaptions.length < newImages.length) {
      newCaptions.push(DEFAULT_CAPTIONS[newCaptions.length % DEFAULT_CAPTIONS.length]);
    }
    while (newDurations.length < newImages.length + 1) {
      // +1 for outro
      newDurations.push(2.0);
    }
    setCaptions(newCaptions);
    setDurations(newDurations);
  };

  const handleGenerate = async () => {
    if (images.length === 0) return;

    setError(null);
    setVideoId(null);
    setProgress({ stage: "uploading", percent: 10, message: "Uploading images..." });

    try {
      const formData = new FormData();
      images.forEach((img) => formData.append("images", img));
      formData.append("captions", JSON.stringify(captions.slice(0, images.length)));
      // Durations: slides + outro
      const allDurations = [
        ...durations.slice(0, images.length),
        durations[images.length] ?? 2.3,
      ];
      formData.append("durations", JSON.stringify(allDurations));
      formData.append("bgMode", bgSettings.mode);
      formData.append("bgColor", bgSettings.color);

      setProgress({ stage: "processing", percent: 30, message: "Processing slides..." });

      const res = await fetch("/api/generate-reel", {
        method: "POST",
        body: formData,
      });

      setProgress({ stage: "encoding", percent: 80, message: "Encoding video..." });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();
      setVideoId(data.videoId);
      setDuration(data.duration);
      setProgress({ stage: "done", percent: 100, message: "Done!" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setProgress({ stage: "error", percent: 0, message: "" });
    }
  };

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight">
          <span className="text-[#3C2415]">MK</span>{" "}
          <span className="text-[#826950]">SWEETY</span>
        </h1>
        <p className="text-[#3C2415]/60 mt-2">Instagram Reel Generator</p>
      </div>

      <div className="space-y-8">
        {/* Step 1: Upload */}
        <section className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">1. Upload Images</h2>
          <ImageUploader
            images={images}
            onImagesChange={handleImagesChange}
            maxImages={6}
          />
        </section>

        {/* Step 2: Configure Slides (captions, durations, reorder, replace images) */}
        {images.length > 0 && (
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">2. Configure Slides</h2>
            <SlideEditor
              images={images}
              captions={captions}
              durations={durations}
              onImagesChange={setImages}
              onCaptionsChange={setCaptions}
              onDurationsChange={setDurations}
            />
          </section>
        )}

        {/* Step 3: Background */}
        {images.length > 0 && (
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">3. Background Style</h2>
            <BackgroundPicker settings={bgSettings} onChange={setBgSettings} />
          </section>
        )}

        {/* Step 4: Generate */}
        {images.length > 0 && (
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">4. Generate Reel</h2>
            <button
              onClick={handleGenerate}
              disabled={progress.stage !== "done" && progress.stage !== "error"}
              className="w-full bg-[#3C2415] text-white py-4 rounded-xl text-lg font-semibold hover:bg-[#3C2415]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {progress.stage !== "done" && progress.stage !== "error"
                ? "Generating..."
                : "Generate Reel"}
            </button>
            <ProgressBar
              stage={progress.stage}
              percent={progress.percent}
              message={progress.message}
            />
            {error && (
              <p className="mt-3 text-red-500 text-sm">{error}</p>
            )}
          </section>
        )}

        {/* Step 5: Preview & Download */}
        {videoId && (
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <VideoPreview videoId={videoId} duration={duration} />
          </section>
        )}

        {/* Step 6: Instagram */}
        {videoId && (
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <InstagramPublisher videoId={videoId} />
          </section>
        )}
      </div>

      {/* Footer */}
      <footer className="text-center mt-12 text-sm text-[#3C2415]/40">
        MK Sweety Reel Generator &middot; mksweety.shop
      </footer>
    </main>
  );
}
