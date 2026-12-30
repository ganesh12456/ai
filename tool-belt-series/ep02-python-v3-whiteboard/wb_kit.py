"""Pure code-based hand-drawn whiteboard drawing toolkit for whiteboard-animator.

Renders crisp 1280x720 whiteboard illustrations on pure #FFFFFF canvas using
deterministic hand-wobbled strokes, marker colors, whiteboard handwriting fonts,
syntax-colored code frames, procedural icons, and automatic normalized (0..1000)
region bounding-box tracking for exact cue-synced animation.
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable, Sequence

from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720

# High-contrast whiteboard marker palette (all well below gray=240 threshold)
WHITE = (255, 255, 255)
INK = (26, 32, 44)         # Charcoal marker
SLATE = (74, 85, 104)      # Secondary dark gray marker
BLUE = (24, 90, 219)       # Marker blue
TEAL = (13, 138, 124)      # Marker teal
RED = (210, 45, 45)        # Marker red / coral
AMBER = (205, 110, 6)      # Marker amber / orange
PURPLE = (112, 54, 206)    # Marker purple
GREEN = (21, 128, 61)      # Marker green

# Pastel highlighter fills (luminance ~220-232 so whiteboard-animator detects & fills them)
FILL_BLUE = (214, 231, 252)
FILL_TEAL = (206, 240, 232)
FILL_RED = (250, 216, 216)
FILL_AMBER = (252, 235, 198)
FILL_PURPLE = (230, 216, 252)
FILL_GREEN = (210, 242, 218)
FILL_GRAY = (228, 232, 238)
FILL_YELLOW = (252, 244, 188)

FONT_DIR = Path("C:/Windows/Fonts")
_FONT_CACHE: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}


def get_font(kind: str, size: int) -> ImageFont.FreeTypeFont:
    key = (kind, size)
    if key in _FONT_CACHE:
        return _FONT_CACHE[key]
    mapping = {
        "hand_bold": "segoeprb.ttf",
        "hand": "segoepr.ttf",
        "ui_bold": "comicbd.ttf",
        "ui": "comic.ttf",
        "sans_bold": "segoeuib.ttf",
        "sans": "segoeui.ttf",
        "code_bold": "consolab.ttf",
        "code": "consola.ttf",
    }
    fname = mapping.get(kind, "segoeprb.ttf")
    fpath = FONT_DIR / fname
    if not fpath.exists():
        fpath = FONT_DIR / "arialbd.ttf"
    font = ImageFont.truetype(str(fpath), size)
    _FONT_CACHE[key] = font
    return font


def _rng_for(seed_vals: Sequence[float | int | str]) -> random.Random:
    return random.Random("|".join(str(v) for v in seed_vals))


def _wobble_points(
    x1: float, y1: float, x2: float, y2: float,
    amp: float = 1.4, step: float = 14.0, seed: int = 0
) -> list[tuple[float, float]]:
    dist = math.hypot(x2 - x1, y2 - y1)
    if dist < 2:
        return [(x1, y1), (x2, y2)]
    n = max(2, int(dist / step))
    nx = -(y2 - y1) / dist
    ny = (x2 - x1) / dist
    rng = _rng_for((round(x1), round(y1), round(x2), round(y2), seed))
    pts = []
    for i in range(n + 1):
        t = i / n
        bx = x1 + (x2 - x1) * t
        by = y1 + (y2 - y1) * t
        # Taper wobble at endpoints so corners join cleanly
        env = math.sin(math.pi * t)
        off = rng.uniform(-amp, amp) * env
        pts.append((bx + nx * off, by + ny * off))
    return pts


@dataclass
class RegionEntry:
    label: str
    xmin: int
    ymin: int
    xmax: int
    ymax: int
    start: float
    end: float

    def to_element(self) -> dict:
        return {
            "label": self.label,
            "boxes": [{
                "ymin": max(0, min(999, int(round(self.ymin / H * 1000)))),
                "xmin": max(0, min(999, int(round(self.xmin / W * 1000)))),
                "ymax": max(1, min(1000, int(round(self.ymax / H * 1000)))),
                "xmax": max(1, min(1000, int(round(self.xmax / W * 1000)))),
            }],
            "start": round(float(self.start), 3),
            "end": round(float(self.end), 3),
        }


class WhiteboardCanvas:
    """1280x720 hand-drawn whiteboard canvas with automatic region tracking."""

    def __init__(self, width: int = W, height: int = H):
        self.w = width
        self.h = height
        self.img = Image.new("RGB", (width, height), WHITE)
        self.draw = ImageDraw.Draw(self.img)
        self.regions: list[RegionEntry] = []

    def add_region(
        self, label: str, x1: int, y1: int, x2: int, y2: int,
        start: float, end: float, pad: int = 4
    ):
        self.regions.append(
            RegionEntry(
                label=label,
                xmin=max(0, x1 - pad),
                ymin=max(0, y1 - pad),
                xmax=min(self.w, x2 + pad),
                ymax=min(self.h, y2 + pad),
                start=start,
                end=max(start + 0.4, end),
            )
        )

    # ---------- Sketch Primitives ----------

    def sketch_line(
        self, x1: float, y1: float, x2: float, y2: float,
        color=INK, width: int = 3, amp: float = 1.4, double_pass: bool = False
    ):
        pts = _wobble_points(x1, y1, x2, y2, amp=amp, seed=1)
        self.draw.line(pts, fill=color, width=width, joint="curve")
        if double_pass:
            pts2 = _wobble_points(x1, y1, x2, y2, amp=amp * 1.2, seed=2)
            self.draw.line(pts2, fill=color, width=max(1, width - 1), joint="curve")

    def sketch_dashed_line(
        self, x1: float, y1: float, x2: float, y2: float,
        color=SLATE, width: int = 2, dash: int = 10, gap: int = 7
    ):
        dist = math.hypot(x2 - x1, y2 - y1)
        if dist < 2:
            return
        dx, dy = (x2 - x1) / dist, (y2 - y1) / dist
        pos = 0.0
        while pos < dist:
            seg_end = min(dist, pos + dash)
            self.sketch_line(
                x1 + dx * pos, y1 + dy * pos,
                x1 + dx * seg_end, y1 + dy * seg_end,
                color=color, width=width, amp=0.7,
            )
            pos += dash + gap

    def sketch_box(
        self, x1: int, y1: int, x2: int, y2: int,
        outline=INK, fill=None, width: int = 3, radius: int = 14,
        amp: float = 1.3
    ):
        if fill is not None:
            self.draw.rounded_rectangle(
                [x1 + 2, y1 + 2, x2 - 2, y2 - 2],
                radius=radius, fill=fill, outline=None
            )
        r = min(radius, (x2 - x1) // 4, (y2 - y1) // 4)
        # Straight wobbled sides
        self.sketch_line(x1 + r, y1, x2 - r, y1, color=outline, width=width, amp=amp)
        self.sketch_line(x2, y1 + r, x2, y2 - r, color=outline, width=width, amp=amp)
        self.sketch_line(x2 - r, y2, x1 + r, y2, color=outline, width=width, amp=amp)
        self.sketch_line(x1, y2 - r, x1, y1 + r, color=outline, width=width, amp=amp)
        # Smooth corner arcs
        if r > 0:
            self.draw.arc([x1, y1, x1 + 2 * r, y1 + 2 * r], 180, 270, fill=outline, width=width)
            self.draw.arc([x2 - 2 * r, y1, x2, y1 + 2 * r], 270, 360, fill=outline, width=width)
            self.draw.arc([x2 - 2 * r, y2 - 2 * r, x2, y2], 0, 90, fill=outline, width=width)
            self.draw.arc([x1, y2 - 2 * r, x1 + 2 * r, y2], 90, 180, fill=outline, width=width)

    def sketch_circle(
        self, cx: float, cy: float, rx: float, ry: float | None = None,
        outline=INK, fill=None, width: int = 3, amp: float = 1.5
    ):
        if ry is None:
            ry = rx
        if fill is not None:
            self.draw.ellipse([cx - rx + 2, cy - ry + 2, cx + rx - 2, cy + ry - 2], fill=fill)
        rng = _rng_for((round(cx), round(cy), round(rx), round(ry)))
        steps = 44
        pts = []
        for i in range(steps + 1):
            ang = 2 * math.pi * i / steps
            wob = 1.0 + rng.uniform(-amp, amp) / max(rx, ry, 20.0)
            pts.append((cx + math.cos(ang) * rx * wob, cy + math.sin(ang) * ry * wob))
        pts[-1] = pts[0]
        self.draw.line(pts, fill=outline, width=width, joint="curve")

    def sketch_arrow(
        self, x1: float, y1: float, x2: float, y2: float,
        color=INK, width: int = 3, head_len: float = 13.0, curve: float = 0.0
    ):
        if abs(curve) < 1.0:
            self.sketch_line(x1, y1, x2, y2, color=color, width=width, amp=1.3)
            ang = math.atan2(y2 - y1, x2 - x1)
        else:
            mx = (x1 + x2) / 2
            my = (y1 + y2) / 2
            dist = max(math.hypot(x2 - x1, y2 - y1), 1.0)
            nx, ny = -(y2 - y1) / dist, (x2 - x1) / dist
            cx, cy = mx + nx * curve, my + ny * curve
            pts = []
            for i in range(25):
                t = i / 24
                px = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2
                py = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2
                pts.append((px, py))
            self.draw.line(pts, fill=color, width=width, joint="curve")
            ang = math.atan2(pts[-1][1] - pts[-2][1], pts[-1][0] - pts[-2][0])

        a1 = ang + math.radians(150)
        a2 = ang - math.radians(150)
        self.sketch_line(x2, y2, x2 + math.cos(a1) * head_len, y2 + math.sin(a1) * head_len, color=color, width=width, amp=0.5)
        self.sketch_line(x2, y2, x2 + math.cos(a2) * head_len, y2 + math.sin(a2) * head_len, color=color, width=width, amp=0.5)

    def sketch_underline(self, x1: int, y: int, x2: int, color=BLUE, width: int = 4):
        self.sketch_line(x1, y, x2, y, color=color, width=width, amp=1.8, double_pass=True)

    # ---------- Typography Helpers ----------

    def text(
        self, x: int, y: int, s: str, size: int = 22, color=INK,
        kind: str = "hand_bold", anchor: str = "la"
    ) -> tuple[int, int, int, int]:
        font = get_font(kind, size)
        self.draw.text((x, y), s, font=font, fill=color, anchor=anchor)
        return self.draw.textbbox((x, y), s, font=font, anchor=anchor)

    def wrap_text(
        self, x: int, y: int, s: str, max_w: int, size: int = 19,
        color=INK, kind: str = "hand", line_gap: int = 6
    ) -> int:
        font = get_font(kind, size)
        words = s.split()
        lines: list[str] = []
        cur = ""
        for w in words:
            cand = f"{cur} {w}".strip()
            if self.draw.textlength(cand, font=font) <= max_w:
                cur = cand
            else:
                if cur:
                    lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        cy = y
        for ln in lines:
            self.draw.text((x, cy), ln, font=font, fill=color)
            bbox = self.draw.textbbox((x, cy), ln, font=font)
            cy = bbox[3] + line_gap
        return cy

    # ---------- High-Level Whiteboard Components ----------

    def draw_header(self, chapter_num: int, title: str, badge: str, accent=BLUE):
        """Standard whiteboard header band (y: 16..88)."""
        # Chapter number pill
        self.sketch_box(28, 20, 128, 66, outline=accent, fill=FILL_GRAY, width=3, radius=12)
        self.text(78, 43, f"CH {chapter_num:02d}", size=20, color=accent, kind="ui_bold", anchor="mm")

        # Main handwritten title
        self.text(148, 44, title, size=32, color=INK, kind="hand_bold", anchor="lm")

        # Level badge on right
        badge_fill = {
            BLUE: FILL_BLUE, TEAL: FILL_TEAL, AMBER: FILL_AMBER,
            PURPLE: FILL_PURPLE, RED: FILL_RED, GREEN: FILL_GREEN,
        }.get(accent, FILL_BLUE)
        self.sketch_box(1070, 22, 1252, 64, outline=accent, fill=badge_fill, width=3, radius=14)
        self.text(1161, 43, badge, size=18, color=accent, kind="ui_bold", anchor="mm")

        # Hand-drawn divider rule
        self.sketch_line(28, 82, 1252, 82, color=accent, width=3, amp=1.6)

    def draw_card(
        self, x1: int, y1: int, x2: int, y2: int,
        title: str, lines: Sequence[str], accent=BLUE, fill=None,
        title_size: int = 21, body_size: int = 17
    ):
        self.sketch_box(x1, y1, x2, y2, outline=accent, fill=fill, width=3, radius=14)
        self.text(x1 + 16, y1 + 12, title, size=title_size, color=accent, kind="hand_bold")
        self.sketch_line(x1 + 14, y1 + 44, x2 - 14, y1 + 44, color=accent, width=2, amp=0.9)
        cy = y1 + 54
        for ln in lines:
            if cy > y2 - 22:
                break
            cy = self.wrap_text(x1 + 16, cy, ln, max_w=(x2 - x1 - 32), size=body_size, color=INK, kind="hand", line_gap=5)
            cy += 2

    def draw_code_box(
        self, x1: int, y1: int, x2: int, y2: int,
        title: str, code_lines: Sequence[str], accent=BLUE, font_size: int = 17
    ):
        """Hand-drawn whiteboard code block with lightweight syntax highlighting."""
        self.sketch_box(x1, y1, x2, y2, outline=INK, fill=FILL_GRAY, width=3, radius=12)
        # Header bar inside code box
        self.sketch_line(x1 + 8, y1 + 36, x2 - 8, y1 + 36, color=SLATE, width=2, amp=0.8)
        # Three little marker dots
        for i, col in enumerate((RED, AMBER, GREEN)):
            self.sketch_circle(x1 + 22 + i * 18, y1 + 18, 5, outline=col, fill=col, width=2, amp=0.3)
        self.text(x1 + 78, y1 + 18, title, size=16, color=accent, kind="code_bold", anchor="lm")

        font = get_font("code_bold", font_size)
        cy = y1 + 46
        lh = int(font_size * 1.42)
        keywords = {
            "def", "return", "if", "elif", "else", "for", "in", "while",
            "class", "import", "from", "with", "as", "try", "except",
            "finally", "yield", "async", "await", "lambda", "assert",
            "True", "False", "None", "and", "or", "not", "raise",
        }
        for raw in code_lines:
            if cy + lh > y2 - 6:
                break
            # Check for comment
            if "#" in raw:
                code_part, comment_part = raw.split("#", 1)
                comment_part = "#" + comment_part
            else:
                code_part, comment_part = raw, ""

            cx = x1 + 16
            # Simple tokenizer for clean syntax color on whiteboard
            i = 0
            n = len(code_part)
            while i < n:
                ch = code_part[i]
                if ch in ('"', "'"):
                    q = ch
                    j = i + 1
                    while j < n and code_part[j] != q:
                        j += 1
                    tok = code_part[i:min(n, j + 1)]
                    self.draw.text((cx, cy), tok, font=font, fill=GREEN)
                    cx += self.draw.textlength(tok, font=font)
                    i = j + 1
                elif ch == "@":
                    j = i + 1
                    while j < n and (code_part[j].isalnum() or code_part[j] in "_."):
                        j += 1
                    tok = code_part[i:j]
                    self.draw.text((cx, cy), tok, font=font, fill=AMBER)
                    cx += self.draw.textlength(tok, font=font)
                    i = j
                elif ch.isalpha() or ch == "_":
                    j = i + 1
                    while j < n and (code_part[j].isalnum() or code_part[j] == "_"):
                        j += 1
                    tok = code_part[i:j]
                    col = PURPLE if tok in keywords else (TEAL if tok in ("str", "int", "float", "bool", "list", "dict", "set", "tuple", "Path", "BaseModel", "Optional", "Any") else INK)
                    self.draw.text((cx, cy), tok, font=font, fill=col)
                    cx += self.draw.textlength(tok, font=font)
                    i = j
                else:
                    self.draw.text((cx, cy), ch, font=font, fill=INK)
                    cx += self.draw.textlength(ch, font=font)
                    i += 1
            if comment_part:
                self.draw.text((cx, cy), comment_part, font=font, fill=SLATE)
            cy += lh

    def draw_banner(
        self, x1: int, y1: int, x2: int, y2: int,
        tag: str, msg: str, accent=RED, fill=FILL_RED
    ):
        self.sketch_box(x1, y1, x2, y2, outline=accent, fill=fill, width=3, radius=14)
        self.sketch_box(x1 + 14, y1 + 14, x1 + 210, y2 - 14, outline=accent, fill=WHITE, width=2, radius=10)
        self.text(x1 + 112, (y1 + y2) // 2, tag, size=18, color=accent, kind="ui_bold", anchor="mm")
        self.text(x1 + 230, (y1 + y2) // 2, msg, size=20, color=INK, kind="hand_bold", anchor="lm")

    # ---------- Procedural Hand-Drawn Icons ----------

    def icon_stick_person(self, cx: int, cy: int, scale: float = 1.0, color=INK):
        r = int(14 * scale)
        self.sketch_circle(cx, cy - int(28 * scale), r, outline=color, fill=FILL_YELLOW, width=3)
        self.sketch_line(cx, cy - int(14 * scale), cx, cy + int(16 * scale), color=color, width=3)
        self.sketch_line(cx - int(18 * scale), cy - int(2 * scale), cx + int(18 * scale), cy - int(2 * scale), color=color, width=3)
        self.sketch_line(cx, cy + int(16 * scale), cx - int(14 * scale), cy + int(40 * scale), color=color, width=3)
        self.sketch_line(cx, cy + int(16 * scale), cx + int(14 * scale), cy + int(40 * scale), color=color, width=3)

    def icon_gear(self, cx: int, cy: int, r: int = 22, color=BLUE, fill=FILL_BLUE):
        self.sketch_circle(cx, cy, r, outline=color, fill=fill, width=3)
        self.sketch_circle(cx, cy, int(r * 0.42), outline=color, fill=WHITE, width=3)
        for k in range(8):
            ang = k * math.pi / 4
            x1 = cx + math.cos(ang) * (r - 1)
            y1 = cy + math.sin(ang) * (r - 1)
            x2 = cx + math.cos(ang) * (r + 8)
            y2 = cy + math.sin(ang) * (r + 8)
            self.sketch_line(x1, y1, x2, y2, color=color, width=5, amp=0.4)

    def icon_database(self, cx: int, cy: int, w: int = 56, h: int = 60, color=TEAL, fill=FILL_TEAL):
        rx, ry = w // 2, 11
        top_y = cy - h // 2 + ry
        bot_y = cy + h // 2 - ry
        self.draw.rectangle([cx - rx + 2, top_y, cx + rx - 2, bot_y], fill=fill)
        self.sketch_line(cx - rx, top_y, cx - rx, bot_y, color=color, width=3)
        self.sketch_line(cx + rx, top_y, cx + rx, bot_y, color=color, width=3)
        self.sketch_circle(cx, top_y, rx, ry, outline=color, fill=fill, width=3)
        self.draw.arc([cx - rx, bot_y - ry, cx + rx, bot_y + ry], 0, 180, fill=color, width=3)

    def icon_folder(self, x: int, y: int, w: int = 64, h: int = 46, color=AMBER, fill=FILL_AMBER):
        self.sketch_box(x, y + 10, x + w, y + h, outline=color, fill=fill, width=3, radius=6)
        self.sketch_box(x, y, x + int(w * 0.45), y + 16, outline=color, fill=fill, width=3, radius=4)

    def icon_checkmark(self, cx: int, cy: int, r: int = 16, color=GREEN):
        self.sketch_circle(cx, cy, r, outline=color, fill=FILL_GREEN, width=3)
        self.sketch_line(cx - r * 0.45, cy, cx - r * 0.1, cy + r * 0.38, color=color, width=4, amp=0.4)
        self.sketch_line(cx - r * 0.1, cy + r * 0.38, cx + r * 0.5, cy - r * 0.38, color=color, width=4, amp=0.4)

    def icon_cross(self, cx: int, cy: int, r: int = 16, color=RED):
        self.sketch_circle(cx, cy, r, outline=color, fill=FILL_RED, width=3)
        self.sketch_line(cx - r * 0.4, cy - r * 0.4, cx + r * 0.4, cy + r * 0.4, color=color, width=4, amp=0.4)
        self.sketch_line(cx + r * 0.4, cy - r * 0.4, cx - r * 0.4, cy + r * 0.4, color=color, width=4, amp=0.4)

    def icon_clock(self, cx: int, cy: int, r: int = 24, color=RED, fill=FILL_RED):
        self.sketch_circle(cx, cy, r, outline=color, fill=fill, width=3)
        self.sketch_line(cx, cy, cx, cy - r * 0.58, color=INK, width=3, amp=0.3)
        self.sketch_line(cx, cy, cx + r * 0.48, cy + r * 0.18, color=INK, width=3, amp=0.3)

    def icon_shield(self, cx: int, cy: int, w: int = 44, h: int = 52, color=GREEN, fill=FILL_GREEN):
        pts = [
            (cx, cy - h // 2),
            (cx + w // 2, cy - h // 3),
            (cx + w // 2 - 4, cy + h // 6),
            (cx, cy + h // 2),
            (cx - w // 2 + 4, cy + h // 6),
            (cx - w // 2, cy - h // 3),
        ]
        self.draw.polygon(pts, fill=fill)
        for i in range(len(pts)):
            p1, p2 = pts[i], pts[(i + 1) % len(pts)]
            self.sketch_line(p1[0], p1[1], p2[0], p2[1], color=color, width=3, amp=0.8)
        self.sketch_line(cx - 10, cy, cx - 2, cy + 9, color=color, width=4, amp=0.3)
        self.sketch_line(cx - 2, cy + 9, cx + 12, cy - 9, color=color, width=4, amp=0.3)

    def save(self, img_path: Path, plan_path: Path, scene_id: str, total_dur: float):
        img_path.parent.mkdir(parents=True, exist_ok=True)
        self.img.save(img_path, format="PNG")
        import json
        payload = {
            "scene_id": scene_id,
            "duration": round(float(total_dur), 3),
            "element_plan": [r.to_element() for r in self.regions],
        }
        plan_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
