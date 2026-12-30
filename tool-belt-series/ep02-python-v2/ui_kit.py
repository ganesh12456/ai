"""Reusable ManimGL UI components matching AI-Engineer-Roadmap.html & Ep01 Terminal visual style."""
from manimlib import *

# Palette (matches AI-Engineer-Roadmap.html)
BG = "#0f1117"
PANEL = "#171a23"
PANEL2 = "#1e2230"
LINE = "#2b3042"
TEXT = "#e8eaf0"
MUTE = "#9aa0b4"
P_BLUE = "#6c8cff"
P_TEAL = "#2fbf9b"
P_AMBER = "#f0a43a"
P_CORAL = "#e5607a"
P_GREEN = "#3ccf7a"
P_PURPLE = "#b084ff"

FONT_SANS = "Segoe UI"
FONT_MONO = "Consolas"


def txt(s, size=28, color=TEXT, weight="NORMAL", font=FONT_SANS):
    return Text(s, font=font, font_size=size, color=color, weight=weight)


def mono(s, size=22, color=TEXT, weight="NORMAL"):
    return Text(s, font=FONT_MONO, font_size=size, color=color, weight=weight)


def card(w, h, fill=PANEL, stroke=LINE, stroke_w=2.0, radius=0.18):
    r = RoundedRectangle(width=w, height=h, corner_radius=radius)
    r.set_fill(fill, opacity=1.0)
    r.set_stroke(stroke, width=stroke_w)
    return r


def labeled_box(title, subtitle="", w=3.2, h=1.25, accent=P_BLUE, fill=PANEL2):
    bg = card(w, h, fill=fill, stroke=accent, stroke_w=2.5, radius=0.16)
    t = txt(title, size=26, color=TEXT, weight="BOLD")
    if subtitle:
        s = txt(subtitle, size=18, color=MUTE)
        g = VGroup(t, s).arrange(DOWN, buff=0.1)
    else:
        g = VGroup(t)
    g.move_to(bg)
    if g.get_width() > w - 0.35:
        g.set_width(w - 0.35)
    return VGroup(bg, g)


def pill(label, accent=P_BLUE, size=18):
    t = txt(label, size=size, color=BG, weight="BOLD")
    bg = RoundedRectangle(
        width=t.get_width() + 0.45,
        height=t.get_height() + 0.22,
        corner_radius=0.18,
    )
    bg.set_fill(accent, opacity=1.0)
    bg.set_stroke(width=0)
    t.move_to(bg)
    return VGroup(bg, t)


def code_panel(lines, title="", w=8.8, font_size=21, accent=P_BLUE):
    """Render a clean syntax-tinted code panel using Consolas."""
    rendered = VGroup()
    for item in lines:
        if isinstance(item, tuple):
            line_text, col = item
        else:
            line_text, col = item, TEXT
        if not line_text:
            m = mono(" ", size=font_size, color=TEXT)
        else:
            m = mono(line_text, size=font_size, color=col)
        rendered.add(m)
    rendered.arrange(DOWN, aligned_edge=LEFT, buff=0.14)
    inner_h = rendered.get_height() + 0.65
    if title:
        inner_h += 0.48
    w = max(w, rendered.get_width() + 0.9)
    bg = card(w, inner_h, fill=PANEL, stroke=LINE, stroke_w=2.0, radius=0.16)
    parts = VGroup(bg)
    if title:
        bar = RoundedRectangle(width=w, height=0.46, corner_radius=0.14)
        bar.set_fill(PANEL2, opacity=1.0).set_stroke(width=0)
        bar.align_to(bg, UP)
        dots = VGroup(*[
            Dot(radius=0.06, color=c) for c in (P_CORAL, P_AMBER, P_GREEN)
        ]).arrange(RIGHT, buff=0.12)
        dots.move_to(bar.get_left() + RIGHT * 0.48)
        tt = mono(title, size=17, color=MUTE)
        tt.move_to(bar)
        parts.add(bar, dots, tt)
        rendered.next_to(bar, DOWN, buff=0.28)
        rendered.align_to(bg.get_left() + RIGHT * 0.38, LEFT)
    else:
        rendered.move_to(bg)
        rendered.align_to(bg.get_left() + RIGHT * 0.38, LEFT)
    parts.add(rendered)
    return parts, rendered


def mistake_card(title, detail, w=10.6):
    bg = card(w, 1.18, fill="#24151c", stroke=P_CORAL, stroke_w=2.5, radius=0.16)
    tag = pill("BEGINNER MISTAKE", accent=P_CORAL, size=15)
    tag.move_to(bg.get_top() + DOWN * 0.30 + LEFT * (w / 2 - tag.get_width() / 2 - 0.28))
    t1 = txt(title, size=22, color=TEXT, weight="BOLD")
    t1.next_to(tag, RIGHT, buff=0.24)
    t2 = txt(detail, size=19, color="#f2b8c4")
    t2.next_to(tag, DOWN, buff=0.18, aligned_edge=LEFT)
    if t2.get_width() > w - 0.6:
        t2.set_width(w - 0.6)
        t2.next_to(tag, DOWN, buff=0.18, aligned_edge=LEFT)
    return VGroup(bg, tag, t1, t2)


def quote_banner(text_str, accent=P_AMBER, w=11.2):
    bg = card(w, 0.86, fill="#231e14", stroke=accent, stroke_w=2.5, radius=0.16)
    t = txt(text_str, size=22, color=accent, weight="BOLD")
    if t.get_width() > w - 0.6:
        t.set_width(w - 0.6)
    t.move_to(bg)
    return VGroup(bg, t)


def header_bar(part_num, title, accent=P_BLUE):
    dot = Dot(radius=0.09, color=accent)
    label = txt(f"PART {part_num:02d}  ·  {title.upper()}", size=20, color=MUTE, weight="BOLD")
    left = VGroup(dot, label).arrange(RIGHT, buff=0.16)
    left.to_corner(UL, buff=0.35)
    right = txt("TOOL BELT · EP 02 PYTHON", size=17, color="#565e78", weight="BOLD")
    right.to_corner(UR, buff=0.35)
    return VGroup(left, right)


def chapter_card(part_num, title, subtitle, accent=P_BLUE):
    tag = pill(f"PART {part_num:02d}", accent=accent, size=22)
    h1 = txt(title, size=56, color=TEXT, weight="BOLD")
    if h1.get_width() > 11.5:
        h1.set_width(11.5)
    h2 = txt(subtitle, size=26, color=MUTE)
    if h2.get_width() > 11.0:
        h2.set_width(11.0)
    bar = Rectangle(width=2.6, height=0.07)
    bar.set_fill(accent, opacity=1.0).set_stroke(width=0)
    g = VGroup(tag, h1, bar, h2).arrange(DOWN, buff=0.32)
    g.move_to(UP * 0.25)
    return g
