#!/usr/bin/env python3
"""
Creates 7 richly shaded 1280x720 WebP stage backdrops in public/assets/scenes/
matching the 3D atmospheric lighting and proscenium depth of Hallaym Studio venues.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "assets" / "scenes"
W, H = 1280, 720


def radial_bg(c_center, c_edge, cy=0.35):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = (xx - W * 0.56) / (W * 0.6)
    dy = (yy - H * cy) / (H * 0.7)
    d = np.clip(np.sqrt(dx * dx + dy * dy), 0, 1)[..., None]
    arr = np.array(c_center, dtype=np.float32) * (1 - d) + np.array(c_edge, dtype=np.float32) * d
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB").convert("RGBA")


def vgrad_rect(im, box, top_c, bot_c, radius=0):
    x0, y0, x1, y1 = box
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    arr = np.array(top_c, dtype=np.float32) * (1 - t) + np.array(bot_c, dtype=np.float32) * t
    strip = np.repeat(arr, w, axis=1).astype(np.uint8)
    patch = Image.fromarray(strip, "RGBA")
    if radius > 0:
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius=radius, fill=255)
        im.paste(patch, (x0, y0), mask)
    else:
        im.paste(patch, (x0, y0), patch)


def draw_stage_architecture(im, floor_top, floor_bot, deck_top, deck_bot, pillar_hi, pillar_lo, trim, glow_rgb, prosc=(325, 1135)):
    x0, x1 = prosc
    # Rich perspective floor
    vgrad_rect(im, (0, 550, W, H), floor_top, floor_bot)
    d = ImageDraw.Draw(im, "RGBA")
    for i in range(-10, 16):
        xt = W * 0.55 + i * 68
        xb = W * 0.55 + i * 140
        d.line((xt, 550, xb, H), fill=(10, 8, 18, 65), width=2)
        d.line((xt + 2, 550, xb + 2, H), fill=(255, 224, 170, 22), width=1)

    # Raised 3D stage deck
    deck_mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(deck_mask).polygon([(x0 - 30, 466), (x1 + 30, 466), (x1 + 52, 530), (x0 - 52, 530)], fill=255)
    deck_grad = Image.new("RGBA", (W, H))
    vgrad_rect(deck_grad, (x0 - 55, 466, x1 + 55, 530), deck_top, deck_bot)
    im.paste(deck_grad, (0, 0), deck_mask)

    # Stage apron with gold/metallic moldings
    vgrad_rect(im, (x0 - 52, 530, x1 + 52, 566), (deck_bot[0] // 2 + 12, deck_bot[1] // 2 + 12, deck_bot[2] // 2 + 16, 255), (12, 10, 18, 255))
    d = ImageDraw.Draw(im, "RGBA")
    d.line((x0 - 30, 466, x1 + 30, 466), fill=trim + (190,), width=3)
    d.line((x0 - 52, 530, x1 + 52, 530), fill=trim + (240,), width=4)
    d.line((x0 - 52, 565, x1 + 52, 565), fill=(0, 0, 0, 180), width=3)

    # Recessed stage back wall shadow & warm spotlight cone
    spot = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(spot)
    cx = (x0 + x1) // 2
    sd.polygon([(cx - 45, 76), (cx + 45, 76), (cx + 300, 515), (cx - 300, 515)], fill=glow_rgb + (58,))
    sd.ellipse((cx - 260, 468, cx + 260, 530), fill=glow_rgb + (48,))
    spot = spot.filter(ImageFilter.GaussianBlur(radius=34))
    im.paste(spot, (0, 0), spot)

    # 3D shaded side pillars + arch header
    for px0, px1 in [(x0 - 56, x0 - 4), (x1 + 4, x1 + 56)]:
        vgrad_rect(im, (px0, 56, px1, 564), pillar_hi, pillar_lo)
        d = ImageDraw.Draw(im, "RGBA")
        d.line((px0 + 4, 60, px0 + 4, 560), fill=(255, 240, 200, 75), width=2)
        d.rectangle((px0 - 4, 540, px1 + 4, 566), fill=pillar_lo, outline=trim + (200,), width=2)
        d.rectangle((px0 - 4, 56, px1 + 4, 86), fill=pillar_hi, outline=trim + (220,), width=2)
    vgrad_rect(im, (x0 - 62, 34, x1 + 62, 82), pillar_hi, pillar_lo, radius=8)
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle((x0 - 62, 34, x1 + 62, 82), radius=8, outline=trim + (220,), width=3)


def make_auditorium():
    im = radial_bg((36, 68, 118), (12, 22, 42))
    d = ImageDraw.Draw(im, "RGBA")
    # Acoustic wood/slate wall ribs
    for x in range(30, 280, 42):
        vgrad_rect(im, (x, 85, x + 26, 545), (38, 66, 102, 220), (18, 32, 54, 240), radius=4)
    # Recessed acoustic screen inside stage
    vgrad_rect(im, (335, 92, 1125, 464), (16, 36, 66, 235), (8, 18, 36, 250), radius=10)
    draw_stage_architecture(im, (82, 56, 40, 255), (34, 22, 16, 255), (144, 96, 62, 255), (84, 52, 34, 255), (42, 72, 118, 255), (20, 34, 62, 255), (235, 198, 126), (255, 218, 148))
    return im


def make_tv_studio():
    im = radial_bg((42, 28, 92), (10, 12, 32))
    d = ImageDraw.Draw(im, "RGBA")
    # Soft bokeh studio rings
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for r, a in [(240, 26), (170, 36), (110, 48)]:
        gd.ellipse((730 - r, 265 - r, 730 + r, 265 + r), outline=(105, 228, 255, a), width=10)
    gd.ellipse((55, 140, 235, 320), fill=(255, 105, 195, 36))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=8))
    im.paste(glow, (0, 0), glow)
    vgrad_rect(im, (335, 92, 1125, 464), (20, 24, 64, 235), (10, 12, 34, 250), radius=14)
    draw_stage_architecture(im, (34, 40, 74, 255), (14, 16, 34, 255), (56, 66, 118, 255), (26, 32, 64, 255), (38, 44, 92, 255), (18, 20, 46, 255), (120, 234, 255), (140, 228, 255))
    return im


def make_library():
    im = radial_bg((74, 46, 30), (24, 14, 10))
    d = ImageDraw.Draw(im, "RGBA")
    for bx in [28, 110, 192]:
        vgrad_rect(im, (bx, 75, bx + 70, 550), (78, 46, 26, 255), (42, 24, 14, 255), radius=4)
        for sy in range(125, 515, 62):
            d.rectangle((bx + 5, sy, bx + 65, sy + 5), fill=(198, 146, 78, 220))
            for k in range(bx + 7, bx + 58, 9):
                bh = 34 + (k * 7 + sy) % 14
                col = [(158, 52, 48), (48, 108, 76), (54, 78, 134), (176, 126, 46)][(k + sy) % 4]
                d.rectangle((k, sy - bh, k + 7, sy), fill=col + (245,))
    # Warm reading lamp glow on left
    lamp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(lamp).ellipse((40, 220, 260, 440), fill=(255, 204, 110, 42))
    lamp = lamp.filter(ImageFilter.GaussianBlur(radius=30))
    im.paste(lamp, (0, 0), lamp)
    vgrad_rect(im, (335, 92, 1125, 464), (32, 52, 42, 240), (16, 28, 22, 250), radius=8)
    draw_stage_architecture(im, (98, 62, 36, 255), (44, 26, 16, 255), (138, 88, 52, 255), (78, 46, 26, 255), (86, 52, 30, 255), (46, 26, 16, 255), (232, 186, 112), (255, 212, 132))
    return im


def make_business():
    im = radial_bg((36, 58, 92), (12, 20, 34))
    d = ImageDraw.Draw(im, "RGBA")
    for x, h in [(28, 320), (84, 390), (144, 270), (204, 340), (1186, 350), (1234, 280)]:
        vgrad_rect(im, (x, 545 - h, x + 46, 545), (54, 88, 132, 190), (22, 38, 64, 220))
        for wy in range(545 - h + 18, 520, 26):
            d.rectangle((x + 8, wy, x + 38, wy + 8), fill=(195, 228, 255, 65))
    vgrad_rect(im, (335, 92, 1125, 464), (20, 34, 56, 240), (10, 18, 32, 250), radius=8)
    draw_stage_architecture(im, (68, 72, 86, 255), (28, 32, 40, 255), (104, 110, 126, 255), (56, 60, 72, 255), (42, 56, 84, 255), (20, 28, 44, 255), (235, 198, 120), (242, 224, 185))
    return im


def make_science():
    im = radial_bg((18, 68, 82), (8, 24, 34))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((60, 210, 240, 390), fill=(72, 245, 218, 45))
    gd.ellipse((1100, 180, 1250, 330), fill=(88, 210, 255, 38))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=28))
    im.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(im, "RGBA")
    for x in range(40, 280, 56):
        d.rounded_rectangle((x, 120, x + 38, 460), radius=8, fill=(14, 46, 58, 180), outline=(92, 238, 214, 90), width=2)
    vgrad_rect(im, (335, 92, 1125, 464), (10, 40, 52, 235), (6, 22, 30, 250), radius=12)
    draw_stage_architecture(im, (42, 64, 74, 255), (16, 26, 32, 255), (68, 102, 114, 255), (34, 54, 62, 255), (24, 64, 78, 255), (12, 32, 42, 255), (108, 244, 220), (150, 250, 236))
    return im


def make_economy():
    im = radial_bg((32, 52, 92), (10, 18, 36))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    pts = [(40, 440), (110, 385), (170, 405), (245, 310), (305, 325)]
    gd.line(pts, fill=(255, 208, 104, 150), width=6)
    glow = glow.filter(ImageFilter.GaussianBlur(radius=4))
    im.paste(glow, (0, 0), glow)
    vgrad_rect(im, (335, 92, 1125, 464), (18, 28, 54, 240), (10, 16, 32, 250), radius=10)
    draw_stage_architecture(im, (66, 52, 40, 255), (26, 20, 16, 255), (116, 86, 52, 255), (64, 46, 28, 255), (32, 48, 84, 255), (16, 24, 46, 255), (248, 204, 108), (255, 222, 148))
    return im


def make_minimal():
    im = radial_bg((44, 48, 66), (14, 16, 24))
    vgrad_rect(im, (335, 92, 1125, 464), (24, 28, 40, 235), (14, 16, 24, 250), radius=10)
    draw_stage_architecture(im, (52, 56, 68, 255), (22, 24, 30, 255), (86, 92, 108, 255), (46, 50, 60, 255), (44, 48, 64, 255), (22, 24, 34, 255), (220, 224, 236), (235, 238, 250))
    return im


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    builders = {
        "auditorium": make_auditorium,
        "tv_studio": make_tv_studio,
        "library": make_library,
        "business_conf": make_business,
        "science_lab": make_science,
        "economy_hub": make_economy,
        "minimal_stage": make_minimal,
    }
    for name, fn in builders.items():
        fn().convert("RGB").save(OUT / f"{name}.webp", "WEBP", quality=88, method=6)
    print("Built 7 shaded 3D venues in", OUT)


if __name__ == "__main__":
    main()
