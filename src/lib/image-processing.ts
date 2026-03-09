import sharp from "sharp";
import { createCanvas, CanvasRenderingContext2D } from "canvas";
import { ensureFontsRegistered } from "./font-manager";
import {
  REEL_WIDTH,
  REEL_HEIGHT,
  BRAND_BROWN_RGB,
  BRAND_CREAM_RGB,
  BRAND_TEXT_MUTED,
  PANEL_HEIGHT,
  PANEL_RADIUS,
  PANEL_MARGIN_X,
  PANEL_MARGIN_BOTTOM,
  OUTRO_BRAND_NAME,
  OUTRO_BRAND_SUB,
  OUTRO_ARABIC,
  OUTRO_WEBSITE,
  OUTRO_CTA,
} from "./constants";
import type { BackgroundMode } from "@/types";

const W = REEL_WIDTH;
const H = REEL_HEIGHT;

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

/**
 * Resize and crop image to fill 1080x1920 (cover mode)
 */
export async function fitAndCrop(imageBuffer: Buffer): Promise<Buffer> {
  return sharp(imageBuffer)
    .rotate()
    .resize(W, H, { fit: "cover", position: "centre" })
    .png()
    .toBuffer();
}

/**
 * Create a solid color background with the product image centered (contain mode)
 */
export async function solidBackground(imageBuffer: Buffer, bgColor: string): Promise<Buffer> {
  const { r, g, b } = hexToRgb(bgColor);
  return sharp(imageBuffer)
    .rotate()
    .resize(W, H, {
      fit: "contain",
      position: "centre",
      background: { r, g, b, alpha: 1 },
    })
    .png()
    .toBuffer();
}

/**
 * Remove background by trimming uniform edges, then place on solid color.
 */
export async function removeBackground(imageBuffer: Buffer, bgColor: string): Promise<Buffer> {
  const { r, g, b } = hexToRgb(bgColor);

  const trimmed = await sharp(imageBuffer)
    .rotate()
    .trim({ threshold: 30 })
    .png()
    .toBuffer();

  const padW = Math.round(W * 0.8);
  const padH = Math.round(H * 0.7);

  const product = await sharp(trimmed)
    .resize(padW, padH, { fit: "inside", position: "centre" })
    .png()
    .toBuffer();

  const productMeta = await sharp(product).metadata();
  const pW = productMeta.width || padW;
  const pH = productMeta.height || padH;

  return sharp({
    create: { width: W, height: H, channels: 4, background: { r, g, b, alpha: 255 } },
  })
    .composite([{
      input: product,
      left: Math.round((W - pW) / 2),
      top: Math.round((H - pH) / 2),
    }])
    .png()
    .toBuffer();
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * Create a transparent overlay PNG with panel + text (no background image).
 * This is composited onto the background via Sharp — much faster than putImageData.
 */
function createOverlayPng(text: string): Buffer {
  ensureFontsRegistered();

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  // Transparent background
  ctx.clearRect(0, 0, W, H);

  // Bottom panel
  const panelH = PANEL_HEIGHT;
  const y0 = H - panelH - PANEL_MARGIN_BOTTOM;
  ctx.fillStyle = `rgba(${BRAND_CREAM_RGB.r}, ${BRAND_CREAM_RGB.g}, ${BRAND_CREAM_RGB.b}, 0.80)`;
  roundedRect(ctx, PANEL_MARGIN_X, y0, W - PANEL_MARGIN_X * 2, panelH, PANEL_RADIUS);

  // Arabic RTL text — find fitting font size
  const { r, g, b } = BRAND_BROWN_RGB;
  let fontSize = 78;
  ctx.textAlign = "right";
  ctx.direction = "rtl";

  while (fontSize >= 42) {
    ctx.font = `${fontSize}px "NotoSansArabic"`;
    const metrics = ctx.measureText(text);
    if (metrics.width <= W - 220) break;
    fontSize -= 4;
  }

  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 1)`;
  ctx.font = `${fontSize}px "NotoSansArabic"`;
  ctx.fillText(text, W - 110, y0 + 65 + fontSize);

  // Top brand tag
  ctx.textAlign = "center";
  ctx.direction = "ltr";
  ctx.font = `italic 500 40px "InterDisplay"`;
  ctx.fillStyle = `rgba(255, 255, 255, 0.90)`;
  ctx.fillText("MK SWEETY", W / 2, 85 + 40);

  return canvas.toBuffer("image/png");
}

/**
 * Draw slide overlay using Sharp composite (fast path — no putImageData)
 */
export async function drawSlideOverlay(
  croppedImageBuffer: Buffer,
  text: string
): Promise<Buffer> {
  const overlayPng = createOverlayPng(text);

  return sharp(croppedImageBuffer)
    .resize(W, H, { fit: "cover", position: "centre" })
    .composite([{ input: overlayPng, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

/**
 * Create the outro/closing card
 */
export async function createOutroCard(): Promise<Buffer> {
  ensureFontsRegistered();

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  // Cream background
  ctx.fillStyle = `rgb(${BRAND_CREAM_RGB.r}, ${BRAND_CREAM_RGB.g}, ${BRAND_CREAM_RGB.b})`;
  ctx.fillRect(0, 0, W, H);

  const { r, g, b } = BRAND_BROWN_RGB;
  const { r: mr, g: mg, b: mb } = BRAND_TEXT_MUTED;

  ctx.textAlign = "center";
  ctx.font = `italic 500 120px "InterDisplay"`;
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillText(OUTRO_BRAND_NAME, W / 2, 500 + 120);

  ctx.font = `italic 500 52px "InterDisplay"`;
  ctx.fillStyle = `rgb(${mr}, ${mg}, ${mb})`;
  ctx.fillText(OUTRO_BRAND_SUB, W / 2, 620 + 52);

  ctx.direction = "rtl";
  ctx.font = `64px "NotoSansArabic"`;
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillText(OUTRO_ARABIC, W / 2, 900 + 64);

  ctx.direction = "ltr";
  ctx.font = `italic 500 52px "InterDisplay"`;
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillText(OUTRO_WEBSITE, W / 2, 1040 + 52);

  ctx.font = `italic 500 44px "InterDisplay"`;
  ctx.fillStyle = `rgb(${mr}, ${mg}, ${mb})`;
  ctx.fillText(OUTRO_CTA, W / 2, 1140 + 44);

  return canvas.toBuffer("image/png");
}

/**
 * Process a single slide: background handling + overlay
 */
export async function processSlide(
  imageBuffer: Buffer,
  caption: string,
  bgMode: BackgroundMode = "original",
  bgColor: string = "#F5EDE3"
): Promise<Buffer> {
  let background: Buffer;

  switch (bgMode) {
    case "solid":
      background = await solidBackground(imageBuffer, bgColor);
      break;
    case "remove":
      background = await removeBackground(imageBuffer, bgColor);
      break;
    case "original":
    default:
      background = await fitAndCrop(imageBuffer);
      break;
  }

  const withOverlay = await drawSlideOverlay(background, caption);
  return sharp(withOverlay).jpeg({ quality: 95 }).toBuffer();
}
