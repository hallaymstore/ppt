#!/usr/bin/env python3
"""
Extracts clean, non-destructive modular rig parts from copies of the original
Laylo, Zebo, Aziz, and Jasur artwork into public/assets/rig/<character>/.
Original files in public/assets/ and public/models/ are NEVER modified.
"""
import io
import json
import os
import struct
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
RIG_DIR = PUBLIC / "assets" / "rig"


def extract_riv_pngs(riv_path: Path) -> list[Image.Image]:
    data = riv_path.read_bytes()
    sig = b"\x89PNG\r\n\x1a\n"
    iend = b"IEND\xaeB`\x82"
    images = []
    idx = 0
    while True:
        pos = data.find(sig, idx)
        if pos == -1:
            break
        end = data.find(iend, pos)
        if end == -1:
            break
        png_bytes = data[pos : end + 8]
        images.append(Image.open(io.BytesIO(png_bytes)).convert("RGBA"))
        idx = end + 8
    return images


def repair_interior_holes(im: Image.Image) -> Image.Image:
    """Fill small transparent holes completely enclosed by opaque pixels (e.g. Aziz white sleeve)."""
    arr = np.array(im).copy()
    alpha = arr[:, :, 3]
    h, w = alpha.shape
    mask = alpha > 25
    # Flood fill background from image borders
    bg = np.zeros((h, w), dtype=bool)
    stack = [(0, 0), (h - 1, 0), (0, w - 1), (h - 1, w - 1)]
    for y in range(h):
        if not mask[y, 0]:
            stack.append((y, 0))
        if not mask[y, w - 1]:
            stack.append((y, w - 1))
    for x in range(w):
        if not mask[0, x]:
            stack.append((0, x))
        if not mask[h - 1, x]:
            stack.append((h - 1, x))
    while stack:
        cy, cx = stack.pop()
        if cy < 0 or cy >= h or cx < 0 or cx >= w or bg[cy, cx] or mask[cy, cx]:
            continue
        bg[cy, cx] = True
        stack.extend([(cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)])

    holes = (~bg) & (~mask)
    # Do not fill the gap between legs/ankles (bottom third near center)
    holes[int(h * 0.65) :, int(w * 0.42) : int(w * 0.58)] = False
    ys, xs = np.where(holes)
    if len(ys) == 0:
        return im
    # Fill holes with warm soft off-white/average of surrounding opaque neighbors
    for y, x in zip(ys, xs):
        y0, y1 = max(0, y - 4), min(h, y + 5)
        x0, x1 = max(0, x - 4), min(w, x + 5)
        patch = arr[y0:y1, x0:x1]
        valid = patch[patch[:, :, 3] > 180]
        if len(valid):
            col = np.median(valid[:, :3], axis=0).astype(np.uint8)
        else:
            col = np.array([232, 234, 240], dtype=np.uint8)
        arr[y, x, :3] = col
        arr[y, x, 3] = 255
    return Image.fromarray(arr, "RGBA")


