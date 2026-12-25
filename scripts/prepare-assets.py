#!/usr/bin/env python3
"""Prepare curated, cropped, and stylized editorial assets for frankfelix.cv."""
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

ROOT = Path("/home/newgenesis/Documents/Repositories/FRANK_PORTFOLIO")
SRC = ROOT / "Frank Pictures"
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)


def save_jpg(img: Image.Image, path: Path, max_w: int = 1200, quality: int = 86):
    img = ImageOps.exif_transpose(img).convert("RGB")
    if img.width > max_w:
        h = int(img.height * (max_w / img.width))
        img = img.resize((max_w, h), Image.Resampling.LANCZOS)
    img.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


def crop_black_bars(img: Image.Image, thresh: int = 20) -> Image.Image:
    """Remove solid black phone screenshot bars (and top phone status bar) cleanly."""
    gray = img.convert("L")
    w, h = gray.size
    # Start scanning below the phone status bar (top 10%) so status icons don't fool the detector
    start_y = int(h * 0.10)
    top = start_y
    for y in range(start_y, h):
        # Require a significant fraction of the row to be non-black (actual photo row)
        bright_count = sum(1 for x in range(0, w, max(1, w // 40)) if gray.getpixel((x, y)) > thresh)
        if bright_count >= 12:
            top = y
            break
    bottom = h - 1
    for y in range(h - 1, top + 20, -1):
        bright_count = sum(1 for x in range(0, w, max(1, w // 40)) if gray.getpixel((x, y)) > thresh)
        if bright_count >= 12:
            bottom = y
            break
    return img.crop((0, min(top + 4, h - 1), w, max(bottom - 4, top + 20)))


def make_halftone_portrait(src_path: Path, out_png: Path, mode: str = "dark"):
    """
    Create a museum-grade editorial stippled/halftone portrait from Frank's
    studio shot (WA0048) with clean chroma-keyed transparent background.
    - mode="dark": positive highlight dots (ivory + warm amber) for dark ground.
    - mode="light": true risograph ink-on-paper dots (ink density = 1 - lum)
      in charcoal ink + burnt-amber midtone accents for warm paper light mode.
    """
    im = ImageOps.exif_transpose(Image.open(src_path)).convert("RGB")
    w, h = im.size
    side = min(w, h)
    im = im.crop(((w - side) // 2, 0, (w + side) // 2, side))
    size = 760
    im = im.resize((size, size), Image.Resampling.LANCZOS)

    # Flood-fill chroma background removal from top/left/right border pixels
    px = im.load()
    bg = bytearray(size * size)
    visited = bytearray(size * size)
    stack = []
    for x in range(size):
        stack.append((x, 0))
        stack.append((x, 4))
    for y in range(int(size * 0.65)):
        stack.append((0, y))
        stack.append((size - 1, y))

    while stack:
        x, y = stack.pop()
        idx = y * size + x
        if visited[idx]:
            continue
        visited[idx] = 1
        r, g, b = px[x, y]
        chroma_purple = (b - g) + 0.55 * (r - g)
        in_face_box = (size * 0.28 < x < size * 0.72) and (size * 0.14 < y < size * 0.64)
        # Strict purple threshold inside the face box (protects blue rim light on left cheek),
        # relaxed vignette-purple threshold in the outer studio backdrop corners.
        is_backdrop = (
            (chroma_purple > 95 and b > 140 and r > 110 and g < 115)
            if in_face_box
            else (chroma_purple > 70 and b > 95 and r > 68 and g < 120)
        )
        if is_backdrop:
            bg[idx] = 1
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < size and 0 <= ny < size and not visited[ny * size + nx]:
                    stack.append((nx, ny))

    mask = Image.new("L", (size, size), 255)
    mpx = mask.load()
    for y in range(size):
        for x in range(size):
            if bg[y * size + x]:
                mpx[x, y] = 0

    # Erode 2px to remove purple fringe, then feather smoothly
    mask = mask.filter(ImageFilter.MinFilter(size=5))
    mask = mask.filter(ImageFilter.GaussianBlur(radius=4))

    # Gentle bottom & side fade so shoulders dissolve naturally on ground
    mpx = mask.load()
    for y in range(size):
        bottom_fade = 1.0
        if y > size * 0.78:
            bottom_fade = max(0.0, 1.0 - (y - size * 0.78) / (size * 0.22))
        for x in range(size):
            edge_x = min(x, size - 1 - x) / (size * 0.05)
            mpx[x, y] = int(mpx[x, y] * bottom_fade * min(1.0, edge_x))

    # Balanced skin-preserving luminance across both warm-lit right side & blue-lit left side
    gray = Image.new("L", (size, size))
    gpx = gray.load()
    for y in range(size):
        for x in range(size):
            r, g, b = px[x, y]
            lum = int(min(255, 0.38 * r + 0.34 * g + 0.28 * b))
            gpx[x, y] = lum

    # Gentle S-curve / contrast without blowing out highlights
    gray = ImageOps.autocontrast(gray, cutoff=1)
    gray = ImageEnhance.Contrast(gray).enhance(1.04 if mode == "light" else 1.18)

    # Fine 4px rotated editorial halftone screen
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(out)

    step = 4
    angle = math.radians(30)
    cos_a, sin_a = math.cos(angle), math.sin(angle)
    cx, cy = size / 2, size / 2

    gpx = gray.load()
    mpx = mask.load()

    bound = int(size * 0.76)
    for gy in range(-bound, bound, step):
        for gx in range(-bound, bound, step):
            x = int(cx + gx * cos_a - gy * sin_a)
            y = int(cy + gx * sin_a + gy * cos_a)
            if 0 <= x < size and 0 <= y < size:
                a = mpx[x, y]
                if a < 16:
                    continue
                lum = gpx[x, y] / 255.0

                if mode == "light":
                    # True risograph ink-on-paper halftone with airy midtones so
                    # both eyes, cheekbones, nose, and jawline read unmistakably.
                    ink = 1.0 - lum
                    curved = 0.16 + 0.74 * (ink ** 1.05)
                    radius = (step * 0.49) * min(0.88, curved)
                    if radius < 0.40:
                        continue

                    if ink > 0.72:
                        # Deep charcoal ink for hair, pupils, jacket folds
                        col = (20, 19, 18, int(a * 0.92))
                    elif ink > 0.40:
                        # Warm charcoal-espresso midtones for clean facial modeling
                        col = (46, 40, 36, int(a * 0.84))
                    elif ink > 0.18:
                        # Subtle burnt-amber / umber print register in warm skin mid-highlights
                        col = (156, 74, 42, int(a * 0.72))
                    else:
                        # Delicate warm stipple floor so brightest cheek/forehead stays modeled
                        col = (196, 98, 56, int(a * 0.46))
                else:
                    # Compress extreme highlights slightly so facial features stay crisp and dotted
                    capped = min(0.86, lum)
                    dot_val = max(0.16, capped ** 0.92)
                    radius = (step * 0.50) * dot_val
                    if radius < 0.45:
                        continue

                    if lum > 0.62:
                        col = (242, 237, 228, int(a * 0.94))
                    elif lum > 0.30:
                        col = (224, 206, 186, int(a * 0.86))
                    else:
                        # Subtle burnt-amber print ink in shadows & jacket folds
                        col = (206, 118, 76, int(a * 0.56))

                draw.ellipse(
                    (x - radius, y - radius, x + radius, y + radius),
                    fill=col,
                )

    out.save(out_png, "PNG", optimize=True)


def alpha_key_white_bg(src_path: Path, out_png: Path):
    """Cleanly remove solid white background from generated studio headphones PNG."""
    im = Image.open(src_path).convert("RGBA")
    w, h = im.size
    px = im.load()

    # Flood-fill from corners to find connected white background
    visited = bytearray(w * h)
    stack = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    bg = bytearray(w * h)

    while stack:
        x, y = stack.pop()
        idx = y * w + x
        if visited[idx]:
            continue
        visited[idx] = 1
        r, g, b, _ = px[x, y]
        # Pure/near-white background threshold
        if r > 232 and g > 232 and b > 232 and max(r, g, b) - min(r, g, b) < 18:
            bg[idx] = 1
            if x > 0:
                stack.append((x - 1, y))
            if x + 1 < w:
                stack.append((x + 1, y))
            if y > 0:
                stack.append((x, y - 1))
            if y + 1 < h:
                stack.append((x, y + 1))

    # Apply alpha with soft anti-aliased fringe
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if bg[idx]:
                px[x, y] = (0, 0, 0, 0)
            else:
                r, g, b, a = px[x, y]
                # Soften 1-2px bright fringe touching bg
                near_bg = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and bg[ny * w + nx]:
                        near_bg = True
                        break
                if near_bg and r > 205 and g > 205 and b > 205:
                    px[x, y] = (r, g, b, 60)

    # Trim transparent bounds
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    if im.width > 560:
        im = im.resize((560, int(im.height * 560 / im.width)), Image.Resampling.LANCZOS)
    im.save(out_png, "PNG", optimize=True)


def make_og_image(dither_portrait: Path, out_og: Path):
    """Generate a crisp 1200x630 Open Graph reveal card for frankfelix.cv."""
    W, H = 1200, 630
    og = Image.new("RGBA", (W, H), (13, 13, 15, 255))
    draw = ImageDraw.Draw(og)

    # Subtle dot matrix grid on the right third only (never overlapping text)
    for gx in range(740, W, 24):
        for gy in range(28, H - 24, 24):
            draw.ellipse((gx - 1, gy - 1, gx + 1, gy + 1), fill=(255, 255, 255, 16))

    # Warm burnt-amber accent rail along bottom
    draw.rectangle((0, H - 10, W, H), fill=(232, 93, 42, 255))

    # Paste stylized halftone portrait on right
    if dither_portrait.exists():
        port = Image.open(dither_portrait).convert("RGBA")
        port = port.resize((500, 500), Image.Resampling.LANCZOS)
        og.alpha_composite(port, (680, 72))

    # Load fallback system font cleanly
    font_candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    reg_candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    bold_path = next((p for p in font_candidates if os.path.exists(p)), None)
    reg_path = next((p for p in reg_candidates if os.path.exists(p)), None)

    f_eyebrow = ImageFont.truetype(bold_path, 20) if bold_path else ImageFont.load_default()
    f_title = ImageFont.truetype(bold_path, 66) if bold_path else ImageFont.load_default()
    f_sub = ImageFont.truetype(reg_path, 26) if reg_path else ImageFont.load_default()
    f_meta = ImageFont.truetype(reg_path, 20) if reg_path else ImageFont.load_default()

    draw.text((76, 86), "FRANKFELIX.CV", fill=(232, 93, 42, 255), font=f_eyebrow)
    draw.text((76, 138), "Frank-Felix", fill=(244, 240, 232, 255), font=f_title)
    draw.text((76, 214), "Felix.", fill=(244, 240, 232, 255), font=f_title)

    draw.text(
        (76, 326),
        "Senior AI Engineer & Cloud Architect",
        fill=(214, 210, 202, 255),
        font=f_sub,
    )
    draw.text(
        (76, 366),
        "Creative stuck in AI engineer's clothing.",
        fill=(154, 150, 144, 255),
        font=f_sub,
    )

    draw.text(
        (76, 514),
        "BFREE  ·  10x Cloud Certified  ·  AWS Community Builder  ·  Lagos, NG",
        fill=(182, 178, 170, 255),
        font=f_meta,
    )
    draw.text(
        (76, 550),
        "llms.txt ready  ·  Agentic AI  ·  Afrobeats",
        fill=(232, 93, 42, 220),
        font=f_meta,
    )

    og.convert("RGB").save(out_og, "PNG", optimize=True)


def main():
    # 1. Hero halftone portraits from WA0048 (dark + light risograph variants)
    make_halftone_portrait(SRC / "IMG-20261225-WA0048.jpg", OUT / "frank-hero-dither.png", mode="dark")
    make_halftone_portrait(SRC / "IMG-20261225-WA0048.jpg", OUT / "frank-hero-dither-light.png", mode="light")

    # 2. Cropped monochrome AWS Community Day stage photo (WA0058)
    stage = ImageOps.exif_transpose(Image.open(SRC / "IMG-20261225-WA0058.jpg"))
    stage = crop_black_bars(stage)
    save_jpg(stage, OUT / "frank-stage-aws.jpg", max_w=1200)

    # 3. Deep-work editorial photo (WA0054)
    save_jpg(Image.open(SRC / "IMG-20261225-WA0054.jpg"), OUT / "frank-deep-work.jpg", max_w=1100)

    # 4. Guitar & keyboard photo (WA0057)
    save_jpg(Image.open(SRC / "IMG-20261225-WA0057.jpg"), OUT / "frank-music.jpg", max_w=1100)

    # 5. Curated 10 "In the Field" moments (5 per row for 2-row infinite marquee)
    field_map = {
        "IMG-20261225-WA0059.jpg": "field-gitex.jpg",
        "WA_1798204789297.jpeg": "field-cafeone-agents.jpg",
        "WA_1798204787111.jpeg": "field-kigali.jpg",
        "IMG-20261225-WA0046.jpg": "field-huawei.jpg",
        "IMG-20261225-WA0045.jpg": "field-aws-panel.jpg",
        "IMG-20261225-WA0056.jpg": "field-moonshot.jpg",
        "IMG-20261225-WA0053.jpg": "field-indaba.jpg",
        "WA_1798204785593.jpeg": "field-shanghai-roastery.jpg",
        "IMG-20261225-WA0055.jpg": "field-aws-kit.jpg",
        "IMG-20261225-WA0052.jpg": "field-devfest.jpg",
    }
    for src_name, dst_name in field_map.items():
        save_jpg(Image.open(SRC / src_name), OUT / dst_name, max_w=1200)

    # 5b. Clean workplace logos for tactile 3D company pills
    logos_out = OUT / "logos"
    logos_out.mkdir(parents=True, exist_ok=True)
    for src_logo, dst_logo in [
        ("bfree-no-background-logo.png", "bfree.png"),
        ("rubies-2.jpeg", "rubies-mark.png"),
        ("qucoon-logo-2.png", "qucoon-mark.png"),
        ("univaciti1_logo.jpeg", "univaciti.png"),
    ]:
        lim = Image.open(SRC / src_logo).convert("RGBA")
        # Qucoon logo has a solid white background — cleanly key it to true alpha
        # using chroma-preserving softness so the red Q mark has zero white halo.
        if dst_logo == "qucoon-mark.png":
            px = lim.load()
            lw, lh = lim.size
            for y in range(lh):
                for x in range(lw):
                    r, g, b, a = px[x, y]
                    # Pure/near-white pixels become transparent; anti-aliased pink edges
                    # get proportional alpha with clean Qucoon crimson RGB so there is no white fringe.
                    whiteness = min(r, g, b)
                    if whiteness >= 245:
                        px[x, y] = (0, 0, 0, 0)
                    elif r > g + 10:
                        # Smooth anti-aliased red pixel
                        alpha = int(min(255, max(0, (255 - whiteness) * 1.15)))
                        px[x, y] = (204, 14, 24, alpha)
                    else:
                        px[x, y] = (0, 0, 0, 0)
        bbox = lim.getbbox()
        if bbox:
            lim = lim.crop(bbox)
        lim.thumbnail((320, 140), Image.Resampling.LANCZOS)
        lim.save(logos_out / dst_logo, "PNG", optimize=True)

    # 5c. Crop bold standalone BFREE "B" icon mark (strip wordmark text by finding first vertical empty gap)
    bfree_im = Image.open(SRC / "bfree-no-background-logo.png").convert("RGBA")
    bfree_bbox = bfree_im.getbbox()
    if bfree_bbox:
        bfree_im = bfree_im.crop(bfree_bbox)
    bw, bh = bfree_im.size
    bpx = bfree_im.load()
    split_x = int(bw * 0.36)
    seen_ink = False
    for x in range(bw):
        col_has_ink = any(bpx[x, y][3] > 20 for y in range(bh))
        if col_has_ink:
            seen_ink = True
        elif seen_ink and x > int(bw * 0.15):
            split_x = x
            break
    bfree_mark = bfree_im.crop((0, 0, split_x, bh))
    bm_bbox = bfree_mark.getbbox()
    if bm_bbox:
        bfree_mark = bfree_mark.crop(bm_bbox)
    bfree_mark.thumbnail((160, 160), Image.Resampling.LANCZOS)
    bfree_mark.save(logos_out / "bfree-mark.png", "PNG", optimize=True)

    # 5d. Cut out DSN icon mark (blue burst + green Nigeria map) cleanly from banner, removing corner fluff & white bg
    dsn_im = Image.open(SRC / "data_science_nigeira.jpeg").convert("RGBA")
    dw, dh = dsn_im.size
    # Crop strictly around the blue burst + green Nigeria map icon (excluding corner network lines & small tagline)
    dsn_crop = dsn_im.crop((int(dw * 0.11), int(dh * 0.29), int(dw * 0.49), int(dh * 0.68)))
    dpx = dsn_crop.load()
    cw, ch = dsn_crop.size
    for y in range(ch):
        for x in range(cw):
            r, g, b, a = dpx[x, y]
            # Remove solid white background cleanly while preserving blue burst & green map
            if r > 236 and g > 236 and b > 236:
                dpx[x, y] = (0, 0, 0, 0)
    dbbox = dsn_crop.getbbox()
    if dbbox:
        dsn_crop = dsn_crop.crop(dbbox)
    dsn_crop.thumbnail((160, 160), Image.Resampling.LANCZOS)
    dsn_crop.save(logos_out / "dsn-mark.png", "PNG", optimize=True)

    # 6. Footer headphones alpha-key (if generated already)
    hp_raw = ROOT / "assets-src" / "footer-headphones-raw.png"
    if hp_raw.exists():
        alpha_key_white_bg(hp_raw, OUT / "footer-headphones.png")

    # 7. OG reveal image
    make_og_image(OUT / "frank-hero-dither.png", ROOT / "public" / "og-image.png")
    print("Prepared all assets in", OUT)


if __name__ == "__main__":
    main()
