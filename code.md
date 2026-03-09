from PIL import Image, ImageDraw, ImageFont, ImageOps
from moviepy import ImageClip, CompositeVideoClip, concatenate_videoclips
import os, textwrap, math

# Paths from uploaded images
paths = [
    "/mnt/data/IMG_2350.jpg",  # stacked hero
    "/mnt/data/844a7712-35f6-4015-be42-3161621e2021.JPG",  # heart cookies
    "/mnt/data/49e2e0c9-49c6-4b72-b7f1-8936178065f4.JPG",  # powdered maamoul
    "/mnt/data/7d710e27-a4a9-49ec-a247-c1bd22638140.JPG",  # mixed tray
    "/mnt/data/9658f326-5f2b-4c74-bad5-7f563fda5665 2.JPG",  # dark sweets
    "/mnt/data/IMG_3907.jpg",  # pink packaging
]

texts = [
    "حلويات العيد من MK Sweety",
    "تشكيلة أنيقة بطعم يميز ضيافتكم",
    "معمول وبسكويت محضّر بعناية",
    "خيارات متنوعة للضيافة والهدايا",
    "تغليف فاخر يليق بالعيد",
    "اطلبوا الآن قبل اكتمال الحجوزات",
]

W, H = 1080, 1920
font_main = "/usr/share/fonts/truetype/noto/NotoSansArabic-ExtraCondensed.ttf"
font_latin = "/usr/share/fonts/opentype/inter/InterDisplay-MediumItalic.otf"
out_dir = "/mnt/data/reel_frames"
os.makedirs(out_dir, exist_ok=True)

def fit_and_crop(img, w=W, h=H):
    img = ImageOps.exif_transpose(img).convert("RGB")
    scale = max(w / img.width, h / img.height)
    new_size = (int(img.width * scale), int(img.height * scale))
    img = img.resize(new_size, Image.Resampling.LANCZOS)
    left = (img.width - w) // 2
    top = (img.height - h) // 2
    return img.crop((left, top, left + w, top + h))

def draw_text_box(base, text, website=None):
    img = base.copy().convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)

    # bottom soft panel
    panel_h = 360 if website else 300
    y0 = H - panel_h - 80
    d.rounded_rectangle((70, y0, W - 70, H - 80), radius=38, fill=(245, 237, 227, 205))

    # main text
    # Try larger font first and reduce if needed
    size = 78
    while size >= 42:
        font = ImageFont.truetype(font_main, size=size)
        probe = ImageDraw.Draw(Image.new("RGBA", (W, H)))
        bbox = probe.textbbox((0, 0), text, font=font, direction="rtl", align="right")
        tw = bbox[2] - bbox[0]
        if tw <= W - 220:
            break
        size -= 4

    x_text = W - 110
    y_text = y0 + 65
    d.text((x_text, y_text), text, font=font, fill=(60, 36, 21, 255), direction="rtl", align="right", anchor="ra")

    if website:
        font_web = ImageFont.truetype(font_latin, size=48)
        d.text((W//2, y0 + 200), website, font=font_web, fill=(60, 36, 21, 255), anchor="ma")
        font_sub = ImageFont.truetype(font_main, size=44)
        d.text((W//2, y0 + 265), "Order now", font=font_sub, fill=(120, 90, 70, 255), anchor="ma")

    # subtle top brand tag
    brand_font = ImageFont.truetype(font_latin, size=40)
    d.text((W//2, 85), "MK SWEETY", font=brand_font, fill=(255,255,255,230), anchor="ma")

    return Image.alpha_composite(img, overlay).convert("RGB")

# Create slide images
slide_files = []
for i, (p, t) in enumerate(zip(paths, texts), start=1):
    img = fit_and_crop(Image.open(p))
    final = draw_text_box(img, t)
    fp = os.path.join(out_dir, f"slide_{i}.jpg")
    final.save(fp, quality=95)
    slide_files.append(fp)

# Outro card
outro = Image.new("RGB", (W, H), (245, 237, 227))
d = ImageDraw.Draw(outro)
font_brand = ImageFont.truetype(font_latin, size=120)
font_ar = ImageFont.truetype(font_main, size=64)
font_site = ImageFont.truetype(font_latin, size=52)

d.text((W//2, 500), "MK", font=font_brand, fill=(60, 36, 21), anchor="ma")
d.text((W//2, 620), "SWEETY", font=font_site, fill=(130, 105, 80), anchor="ma")
d.text((W//2, 900), "طلبات العيد متاحة الآن", font=font_ar, fill=(60, 36, 21), anchor="ma", direction="rtl")
d.text((W//2, 1040), "mksweety.shop", font=font_site, fill=(60, 36, 21), anchor="ma")
d.text((W//2, 1140), "Shop online", font=font_ar, fill=(130, 105, 80), anchor="ma")
outro_fp = os.path.join(out_dir, "slide_outro.jpg")
outro.save(outro_fp, quality=95)
slide_files.append(outro_fp)

# Build video
durations = [2.2, 2.0, 2.0, 2.0, 2.0, 2.2, 2.3]  # ~14.7 sec
clips = []
for idx, (fp, dur) in enumerate(zip(slide_files, durations)):
    clip = ImageClip(fp).with_duration(dur)
    if idx != 0:
        clip = clip.with_effects([])
    clips.append(clip)

video = concatenate_videoclips(clips, method="compose", padding=-0.35)

out_mp4 = "/mnt/data/mk_sweety_reel_exact_images.mp4"
video.write_videofile(out_mp4, fps=30, codec="libx264", audio=False, preset="medium")

print(f"Created: {out_mp4}")