def crop_masked(im: Image.Image, box: tuple[int, int, int, int], feather: int = 2,
                exclude_rects: list[tuple[int, int, int, int]] | None = None,
                ellipse_clip: bool = False) -> Image.Image:
    x0, y0, x1, y1 = box
    w, h = im.size
    cx0, cy0 = max(0, x0), max(0, y0)
    cx1, cy1 = min(w, x1), min(h, y1)
    cropped = im.crop((cx0, cy0, cx1, cy1)).copy()
    cw, ch = cropped.size
    mask = Image.new("L", (cw, ch), 0)
    draw = ImageDraw.Draw(mask)
    if ellipse_clip:
        draw.ellipse((feather, feather, cw - feather - 1, ch - feather - 1), fill=255)
    else:
        draw.rectangle((feather, feather, cw - feather - 1, ch - feather - 1), fill=255)
    if exclude_rects:
        for ex0, ey0, ex1, ey1 in exclude_rects:
            rx0, ry0 = ex0 - cx0, ey0 - cy0
            rx1, ry1 = ex1 - cx0, ey1 - cy0
            draw.rectangle((rx0, ry0, rx1, ry1), fill=0)
    if feather > 0:
        mask = mask.filter(ImageFilter.GaussianBlur(radius=feather))
    arr = np.array(cropped)
    m_arr = np.array(mask, dtype=np.float32) / 255.0
    arr[:, :, 3] = np.clip(arr[:, :, 3].astype(np.float32) * m_arr, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def save_webp(im: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=92, method=6)


def make_viseme_strip(base_head: Image.Image, mouth_box: tuple[int, int, int, int],
                      happy_head: Image.Image | None = None,
                      surprised_head: Image.Image | None = None) -> Image.Image:
    """
    Create an 8-cell mouth viseme sprite strip derived from the character's original mouth pixels:
    0: rest, 1: smile, 2: A (wide open), 3: O (round), 4: U (small round),
    5: E (mid-wide), 6: I (narrow smile open), 7: MBP (pressed closed).
    """
    mx0, my0, mx1, my1 = mouth_box
    mw, mh = mx1 - mx0, my1 - my0
    strip = Image.new("RGBA", (mw * 8, mh), (0, 0, 0, 0))
    base_mouth = base_head.crop(mouth_box).copy()
    arr = np.array(base_mouth)
    lip_mask = (arr[:, :, 0] > arr[:, :, 2] + 15) & (arr[:, :, 3] > 200)
    lip_col = tuple(np.median(arr[lip_mask][:, :3], axis=0).astype(int)) if lip_mask.any() else (188, 108, 96)
    dark_mouth = (72, 30, 42, 255)
    tongue_col = (212, 118, 128, 255)
    teeth_col = (252, 245, 238, 255)

    # Create a smoothly interpolated local skin patch from cheek/chin borders below nose
    clean_skin = arr.copy()
    top_row = arr[max(0, mh // 2 - 2), :, :3].astype(np.float32)
    bot_row = arr[mh - 2, :, :3].astype(np.float32)
    for y in range(mh // 2 - 2, mh - 1):
        t = (y - (mh // 2 - 2)) / max(1, mh - 1 - (mh // 2 - 2))
        clean_skin[y, :, :3] = np.clip(top_row * (1 - t) + bot_row * t, 0, 255).astype(np.uint8)
    clean_skin_im = Image.fromarray(clean_skin, "RGBA")

    for idx in range(8):
        if idx == 1 and happy_head is not None:
            cell = happy_head.crop(mouth_box).copy()
        elif idx == 3 and surprised_head is not None:
            cell = surprised_head.crop(mouth_box).copy()
        elif idx == 0:
            cell = base_mouth.copy()
        else:
            cell = base_mouth.copy()
            oval_mask = Image.new("L", (mw, mh), 0)
            ImageDraw.Draw(oval_mask).ellipse((7, mh // 2 - 2, mw - 8, mh - 2), fill=235)
            oval_mask = oval_mask.filter(ImageFilter.GaussianBlur(radius=1.5))
            cell.paste(clean_skin_im, (0, 0), oval_mask)
            # 4x supersampled mouth drawing for silky anti-aliasing
            hi = Image.new("RGBA", (mw * 4, mh * 4), (0, 0, 0, 0))
            draw = ImageDraw.Draw(hi)
            cx, cy = mw * 2, int(mh * 2.35)
            if idx == 1:  # smile
                draw.arc((20, cy - 16, mw * 4 - 20, cy + 16), 15, 165, fill=lip_col + (255,), width=7)
            elif idx == 2:  # A
                draw.ellipse((cx - 22, cy - 14, cx + 22, cy + 18), fill=dark_mouth, outline=lip_col + (255,), width=4)
                draw.chord((cx - 16, cy - 13, cx + 16, cy + 2), 180, 360, fill=teeth_col)
                draw.chord((cx - 14, cy + 2, cx + 14, cy + 17), 0, 180, fill=tongue_col)
            elif idx == 3:  # O
                draw.ellipse((cx - 15, cy - 13, cx + 15, cy + 15), fill=dark_mouth, outline=lip_col + (255,), width=5)
            elif idx == 4:  # U
                draw.ellipse((cx - 10, cy - 10, cx + 10, cy + 12), fill=dark_mouth, outline=lip_col + (255,), width=5)
            elif idx == 5:  # E
                draw.rounded_rectangle((cx - 22, cy - 10, cx + 22, cy + 11), radius=8, fill=dark_mouth, outline=lip_col + (255,), width=4)
                draw.rectangle((cx - 16, cy - 8, cx + 16, cy - 1), fill=teeth_col)
            elif idx == 6:  # I
                draw.rounded_rectangle((cx - 20, cy - 7, cx + 20, cy + 8), radius=6, fill=teeth_col, outline=lip_col + (255,), width=4)
            elif idx == 7:  # MBP closed pressed
                draw.line((cx - 16, cy, cx + 16, cy), fill=lip_col + (255,), width=6)
            hi_down = hi.resize((mw, mh), Image.Resampling.LANCZOS)
            cell.paste(hi_down, (0, 0), hi_down)
        # Feather outer boundary of cell so it blends invisibly into head
        mask = Image.new("L", (mw, mh), 0)
        ImageDraw.Draw(mask).ellipse((1, 1, mw - 2, mh - 2), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(radius=1.5))
        c_arr = np.array(cell)
        c_arr[:, :, 3] = np.minimum(c_arr[:, :, 3], np.array(mask))
        strip.paste(Image.fromarray(c_arr, "RGBA"), (idx * mw, 0))
    return strip


def make_eyelid_patch(head: Image.Image, eye_box: tuple[int, int, int, int]) -> Image.Image:
    ex0, ey0, ex1, ey1 = eye_box
    ew, eh = ex1 - ex0, ey1 - ey0
    # Sample cheek/brow skin just below/above the eye
    arr = np.array(head)
    sample = arr[max(0, ey0 - 4) : ey0, ex0 : ex1, :3]
    skin = tuple(np.median(sample.reshape(-1, 3), axis=0).astype(int)) if sample.size else (235, 185, 160)
    lash = (42, 26, 36, 255)
    lid = Image.new("RGBA", (ew, eh), (0, 0, 0, 0))
    d = ImageDraw.Draw(lid)
    d.ellipse((1, 1, ew - 2, eh - 2), fill=skin + (250,))
    d.arc((2, eh // 2 - 3, ew - 3, eh - 3), 10, 170, fill=lash, width=2)
    mask = Image.new("L", (ew, eh), 0)
    ImageDraw.Draw(mask).ellipse((1, 1, ew - 2, eh - 2), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(radius=1.2))
    l_arr = np.array(lid)
    l_arr[:, :, 3] = np.minimum(l_arr[:, :, 3], np.array(mask))
    return Image.fromarray(l_arr, "RGBA")


def build_laylo():
    out = RIG_DIR / "laylo"
    out.mkdir(parents=True, exist_ok=True)
    acting = Image.open(PUBLIC / "assets" / "cartoon-acting.webp").convert("RGBA")
    face = Image.open(PUBLIC / "assets" / "cartoon-face.webp").convert("RGBA")
    steps = Image.open(PUBLIC / "assets" / "cartoon-steps.webp").convert("RGBA")
    descent = Image.open(PUBLIC / "assets" / "cartoon-descent.webp").convert("RGBA")
    curtain = Image.open(PUBLIC / "assets" / "curtain-girl.webp").convert("RGBA")

    def cell(sheet, idx):
        cx = (idx % 4) * 176
        cy = (idx // 4) * 256
        return sheet.crop((cx, cy, cx + 176, cy + 256))

    # Pose 7 in cartoon-acting has clean uncovered front torso and calm face; pose 4 has both arms down!
    arms_down = cell(acting, 4)
    clean_front = cell(acting, 7)
    face0 = cell(face, 0)  # neutral standing with left hand out
    wave_pose = cell(acting, 7)

    # Modular parts from clean_front & arms_down (176x256):
    # Pigtails for secondary motion
    save_webp(crop_masked(clean_front, (16, 18, 62, 72), feather=2), out / "hair_L.webp")
    save_webp(crop_masked(clean_front, (112, 18, 158, 72), feather=2), out / "hair_R.webp")
    # Head (clean smile from face0!)
    save_webp(crop_masked(face0, (40, 26, 134, 120), feather=2), out / "head.webp")
    save_webp(crop_masked(face0, (20, 18, 156, 122), feather=2), out / "head_full.webp")
    # Clean uncovered torso from clean_front (pose 7)!
    save_webp(crop_masked(clean_front, (52, 114, 122, 198), feather=2, exclude_rects=[(30, 116, 62, 174), (112, 116, 144, 174)]), out / "torso.webp")
    # Arms (from face0 right/left arm + wave hand)
    save_webp(crop_masked(clean_front, (40, 120, 64, 154), feather=2), out / "upper_arm_L.webp")
    save_webp(crop_masked(clean_front, (34, 134, 62, 176), feather=2), out / "forearm_L.webp")
    save_webp(crop_masked(face0, (108, 118, 136, 148), feather=2), out / "upper_arm_R.webp")
    save_webp(crop_masked(face0, (116, 114, 152, 148), feather=2), out / "forearm_R.webp")
    # Explain/wave hand variant
    save_webp(crop_masked(wave_pose, (34, 122, 66, 176), feather=2), out / "hand_wave.webp")
    # Legs (from arms_down pose 4, where legs stand symmetrically straight!)
    save_webp(crop_masked(arms_down, (52, 182, 86, 218), feather=2), out / "thigh_L.webp")
    save_webp(crop_masked(arms_down, (48, 210, 82, 236), feather=2), out / "shin_L.webp")
    save_webp(crop_masked(arms_down, (40, 228, 78, 254), feather=2), out / "foot_L.webp")
    save_webp(crop_masked(arms_down, (88, 182, 122, 218), feather=2), out / "thigh_R.webp")
    save_webp(crop_masked(arms_down, (92, 210, 126, 236), feather=2), out / "shin_R.webp")
    save_webp(crop_masked(arms_down, (96, 228, 134, 254), feather=2), out / "foot_R.webp")

    # Mouth viseme strip & eyelids from cartoon-face.webp (8 original faces!)
    # Check face0 mouth box: around x=[70,104], y=[94,114]
    mw, mh = 34, 20
    strip = Image.new("RGBA", (mw * 8, mh), (0, 0, 0, 0))
    # Map face frames 0..7 -> viseme slots [0:rest(0), 1:smile(3), 2:A(6), 3:O(2), 4:U(7), 5:E(1), 6:I(3), 7:MBP(4)]
    face_map = [0, 3, 6, 2, 7, 1, 3, 4]
    for i, f_idx in enumerate(face_map):
        f_im = cell(face, f_idx)
        m_crop = crop_masked(f_im, (70, 94, 104, 114), feather=2, ellipse_clip=True)
        strip.paste(m_crop, (i * mw, 0))
    save_webp(strip, out / "mouth_visemes.webp")
    # Eyelid patches from face frame 5 (eyes closed smiling!)
    f5 = cell(face, 5)
    save_webp(crop_masked(f5, (52, 62, 84, 90), feather=2, ellipse_clip=True), out / "eyelid_L.webp")
    save_webp(crop_masked(f5, (90, 62, 122, 90), feather=2, ellipse_clip=True), out / "eyelid_R.webp")

    # Save crisp full-pose references for hybrid walk/climb/descend/sit/pull
    save_webp(cell(acting, 0), out / "pose_sit.webp")
    save_webp(cell(acting, 1), out / "pose_rise.webp")
    save_webp(cell(acting, 2), out / "pose_walk_side.webp")
    save_webp(cell(acting, 5), out / "pose_explain.webp")
    save_webp(cell(acting, 6), out / "pose_happy.webp")
    save_webp(cell(acting, 7), out / "pose_wave.webp")
    for i in range(4):
        save_webp(cell(steps, i), out / f"pose_walk_{i}.webp")
        save_webp(cell(steps, 4 + i), out / f"pose_climb_{i}.webp")
        save_webp(cell(descent, i), out / f"pose_descend_{i}.webp")
        save_webp(cell(descent, 4 + i), out / f"pose_walkfront_{i}.webp")
        save_webp(cell(curtain, i), out / f"pose_pull_{i}.webp")
        save_webp(cell(curtain, 4 + i), out / f"pose_pullback_{i}.webp")

    return {
        "width": 176, "height": 256,
        "anchor": [88, 248],
        "neck": [88, 118],
        "headCenter": [88, 72],
        "shoulderL": [58, 126], "elbowL": [52, 148], "wristL": [50, 174],
        "shoulderR": [116, 126], "elbowR": [122, 148], "wristR": [124, 174],
        "hipL": [72, 186], "kneeL": [66, 214], "ankleL": [62, 234],
        "hipR": [102, 186], "kneeR": [108, 214], "ankleR": [112, 234],
        "mouth": [87, 104, mw, mh],
        "eyeL": [68, 76, 32, 28], "eyeR": [106, 76, 32, 28],
        "hairL": [40, 44], "hairR": [134, 44],
    }


def build_riv_character(name: str):
    key = name.lower()
    out = RIG_DIR / key
    out.mkdir(parents=True, exist_ok=True)
    frames = extract_riv_pngs(PUBLIC / "assets" / f"studio-{key}.riv")
    # Repair any interior alpha holes on derived copies (especially Aziz's white sleeves)
    frames = [repair_interior_holes(f) for f in frames]
    # Mapping verified from sheet inspection:
    # 0: Sit, 1: Rise, 2: Idle (front), 3: Talk/Happy (eyes closed laugh!),
    # 4..7: Walk0..3 (side), 8..9: Climb0..1, 10 & 12: Descend0..1, 11: Pull
    front = frames[2]
    happy = frames[3]

    # 150x210 coordinates:
    # Head: y=[5..72], Neck y~68, Shoulders y~76, Waist y~135, Knees y~170, Feet y~204
    save_webp(crop_masked(front, (34, 4, 116, 74), feather=2), out / "head.webp")
    save_webp(crop_masked(front, (34, 4, 116, 74), feather=2), out / "head_full.webp")
    # Hair side locks / top curls for secondary bounce
    save_webp(crop_masked(front, (34, 6, 116, 34), feather=2), out / "hair_top.webp")
    save_webp(crop_masked(front, (48, 68, 102, 146), feather=2, exclude_rects=[(34, 72, 56, 134), (94, 72, 116, 134)]), out / "torso.webp")

    save_webp(crop_masked(front, (40, 72, 60, 105), feather=2), out / "upper_arm_L.webp")
    save_webp(crop_masked(front, (36, 98, 58, 138), feather=2), out / "forearm_L.webp")
    save_webp(crop_masked(front, (90, 72, 110, 105), feather=2), out / "upper_arm_R.webp")
    save_webp(crop_masked(front, (92, 98, 114, 138), feather=2), out / "forearm_R.webp")

    save_webp(crop_masked(front, (52, 134, 74, 174), feather=2), out / "thigh_L.webp")
    save_webp(crop_masked(front, (54, 166, 74, 192), feather=2), out / "shin_L.webp")
    save_webp(crop_masked(front, (50, 184, 74, 208), feather=2), out / "foot_L.webp")
    save_webp(crop_masked(front, (76, 134, 98, 174), feather=2), out / "thigh_R.webp")
    save_webp(crop_masked(front, (76, 166, 96, 192), feather=2), out / "shin_R.webp")
    save_webp(crop_masked(front, (76, 184, 100, 208), feather=2), out / "foot_R.webp")

    # Mouth viseme strip & eyelids
    mouth_box = (58, 48, 92, 64)
    strip = make_viseme_strip(front, mouth_box, happy_head=happy)
    save_webp(strip, out / "mouth_visemes.webp")
    # Eyelids from happy frame (3) where eyes are naturally closed!
    save_webp(crop_masked(happy, (48, 28, 72, 46), feather=2, ellipse_clip=True), out / "eyelid_L.webp")
    save_webp(crop_masked(happy, (78, 28, 102, 46), feather=2, ellipse_clip=True), out / "eyelid_R.webp")

    # Side-view & special poses
    pose_names = {
        0: "pose_sit", 1: "pose_rise", 2: "pose_idle", 3: "pose_happy",
        4: "pose_walk_0", 5: "pose_walk_1", 6: "pose_walk_2", 7: "pose_walk_3",
        8: "pose_climb_0", 9: "pose_climb_1", 10: "pose_descend_0",
        11: "pose_pull_0", 12: "pose_descend_1",
    }
    for idx, pname in pose_names.items():
        save_webp(frames[idx], out / f"{pname}.webp")

    return {
        "width": 150, "height": 210,
        "anchor": [75, 204],
        "neck": [75, 70],
        "headCenter": [75, 40],
        "shoulderL": [52, 78], "elbowL": [46, 102], "wristL": [46, 128],
        "shoulderR": [98, 78], "elbowR": [104, 102], "wristR": [104, 128],
        "hipL": [64, 138], "kneeL": [64, 168], "ankleL": [63, 190],
        "hipR": [86, 138], "kneeR": [86, 168], "ankleR": [87, 190],
        "mouth": [75, 56, 34, 16],
        "eyeL": [60, 37, 24, 18], "eyeR": [90, 37, 24, 18],
        "hairTop": [75, 18],
    }


def main():
    meta = {
        "Laylo": build_laylo(),
        "Zebo": build_riv_character("Zebo"),
        "Aziz": build_riv_character("Aziz"),
        "Jasur": build_riv_character("Jasur"),
    }
    (RIG_DIR / "rigs.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print("Built modular character rigs:", list(meta.keys()))


if __name__ == "__main__":
    main()
