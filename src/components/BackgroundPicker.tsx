"use client";

import type { BackgroundSettings, BackgroundMode } from "@/types";

interface BackgroundPickerProps {
  settings: BackgroundSettings;
  onChange: (settings: BackgroundSettings) => void;
}

const PRESET_COLORS = [
  { label: "Cream", value: "#F5EDE3" },
  { label: "White", value: "#FFFFFF" },
  { label: "Black", value: "#000000" },
  { label: "Brown", value: "#3C2415" },
  { label: "Beige", value: "#E8D5C4" },
  { label: "Pink", value: "#F5D5D5" },
  { label: "Gold", value: "#D4A574" },
  { label: "Navy", value: "#1B2A4A" },
];

export default function BackgroundPicker({ settings, onChange }: BackgroundPickerProps) {
  const modes: { value: BackgroundMode; label: string; desc: string }[] = [
    { value: "original", label: "Original", desc: "Keep the product image as background" },
    { value: "remove", label: "Remove BG", desc: "Remove background, use solid color behind product" },
    { value: "solid", label: "Solid Color", desc: "Replace entire background with a solid color" },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-[#3C2415]">Background Style</h3>

      {/* Mode selector */}
      <div className="grid grid-cols-3 gap-2">
        {modes.map((m) => (
          <button
            key={m.value}
            onClick={() => onChange({ ...settings, mode: m.value })}
            className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
              settings.mode === m.value
                ? "border-[#3C2415] bg-[#3C2415] text-white"
                : "border-[#3C2415]/20 text-[#3C2415] hover:border-[#3C2415]/40"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-[#3C2415]/50">
        {modes.find((m) => m.value === settings.mode)?.desc}
      </p>

      {/* Color picker - show for remove and solid modes */}
      {settings.mode !== "original" && (
        <div className="space-y-3">
          <p className="text-sm text-[#3C2415]/70 font-medium">Background Color</p>

          {/* Preset colors */}
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => onChange({ ...settings, color: c.value })}
                className={`w-10 h-10 rounded-full border-2 transition-all ${
                  settings.color === c.value
                    ? "border-[#3C2415] scale-110 shadow-md"
                    : "border-[#3C2415]/10 hover:border-[#3C2415]/30"
                }`}
                style={{ backgroundColor: c.value }}
                title={c.label}
              />
            ))}
          </div>

          {/* Custom color input */}
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={settings.color}
              onChange={(e) => onChange({ ...settings, color: e.target.value })}
              className="w-10 h-10 rounded-lg cursor-pointer border border-[#3C2415]/20"
            />
            <input
              type="text"
              value={settings.color}
              onChange={(e) => {
                const v = e.target.value;
                if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) {
                  onChange({ ...settings, color: v });
                }
              }}
              className="bg-[#F5EDE3] border border-[#3C2415]/20 rounded-xl px-3 py-2 text-sm w-28 font-mono text-[#3C2415] focus:outline-none focus:ring-2 focus:ring-[#3C2415]/30"
              placeholder="#F5EDE3"
            />
            <span className="text-xs text-[#3C2415]/40">Custom color</span>
          </div>
        </div>
      )}
    </div>
  );
}
