#!/usr/bin/env python3
"""Build a 9:16 Short thumbnail from frames of the video itself.

Usage example:
  python make_thumbnail.py --video in.mp4 --scene-t 3 --mascot-t 60 ^
    --tag "WHAT IF" --line1 "30 DAYS" --line2 "ONLY ENERGY DRINKS?" ^
    --accent 9BE22A --out thumb.png

Deps: ffmpeg on PATH, pip install pillow numpy scipy
Font: Anton (Google Fonts, OFL) — bundled in ../assets/Anton-Regular.ttf or pass --font.
"""
import argparse, subprocess, tempfile, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi

W, H = 1080, 1920
DEFAULT_FONT = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "assets",
    "Anton-Regular.ttf",
)

def grab(video, t, path):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", video,
                    "-frames:v", "1", path], check=True)
    return Image.open(path).convert("RGB")

def hexrgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def cut_mascot(img, min_y, thresh=38):
    """Remove a flat/gradient background by comparing each pixel with a
    per-row background colour sampled from the left edge."""
    a = np.asarray(img).astype(float)
    bg = np.repeat(a[:, 2:12, :].mean(axis=1)[:, None, :], img.width, axis=1)
    mask = np.abs(a - bg).sum(axis=2) > thresh
    mask[:min_y] = False                       # drop captions above the character
    mask = ndi.binary_closing(mask, iterations=6)
    mask = ndi.binary_fill_holes(mask)
    mask = ndi.binary_opening(mask, iterations=3)
    lab, n = ndi.label(mask)
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    mask = lab == (1 + int(np.argmax(sizes)))  # keep largest blob only
    mk = Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.2))
    box = mk.point(lambda v: 255 if v > 128 else 0).getbbox()
    return img.crop(box), mk.crop(box)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--video", required=True)
    p.add_argument("--scene-t", type=float, required=True, help="sec: frame with the main visual (objects)")
    p.add_argument("--mascot-t", type=float, required=True, help="sec: frame with a big reaction face")
    p.add_argument("--tag", default="WHAT IF")
    p.add_argument("--line1", required=True, help="big white hook, 1-3 words")
    p.add_argument("--line2", required=True, help="accent-colour subline")
    p.add_argument("--accent", default="9BE22A", help="hex, pick from the scene's own objects")
    p.add_argument("--mascot-min-y", type=int, default=560)
    p.add_argument("--mascot-scale", type=float, default=0.62)
    p.add_argument("--thresh", type=float, default=38)
    p.add_argument("--font", default=DEFAULT_FONT)
    p.add_argument("--out", default="thumbnail.png")
    a = p.parse_args()

    tmp = tempfile.mkdtemp()
    scene = grab(a.video, a.scene_t, os.path.join(tmp, "scene.png")).resize((W, H))
    mascot = grab(a.video, a.mascot_t, os.path.join(tmp, "mascot.png")).resize((W, H))
    OFF, ACC, INK = (242, 238, 227), hexrgb(a.accent), (8, 10, 20)

    # 1) background = the scene, top fully covered by solid ink (hides in-video labels), fading out
    y = np.arange(H)[:, None]
    top = np.where(y < 640, 1.0, np.clip(1 - (y - 640) / 200, 0, 1))
    bot = np.clip((y - 1500) / 420, 0, 1) * 0.78
    ink = Image.new("RGB", (W, H), INK)
    bg = Image.composite(ink, scene, Image.fromarray((np.repeat(top, W, 1) * 255).astype("uint8")))
    bg = Image.composite(ink, bg, Image.fromarray((np.repeat(bot, W, 1) * 255).astype("uint8")))

    # 2) mascot cut-out, bottom-right, cropped by the canvas edge
    mc, mk = cut_mascot(mascot, a.mascot_min_y, a.thresh)
    mw, mh = int(mc.width * a.mascot_scale), int(mc.height * a.mascot_scale)
    mc, mk = mc.resize((mw, mh), Image.LANCZOS), mk.resize((mw, mh), Image.LANCZOS)
    bg.paste(mc, (W - mw + 5, H - mh + 45), mk)

    # 3) type: all in the top third (Shorts UI covers the bottom), auto-fit to 940px width
    d = ImageDraw.Draw(bg)
    def fit(text, maxw, fill, ytop, x=70):
        size = 400
        while True:
            f = ImageFont.truetype(a.font, size); b = f.getbbox(text)
            if b[2] - b[0] <= maxw: break
            size -= 4
        d.text((x - b[0] + 5, ytop - b[1] + 7), text, font=f, fill=(0, 0, 0))  # hard drop shadow
        d.text((x - b[0], ytop - b[1]), text, font=f, fill=fill)
        return ytop + (b[3] - b[1])
    f = ImageFont.truetype(a.font, 44)
    d.rounded_rectangle((70, 150, 320, 222), 14, fill=ACC)
    d.text((195, 186), a.tag, font=f, fill=INK, anchor="mm")
    yb = fit(a.line1.upper(), 940, OFF, 270)
    fit(a.line2.upper(), 940, ACC, yb + 45)

    bg.save(a.out)
    print("saved", a.out)

if __name__ == "__main__":
    main()
