"use client";

import { useRef } from "react";

interface SlideEditorProps {
  images: File[];
  captions: string[];
  durations: number[];
  onImagesChange: (images: File[]) => void;
  onCaptionsChange: (captions: string[]) => void;
  onDurationsChange: (durations: number[]) => void;
}

export default function SlideEditor({
  images,
  captions,
  durations,
  onImagesChange,
  onCaptionsChange,
  onDurationsChange,
}: SlideEditorProps) {
  const dragRef = useRef<number | null>(null);

  const updateCaption = (index: number, value: string) => {
    const updated = [...captions];
    updated[index] = value;
    onCaptionsChange(updated);
  };

  const updateDuration = (index: number, value: number) => {
    const updated = [...durations];
    updated[index] = Math.max(0.5, Math.min(10, value));
    onDurationsChange(updated);
  };

  const moveSlide = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const newImages = [...images];
    const newCaptions = [...captions];
    const newDurations = [...durations];

    const [img] = newImages.splice(from, 1);
    newImages.splice(to, 0, img);
    const [cap] = newCaptions.splice(from, 1);
    newCaptions.splice(to, 0, cap);
    const [dur] = newDurations.splice(from, 1);
    newDurations.splice(to, 0, dur);

    onImagesChange(newImages);
    onCaptionsChange(newCaptions);
    onDurationsChange(newDurations);
  };

  const removeSlide = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
    onCaptionsChange(captions.filter((_, i) => i !== index));
    onDurationsChange(durations.filter((_, i) => i !== index));
  };

  const replaceImage = (index: number, file: File) => {
    const updated = [...images];
    updated[index] = file;
    onImagesChange(updated);
  };

  const totalDuration = durations.slice(0, images.length).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-[#3C2415]">Slide Configuration</h3>
        <span className="text-sm text-[#3C2415]/50">
          Total: {totalDuration.toFixed(1)}s (+ outro)
        </span>
      </div>

      {images.map((file, i) => (
        <div
          key={i}
          draggable
          onDragStart={() => (dragRef.current = i)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragRef.current !== null && dragRef.current !== i) {
              moveSlide(dragRef.current, i);
            }
            dragRef.current = null;
          }}
          className="flex gap-3 items-start bg-[#F5EDE3]/50 rounded-xl p-3 border border-[#3C2415]/10 hover:border-[#3C2415]/20 transition-colors group"
        >
          {/* Drag handle + number */}
          <div className="flex flex-col items-center gap-1 pt-1 cursor-grab active:cursor-grabbing">
            <svg className="w-4 h-4 text-[#3C2415]/30" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 6h2v2H8V6zm6 0h2v2h-2V6zM8 11h2v2H8v-2zm6 0h2v2h-2v-2zm-6 5h2v2H8v-2zm6 0h2v2h-2v-2z" />
            </svg>
            <span className="bg-[#3C2415] text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
              {i + 1}
            </span>
          </div>

          {/* Thumbnail with replace */}
          <div className="relative flex-shrink-0">
            <img
              src={URL.createObjectURL(file)}
              alt={`Slide ${i + 1}`}
              className="w-16 h-28 object-cover rounded-lg"
            />
            <label className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 rounded-lg cursor-pointer transition-colors group/img">
              <svg className="w-5 h-5 text-white opacity-0 group-hover/img:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
              </svg>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) replaceImage(i, f);
                }}
              />
            </label>
          </div>

          {/* Caption + Duration */}
          <div className="flex-1 space-y-2">
            <input
              type="text"
              value={captions[i] || ""}
              onChange={(e) => updateCaption(i, e.target.value)}
              dir="rtl"
              className="w-full bg-white border border-[#3C2415]/15 rounded-lg px-3 py-2 text-sm text-[#3C2415] text-right focus:outline-none focus:ring-2 focus:ring-[#3C2415]/20"
              placeholder="Arabic caption..."
            />
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#3C2415]/50">Duration:</label>
              <input
                type="number"
                value={durations[i] ?? 2.0}
                onChange={(e) => updateDuration(i, parseFloat(e.target.value) || 2.0)}
                step={0.1}
                min={0.5}
                max={10}
                className="w-20 bg-white border border-[#3C2415]/15 rounded-lg px-2 py-1 text-sm text-[#3C2415] focus:outline-none focus:ring-2 focus:ring-[#3C2415]/20"
              />
              <span className="text-xs text-[#3C2415]/40">sec</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-1">
            <button
              onClick={() => moveSlide(i, i - 1)}
              disabled={i === 0}
              className="text-[#3C2415]/30 hover:text-[#3C2415] disabled:opacity-20 disabled:cursor-not-allowed"
              title="Move up"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
            </button>
            <button
              onClick={() => moveSlide(i, i + 1)}
              disabled={i === images.length - 1}
              className="text-[#3C2415]/30 hover:text-[#3C2415] disabled:opacity-20 disabled:cursor-not-allowed"
              title="Move down"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <button
              onClick={() => removeSlide(i)}
              className="text-red-400 hover:text-red-600"
              title="Remove slide"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ))}

      {/* Outro duration */}
      <div className="flex gap-3 items-center bg-[#F5EDE3]/50 rounded-xl p-3 border border-dashed border-[#3C2415]/20">
        <span className="bg-[#826950] text-white text-xs px-2 py-1 rounded-full">Outro</span>
        <span className="text-sm text-[#3C2415]/60 flex-1">MK Sweety closing card</span>
        <div className="flex items-center gap-2">
          <label className="text-xs text-[#3C2415]/50">Duration:</label>
          <input
            type="number"
            value={durations[images.length] ?? 2.3}
            onChange={(e) => {
              const updated = [...durations];
              updated[images.length] = Math.max(0.5, Math.min(10, parseFloat(e.target.value) || 2.3));
              onDurationsChange(updated);
            }}
            step={0.1}
            min={0.5}
            max={10}
            className="w-20 bg-white border border-[#3C2415]/15 rounded-lg px-2 py-1 text-sm text-[#3C2415] focus:outline-none focus:ring-2 focus:ring-[#3C2415]/20"
          />
          <span className="text-xs text-[#3C2415]/40">sec</span>
        </div>
      </div>
    </div>
  );
}
