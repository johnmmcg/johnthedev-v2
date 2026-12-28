"""Draws the pencil sketch that holds a drawing's place while it loads (src/lib/ink.ts).

   python3 scripts/sketches.py title/dev hi/peace     (needs numpy, opencv-python, pillow)
   python3 scripts/sketches.py --brush                the edge of the ink, brush.webp

It thins every black line in src/assets/drawings/<name>.webp to one pencil line, hatches
the solid blacks, and writes src/assets/sketches/<name>.svg, 2 to 4 KB on the wire. The
pencil sits right under the ink, so the drawing covers it when it lands. A drawing with no
sketch just fades in, which is right for the small ones (components/ui/Drawing.astro)."""

import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ASSETS = Path(__file__).parent.parent / "src/assets"
WIDTH = 640
HATCH_GAP = 13
PENCIL = "#1c1814"


def disc(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def without_specks(mask, smallest):
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    for i in range(1, count):
        if stats[i, cv2.CC_STAT_AREA] < smallest:
            mask[labels == i] = 0
    return mask


def lines_and_blacks(image):
    """The thin lines, with the outline of each solid black, and the solid blacks."""
    alpha = image[..., 3]
    rgb = image[..., :3] * alpha[..., None] + (1 - alpha[..., None])
    light = rgb @ np.array([0.3, 0.59, 0.11], np.float32)
    dark = ((light < 0.42) & (alpha > 0.5)).astype(np.uint8)
    solid = cv2.dilate(cv2.erode(dark, disc(4)), disc(5)) & dark
    solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, disc(3))
    edge = solid - cv2.erode(solid, disc(1))
    return without_specks((dark & (1 - solid)) | edge, 14), solid


def thinned(mask):
    """One pixel wide, by Zhang and Suen's method."""
    mask = mask.copy()
    while True:
        changed = False
        for first in (True, False):
            p = np.pad(mask, 1)
            n, ne, e, se = p[:-2, 1:-1], p[:-2, 2:], p[1:-1, 2:], p[2:, 2:]
            s, sw, w, nw = p[2:, 1:-1], p[2:, :-2], p[1:-1, :-2], p[:-2, :-2]
            ring = [n, ne, e, se, s, sw, w, nw]
            near = sum(ring)
            turns = sum(
                ((ring[i] == 0) & (ring[(i + 1) % 8] == 1)).astype(np.uint8)
                for i in range(8)
            )
            open_side = (
                (n * e * s == 0) & (e * s * w == 0)
                if first
                else (n * e * w == 0) & (n * s * w == 0)
            )
            gone = (mask == 1) & (near >= 2) & (near <= 6) & (turns == 1) & open_side
            if gone.any():
                mask[gone] = 0
                changed = True
        if not changed:
            return mask


def strokes(thin):
    """Follows each line from its end, going as straight as it can where lines meet."""
    left = set(map(tuple, np.argwhere(thin)))

    def near(p):
        return [
            (p[0] + dy, p[1] + dx)
            for dy in (-1, 0, 1)
            for dx in (-1, 0, 1)
            if (dy or dx) and (p[0] + dy, p[1] + dx) in left
        ]

    def follow(start):
        path = [start]
        left.discard(start)
        while choices := near(path[-1]):
            here = np.array(path[-1])
            if len(path) > 3:
                way = here - path[-4]
                choices.sort(
                    key=lambda q: -np.dot(q - here, way) / np.linalg.norm(q - here)
                )
            else:
                choices.sort(key=lambda q: np.abs(q - here).sum())
            path.append(choices[0])
            left.discard(choices[0])
        return path

    found = []
    while left:
        for start in [p for p in left if len(near(p)) == 1] or [next(iter(left))]:
            if start not in left:
                continue
            path = follow(start)
            if len(path) >= 10:
                points = np.array(path)[:, None, ::-1].astype(np.int32)
                found.append(cv2.approxPolyDP(points, 1.3, False)[:, 0])
    length = lambda q: np.linalg.norm(np.diff(q, axis=0), axis=1).sum()
    return sorted((q for q in found if length(q) > 9), key=length, reverse=True)


