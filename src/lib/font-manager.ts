import { registerFont } from "canvas";
import { FONT_ARABIC, FONT_LATIN } from "./constants";
import fs from "fs";

let fontsRegistered = false;

export function ensureFontsRegistered(): void {
  if (fontsRegistered) return;

  if (fs.existsSync(FONT_ARABIC)) {
    registerFont(FONT_ARABIC, {
      family: "NotoSansArabic",
      weight: "normal",
      style: "normal",
    });
  } else {
    console.warn(`Arabic font not found at ${FONT_ARABIC}`);
  }

  if (fs.existsSync(FONT_LATIN)) {
    registerFont(FONT_LATIN, {
      family: "InterDisplay",
      weight: "500",
      style: "italic",
    });
  } else {
    console.warn(`Latin font not found at ${FONT_LATIN}`);
  }

  fontsRegistered = true;
}
