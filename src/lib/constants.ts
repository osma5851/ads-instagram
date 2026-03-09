import path from "path";

// Dimensions (Instagram Reel)
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

// Colors
export const BRAND_CREAM = "#F5EDE3";
export const BRAND_BROWN = "#3C2415";
export const BRAND_BROWN_RGB = { r: 60, g: 36, b: 21 };
export const BRAND_CREAM_RGB = { r: 245, g: 237, b: 227 };
export const PANEL_COLOR = "rgba(245, 237, 227, 0.80)";
export const BRAND_TEXT_MUTED = { r: 130, g: 105, b: 80 };

// Font paths
export const FONTS_DIR = path.join(process.cwd(), "fonts");
export const FONT_ARABIC = path.join(FONTS_DIR, "NotoSansArabic-ExtraCondensed.ttf");
export const FONT_LATIN = path.join(FONTS_DIR, "InterDisplay-MediumItalic.otf");

// Default Arabic captions
export const DEFAULT_CAPTIONS = [
  "حلويات العيد من MK Sweety",
  "تشكيلة أنيقة بطعم يميز ضيافتكم",
  "معمول وبسكويت محضّر بعناية",
  "خيارات متنوعة للضيافة والهدايا",
  "تغليف فاخر يليق بالعيد",
  "اطلبوا الآن قبل اكتمال الحجوزات",
];

// Slide durations in seconds
export const SLIDE_DURATIONS = [2.2, 2.0, 2.0, 2.0, 2.0, 2.2, 2.3];

// Video encoding
export const VIDEO_FPS = 30;
export const VIDEO_CODEC = "libx264";
export const VIDEO_PRESET = "ultrafast";

// Outro card text
export const OUTRO_BRAND_NAME = "MK";
export const OUTRO_BRAND_SUB = "SWEETY";
export const OUTRO_ARABIC = "طلبات العيد متاحة الآن";
export const OUTRO_WEBSITE = "mksweety.shop";
export const OUTRO_CTA = "Shop online";

// Panel dimensions
export const PANEL_HEIGHT = 300;
export const PANEL_RADIUS = 38;
export const PANEL_MARGIN_X = 70;
export const PANEL_MARGIN_BOTTOM = 80;

// Max images
export const MAX_IMAGES = 6;
