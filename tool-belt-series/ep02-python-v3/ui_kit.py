"""Upgraded ManimGL UI kit for Ep02 v3:
- Framed editorial illustrations (ImageMobject)
- Strict non-overlapping grid zones (Header / Left Visual / Right Code / Bottom Callout / Caption Safe Zone)
- Crisp motion-graphics helpers (accent glow frames, animated data packets, kinetic pills)
"""
import os
from manimlib import *

BG = "#0f1117"
PANEL = "#161a24"
PANEL2 = "#1d2230"
LINE = "#2d3448"
TEXT = "#eef0f6"
MUTE = "#9ba3b8"

P_BLUE = "#6c8cff"
P_TEAL = "#2fbf9b"
P_AMBER = "#f0a43a"
P_CORAL = "#e5607a"
P_GREEN = "#3ccf7a"
P_PURPLE = "#b084ff"

FONT_SANS = "Segoe UI"
FONT_MONO = "Consolas"
ASSETS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")


def txt(s, size=26, color=TEXT, weight="NORMAL"):
    return Text(s, font=FONT_SANS, font_size=size, color=color, weight=weight)


def mono(s, size=20, color=TEXT, weight="NORMAL"):
    return Text(s, font=FONT_MONO, font_size=size, color=color, weight=weight)


def card(w, h, fill=PANEL, stroke=LINE, stroke_w=2.0, radius=0.18):
    r = RoundedRectangle(width=w, height=h, corner_radius=radius)
    r.set_fill(fill, opacity=1.0)
    r.set_stroke(stroke, width=stroke_w)
    return r


def pill(label, accent=P_BLUE, size=16):
    t = txt(label, size=size, color=BG, weight="BOLD")
    bg = RoundedRectangle(
        width=t.get_width() + 0.42,
        height=t.get_height() + 0.20,
        corner_radius=0.16,
    )
    bg.set_fill(accent, opacity=1.0).set_stroke(width=0)
    t.move_to(bg)
    return VGroup(bg, t)


def labeled_box(title, subtitle="", w=3.2, h=1.15, accent=P_BLUE, fill=PANEL2):
    bg = card(w, h, fill=fill, stroke=accent, stroke_w=2.4, radius=0.16)
    t = txt(title, size=24, color=TEXT, weight="BOLD")
    if subtitle:
        s = txt(subtitle, size=16, color=MUTE)
        g = VGroup(t, s).arrange(DOWN, buff=0.08)
    else:
        g = VGroup(t)
    g.move_to(bg)
    if g.get_width() > w - 0.34:
        g.set_width(w - 0.34)
    return VGroup(bg, g)


def framed_image(filename, max_w=5.2, max_h=3.9, accent=P_BLUE, caption=""):
    """Load an illustration PNG inside a crisp rounded accent frame with optional caption strip."""
    path = os.path.join(ASSETS_DIR, filename)
    img = ImageMobject(path)
    if img.get_width() / max(img.get_height(), 1e-6) > max_w / max_h:
        img.set_width(max_w - 0.24)
    else:
        img.set_height(max_h - (0.62 if caption else 0.24))

    fw = img.get_width() + 0.24
    fh = img.get_height() + (0.62 if caption else 0.24)
    frame = card(fw, fh, fill=PANEL, stroke=accent, stroke_w=2.6, radius=0.18)

    if caption:
        img.move_to(frame.get_center() + UP * 0.18)
        cap = txt(caption, size=16, color=MUTE, weight="BOLD")
        if cap.get_width() > fw - 0.3:
            cap.set_width(fw - 0.3)
        cap.move_to(frame.get_bottom() + UP * 0.24)
        return Group(frame, img, cap)
    img.move_to(frame.get_center())
    return Group(frame, img)


def code_panel(lines, title="", w=6.2, font_size=18, accent=P_BLUE):
    rendered = VGroup()
    for item in lines:
        if isinstance(item, tuple):
            line_text, col = item
        else:
            line_text, col = item, TEXT
        m = mono(line_text if line_text else " ", size=font_size, color=col)
        rendered.add(m)
    rendered.arrange(DOWN, aligned_edge=LEFT, buff=0.12)
    inner_h = rendered.get_height() + 0.56 + (0.44 if title else 0.0)
    w = max(w, rendered.get_width() + 0.72)
    bg = card(w, inner_h, fill=PANEL, stroke=accent, stroke_w=1.8, radius=0.16)
    parts = VGroup(bg)
    if title:
        bar = RoundedRectangle(width=w, height=0.42, corner_radius=0.14)
        bar.set_fill(PANEL2, opacity=1.0).set_stroke(width=0)
        bar.align_to(bg, UP)
        dots = VGroup(*[Dot(radius=0.055, color=c) for c in (P_CORAL, P_AMBER, P_GREEN)]).arrange(RIGHT, buff=0.10)
        dots.move_to(bar.get_left() + RIGHT * 0.42)
        tt = mono(title, size=15, color=MUTE).move_to(bar)
        parts.add(bar, dots, tt)
        rendered.next_to(bar, DOWN, buff=0.22)
        rendered.align_to(bg.get_left() + RIGHT * 0.32, LEFT)
    else:
        rendered.move_to(bg)
        rendered.align_to(bg.get_left() + RIGHT * 0.32, LEFT)
    parts.add(rendered)
    return parts


def bottom_banner(label, title, detail="", accent=P_AMBER, w=12.2):
    """Consistent bottom takeaway / warning banner locked to y = -2.06 (never overlaps captions)."""
    bg_fill = "#24151c" if accent == P_CORAL else "#1c202c"
    bg = card(w, 0.96, fill=bg_fill, stroke=accent, stroke_w=2.4, radius=0.16)
    tag = pill(label, accent=accent, size=14)
    tag.move_to(bg.get_left() + RIGHT * (tag.get_width() / 2 + 0.28))
    body_text = f"{title}  —  {detail}" if detail else title
    t = txt(body_text, size=18, color=TEXT, weight="BOLD")
    max_tw = w - tag.get_width() - 0.85
    if t.get_width() > max_tw:
        t.set_width(max_tw)
    t.next_to(tag, RIGHT, buff=0.24)
    return VGroup(bg, tag, t)


def make_header(idx, title, accent, level):
    dot = Dot(radius=0.085, color=accent)
    label = txt(f"PART {idx:02d}  ·  {title.upper()}", size=19, color=MUTE, weight="BOLD")
    left = VGroup(dot, label).arrange(RIGHT, buff=0.14).to_corner(UL, buff=0.30)
    badge = pill(level, accent=accent, size=14).to_corner(UR, buff=0.28)
    # Subtle top divider rule for polish
    rule = Line(LEFT * 6.9, RIGHT * 6.9, color=LINE, stroke_width=1.4).move_to(UP * 3.18)
    return VGroup(left, badge, rule)