def curve(points):
    """Each point pulls the line and each midpoint is on it, so it bends like a drawn one."""
    p = np.round(points / 2).astype(int)
    if len(p) < 3:
        return f"M{p[0][0]} {p[0][1]}L{p[-1][0]} {p[-1][1]}"
    out, at = f"M{p[0][0]} {p[0][1]}", p[0]
    for i in range(1, len(p) - 1):
        last = i == len(p) - 2
        to = p[i + 1] if last else np.round((p[i] + p[i + 1]) / 2).astype(int)
        (cx, cy), (x, y) = p[i] - at, to - at
        out += f"q{cx} {cy} {x} {y}"
        at = to
    return out


def hatching(solid):
    """Slanted lines across the solid blacks."""
    height, width = solid.shape
    inside = cv2.erode(solid, np.ones((3, 3), np.uint8))
    out = ""
    for c in range(0, width + height, HATCH_GAP):
        start = None
        for x in range(max(0, c - height + 1), min(width, c + 1)):
            on = inside[c - x, x]
            if on and start is None:
                start = x
            elif not on and start is not None:
                run = (x - 1 - start) // 2
                if run > 2:
                    out += f"M{start // 2} {(c - start) // 2}l{run} {-run}"
                start = None
    return out


def sketch(name):
    image = Image.open(ASSETS / f"drawings/{name}.webp").convert("RGBA")
    size = (WIDTH, round(image.height * WIDTH / image.width))
    image = np.asarray(image.resize(size, Image.LANCZOS)).astype(np.float32) / 255
    lines, solid = lines_and_blacks(image)
    outline = "".join(map(curve, strokes(thinned(lines)))).replace(" -", "-")
    shade = hatching(solid).replace(" -", "-")
    to = ASSETS / f"sketches/{name}.svg"
    to.parent.mkdir(parents=True, exist_ok=True)
    to.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size[0] / 2:g} {size[1] / 2:g}"'
        f' preserveAspectRatio="none" fill="none" stroke="{PENCIL}" stroke-linecap="round" stroke-linejoin="round">'
        f'<path stroke-opacity=".46" stroke-width="1.1" d="{outline}"/>'
        f'<path stroke-opacity=".32" stroke-width=".7" d="{shade}"/></svg>\n'
    )
    return to


def streaks(size, long, short, seed):
    """Noise pulled out along the slant of the hatching."""
    noise = np.random.default_rng(seed).standard_normal((2 * size, 2 * size))
    noise = cv2.GaussianBlur(noise, (0, 0), sigmaX=long, sigmaY=short)
    turn = cv2.getRotationMatrix2D((size, size), 45, 1)
    noise = cv2.warpAffine(noise, turn, (2 * size, 2 * size))
    noise = noise[size // 2 : -size // 2, size // 2 : -size // 2]
    return (noise - noise.mean()) / noise.std()


def brush(size=270):
    """Full ink at the top left, none at the bottom right, and strokes along the hatching in
    between. It is drawn three times as wide and high as the drawing and slid across it, so
    the first third of the slant is all ink and the last third has none."""
    y, x = np.mgrid[0:size, 0:size] / (size - 1)
    across = ((x + y) / 2 - 0.5) * 3
    noise = 0.65 * streaks(size, 20, 1.7, 1) + 0.45 * streaks(size, 30, 3, 2)
    ink = 0.5 - across / 0.62 + 0.17 * noise * np.clip(1 - 4 * across**2, 0, 1)
    ink = np.clip(ink, 0, 1)
    ink = ink * ink * (3 - 2 * ink)
    ink[across < -0.495], ink[across > 0.495] = 1, 0
    alpha = (ink * 255).astype(np.uint8)
    black = np.zeros_like(alpha)
    to = ASSETS / "sketches/brush.webp"
    Image.fromarray(np.dstack([black, black, black, alpha])).save(
        to, quality=0, alpha_quality=55, method=6
    )
    return to


if __name__ == "__main__":
    for name in sys.argv[1:]:
        path = brush() if name == "--brush" else sketch(name)
        print(f"{path.stat().st_size:6} {path}")
