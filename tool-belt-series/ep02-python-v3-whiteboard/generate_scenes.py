"""Generate all 17 code-based whiteboard scene PNGs + cue-synced element_plan JSONs
for Episode 2 (v3): Python Zero to Advanced for AI Engineering.
"""
from __future__ import annotations

import json
from pathlib import Path

from wb_kit import (
    WhiteboardCanvas,
    INK, SLATE, WHITE, BLUE, TEAL, RED, AMBER, PURPLE, GREEN,
    FILL_BLUE, FILL_TEAL, FILL_RED, FILL_AMBER, FILL_PURPLE, FILL_GREEN, FILL_GRAY, FILL_YELLOW,
)

BASE_DIR = Path(r"D:\ai project vedios\ai engineer\tool-belt-series\ep02-python-v3-whiteboard")
TIMELINE_PATH = Path(r"D:\ai project vedios\ai engineer\tool-belt-series\ep02-python-v3\data\timeline.json")
SCENES_DIR = BASE_DIR / "scenes"


def load_timeline():
    d = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    scenes = d["scenes"]
    cues = d["cues"]
    total_dur = float(d["duration"])
    slots = {}
    for i, s in enumerate(scenes):
        slot_start = 0.0 if i == 0 else float(s["start"])
        slot_end = float(scenes[i + 1]["start"]) if i + 1 < len(scenes) else total_dur
        slots[s["id"]] = {
            "index": i + 1,
            "start": slot_start,
            "end": slot_end,
            "dur": slot_end - slot_start,
            "speech_end": float(s["end"]) - slot_start,
        }
    return slots, cues


def rel(cues: dict, slot: dict, key: str, fallback: float) -> float:
    if key in cues:
        return max(0.0, float(cues[key]) - slot["start"])
    return fallback


# ============================================================================
# 17 SCENE BUILDERS
# ============================================================================

def scene_01_intro(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_b = rel(cues, slot, "b", 7.2)
    t_c = rel(cues, slot, "c", 16.1)
    t_d = rel(cues, slot, "d", 26.5)
    t_end = slot["speech_end"]

    # Header
    wb.draw_header(1, "Python: Zero to Advanced for AI", "START HERE", accent=BLUE)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Hero Left: 3-Level Climbing Staircase
    wb.sketch_box(36, 108, 630, 566, outline=BLUE, fill=None, width=3)
    wb.text(58, 122, "Your Climb: First Line -> Production AI", size=22, color=BLUE, kind="hand_bold")
    # Step 1
    wb.sketch_box(66, 446, 236, 540, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.text(151, 474, "1. BASICS", size=19, color=TEAL, kind="ui_bold", anchor="mm")
    wb.text(151, 508, "Types, Loops, Funcs", size=15, color=INK, kind="hand", anchor="mm")
    # Step 2
    wb.sketch_box(248, 326, 434, 424, outline=AMBER, fill=FILL_AMBER, width=3)
    wb.text(341, 356, "2. INTERMEDIATE", size=18, color=AMBER, kind="ui_bold", anchor="mm")
    wb.text(341, 390, "OOP, Modules, JSON", size=15, color=INK, kind="hand", anchor="mm")
    # Step 3
    wb.sketch_box(426, 198, 610, 302, outline=RED, fill=FILL_RED, width=3)
    wb.text(518, 228, "3. ADVANCED", size=19, color=RED, kind="ui_bold", anchor="mm")
    wb.text(518, 264, "Async, Pydantic, uv", size=15, color=INK, kind="hand", anchor="mm")
    # Connecting climb arrows
    wb.sketch_arrow(170, 442, 244, 385, color=INK, width=3)
    wb.sketch_arrow(360, 322, 424, 264, color=INK, width=3)
    wb.icon_stick_person(120, 390, scale=0.85, color=INK)
    wb.add_region("staircase", 32, 104, 636, 570, 2.2, t_c - 0.3)

    # Right: Real support-ai project card
    wb.draw_code_box(
        668, 108, 1244, 368, "support-ai / real code",
        [
            "from pydantic import BaseModel",
            "",
            "class Ticket(BaseModel):",
            "    id: int",
            "    text: str",
            "    confidence: float = 0.92",
            "",
            "ticket = Ticket(id=1, text='Refund')",
        ],
        accent=PURPLE, font_size=17,
    )
    wb.add_region("code_preview", 662, 104, 1248, 372, t_c - 0.2, t_d - 0.3)

    # Right Bottom: 3 pillars
    wb.draw_card(
        668, 392, 1244, 566,
        "How We Learn Today",
        [
            "• Simple English — zero jargon overload",
            "• Visual whiteboard diagrams for every concept",
            "• Real code from our support-ai project",
        ],
        accent=GREEN, fill=FILL_GREEN, title_size=21, body_size=17,
    )
    wb.add_region("pillars", 662, 388, 1248, 570, t_d - 0.2, t_end - 2.0)

    # Bottom banner
    wb.draw_banner(36, 594, 1244, 688, "3 LEVELS", "Basics  ->  Intermediate  ->  Advanced Production Python. Let's begin!", accent=BLUE, fill=FILL_BLUE)
    wb.add_region("banner", 32, 590, 1248, 694, t_end - 2.0, t_end)
    return wb


def scene_02_why(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_w2 = rel(cues, slot, "w2", 4.7)
    t_w3 = rel(cues, slot, "w3", 11.3)
    t_w4 = rel(cues, slot, "w4", 25.8)
    t_end = slot["speech_end"]

    wb.draw_header(2, "Why Python is #1 for AI Engineering", "BASICS", accent=BLUE)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, t_w2 - 0.3)

    # Left: Movie Director (Python)
    wb.sketch_box(36, 114, 430, 560, outline=BLUE, fill=FILL_BLUE, width=3)
    wb.text(233, 148, "THE DIRECTOR", size=24, color=BLUE, kind="ui_bold", anchor="mm")
    wb.icon_stick_person(233, 255, scale=1.35, color=INK)
    # Megaphone
    wb.sketch_line(265, 240, 325, 212, color=AMBER, width=4)
    wb.sketch_line(265, 245, 325, 265, color=AMBER, width=4)
    wb.sketch_line(325, 212, 325, 265, color=AMBER, width=4)
    wb.text(233, 355, "Python", size=34, color=INK, kind="hand_bold", anchor="mm")
    wb.wrap_text(66, 398, "Clear, readable instructions that humans write fast.", 336, size=19, color=INK)
    wb.draw_code_box(60, 468, 406, 542, "director.py", ["scores = model(tickets)"], accent=BLUE, font_size=16)
    wb.add_region("director", 32, 110, 434, 564, t_w2 - 0.2, t_w3 - 0.3)

    # Arrows + 3 Fast Crews on Right
    # Crew 1: C / C++
    wb.sketch_arrow(440, 210, 558, 178, color=TEAL, width=4)
    wb.sketch_box(568, 114, 1244, 244, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.icon_gear(624, 179, r=24, color=TEAL, fill=WHITE)
    wb.text(676, 140, "C & C++ Engines", size=24, color=TEAL, kind="hand_bold")
    wb.text(676, 184, "NumPy arrays & pandas DataFrames crunch millions of rows", size=16, color=INK, kind="hand")
    wb.add_region("crew_cpp", 438, 110, 1248, 248, t_w3 - 0.2, t_w3 + 4.8)

    # Crew 2: GPU Kernels
    wb.sketch_arrow(440, 336, 558, 336, color=RED, width=4)
    wb.sketch_box(568, 270, 1244, 400, outline=RED, fill=FILL_RED, width=3)
    wb.icon_gear(624, 335, r=24, color=RED, fill=WHITE)
    wb.text(676, 296, "GPU CUDA Kernels", size=24, color=RED, kind="hand_bold")
    wb.text(676, 340, "PyTorch trains & runs neural nets across thousands of cores", size=16, color=INK, kind="hand")
    wb.add_region("crew_gpu", 438, 266, 1248, 404, t_w3 + 4.9, t_w3 + 9.8)

    # Crew 3: Rust
    wb.sketch_arrow(440, 462, 558, 494, color=AMBER, width=4)
    wb.sketch_box(568, 426, 1244, 558, outline=AMBER, fill=FILL_AMBER, width=3)
    wb.icon_gear(624, 492, r=24, color=AMBER, fill=WHITE)
    wb.text(676, 452, "Rust Native Tools", size=24, color=AMBER, kind="hand_bold")
    wb.text(676, 496, "uv package manager & Pydantic v2 validation at native speed", size=16, color=INK, kind="hand")
    wb.add_region("crew_rust", 438, 422, 1248, 562, t_w3 + 9.9, t_w4 - 0.2)

    # Bottom Rule Banner
    wb.draw_banner(36, 590, 1244, 686, "GOLDEN RULE", "Python is fast because it commands fast engines!", accent=BLUE, fill=FILL_YELLOW)
    wb.add_region("rule", 32, 586, 1248, 692, t_w4 - 0.1, t_end)
    return wb


def scene_03_memory(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_v2 = rel(cues, slot, "v2", 8.5)
    t_v3 = rel(cues, slot, "v3", 23.0)
    t_v4 = rel(cues, slot, "v4", 29.8)
    t_v5 = rel(cues, slot, "v5", 39.9)
    t_v6 = rel(cues, slot, "v6", 51.8)
    t_end = slot["speech_end"]

    wb.draw_header(3, "Variables, Types & Memory", "BASICS", accent=TEAL)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Top Left: Variable = Name Tag pointing to object
    wb.sketch_box(36, 108, 600, 266, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.text(56, 120, "Variable = Name Tag -> Object in Memory", size=20, color=TEAL, kind="hand_bold")
    wb.sketch_box(64, 174, 210, 232, outline=INK, fill=WHITE, width=3)
    wb.text(137, 203, "score", size=22, color=BLUE, kind="code_bold", anchor="mm")
    wb.sketch_arrow(216, 203, 338, 203, color=INK, width=3)
    wb.sketch_box(348, 166, 566, 240, outline=BLUE, fill=FILL_BLUE, width=3)
    wb.text(457, 190, "float: 0.92", size=20, color=INK, kind="code_bold", anchor="mm")
    wb.text(457, 220, "(object in RAM)", size=15, color=SLATE, kind="hand", anchor="mm")
    wb.add_region("nametag", 32, 104, 604, 270, 2.2, t_v2 - 0.2)

    # Top Right: 5 Core Types
    wb.sketch_box(628, 108, 1244, 266, outline=BLUE, fill=None, width=3)
    wb.text(648, 120, "5 Core Types", size=21, color=BLUE, kind="hand_bold")
    types = [
        ("str", "'hi'", TEAL, FILL_TEAL),
        ("int", "42", BLUE, FILL_BLUE),
        ("float", "0.92", PURPLE, FILL_PURPLE),
        ("bool", "True", GREEN, FILL_GREEN),
        ("None", "empty", SLATE, FILL_GRAY),
    ]
    for i, (tn, ex, col, fl) in enumerate(types):
        x = 646 + i * 116
        wb.sketch_box(x, 162, x + 106, 248, outline=col, fill=fl, width=2, radius=10)
        wb.text(x + 53, 188, tn, size=19, color=col, kind="code_bold", anchor="mm")
        wb.text(x + 53, 224, ex, size=16, color=INK, kind="code", anchor="mm")
    wb.add_region("five_types", 624, 104, 1248, 270, t_v2 - 0.1, t_v3 - 0.2)

    # Middle Left: Immutable (str, int, tuple)
    wb.sketch_box(36, 294, 600, 562, outline=PURPLE, fill=FILL_PURPLE, width=3)
    wb.text(56, 308, "IMMUTABLE (str, int, tuple)", size=21, color=PURPLE, kind="ui_bold")
    wb.text(56, 344, "Cannot change in place -> creates a NEW object", size=17, color=INK, kind="hand")
    wb.sketch_box(62, 392, 168, 442, outline=INK, fill=WHITE, width=2)
    wb.text(115, 417, "s = 'ai'", size=16, color=INK, kind="code_bold", anchor="mm")
    wb.sketch_arrow(174, 417, 250, 417, color=SLATE, width=2)
    wb.sketch_box(258, 392, 366, 442, outline=SLATE, fill=FILL_GRAY, width=2)
    wb.text(312, 417, "'ai' (old)", size=15, color=SLATE, kind="code", anchor="mm")
    wb.sketch_arrow(174, 434, 250, 502, color=PURPLE, width=3)
    wb.sketch_box(258, 474, 568, 534, outline=PURPLE, fill=WHITE, width=3)
    wb.text(413, 504, "s = s + '!'  ->  'ai!' (NEW)", size=17, color=PURPLE, kind="code_bold", anchor="mm")
    wb.add_region("immutable", 32, 290, 604, 566, t_v3 - 0.1, t_v5 - 0.2)

    # Middle Right: Mutable (list, dict)
    wb.sketch_box(628, 294, 1244, 562, outline=AMBER, fill=FILL_AMBER, width=3)
    wb.text(648, 308, "MUTABLE (list, dict, set)", size=21, color=AMBER, kind="ui_bold")
    wb.text(648, 344, "Changed IN PLACE — shared names see the change!", size=17, color=INK, kind="hand")
    wb.sketch_box(656, 394, 760, 444, outline=INK, fill=WHITE, width=2)
    wb.text(708, 419, "a", size=20, color=BLUE, kind="code_bold", anchor="mm")
    wb.sketch_box(656, 474, 760, 524, outline=INK, fill=WHITE, width=2)
    wb.text(708, 499, "b = a", size=18, color=RED, kind="code_bold", anchor="mm")
    wb.sketch_arrow(766, 419, 898, 448, color=BLUE, width=3)
    wb.sketch_arrow(766, 499, 898, 470, color=RED, width=3)
    wb.sketch_box(906, 408, 1216, 514, outline=AMBER, fill=WHITE, width=3)
    wb.text(1061, 442, "['t1', 't2', 't3']", size=19, color=INK, kind="code_bold", anchor="mm")
    wb.text(1061, 480, "b.append('t3') mutates a too!", size=15, color=RED, kind="hand_bold", anchor="mm")
    wb.add_region("mutable", 624, 290, 1248, 566, t_v5 - 0.1, t_v6 - 0.2)

    # Bottom Mistake Banner
    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "Don't mix '5' (str) and 5 (int)! Use type(x) to inspect, int(x) to convert.", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_v6 - 0.1, t_end)
    return wb


def scene_04_structures(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_d2 = rel(cues, slot, "d2", 7.8)
    t_d3 = rel(cues, slot, "d3", 15.8)
    t_d4 = rel(cues, slot, "d4", 25.3)
    t_d5 = rel(cues, slot, "d5", 38.7)
    t_d6 = rel(cues, slot, "d6", 47.0)
    t_end = slot["speech_end"]

    wb.draw_header(4, "Python's 4 Core Data Structures", "BASICS", accent=TEAL)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # 2x2 Grid
    # 1. List
    wb.draw_card(
        36, 108, 616, 324,
        "1. list  [ ... ]  — Ordered & Changeable",
        [
            "tickets = ['billing', 'bug', 'refund']",
            "• Keeps order, allows duplicates",
            "• Fast append() -> great for batches",
        ],
        accent=BLUE, fill=FILL_BLUE, title_size=21, body_size=18,
    )
    wb.add_region("list_card", 32, 104, 620, 328, 2.2, t_d3 - 0.2)

    # 2. Tuple
    wb.draw_card(
        660, 108, 1244, 324,
        "2. tuple  ( ... )  — Ordered & LOCKED",
        [
            "coords = (1280, 720)",
            "• Immutable: cannot add or edit items",
            "• Great for fixed pairs & safe constants",
        ],
        accent=PURPLE, fill=FILL_PURPLE, title_size=21, body_size=18,
    )
    wb.add_region("tuple_card", 656, 104, 1248, 328, t_d3 - 0.1, t_d4 - 0.2)

    # 3. Dict
    wb.draw_card(
        36, 350, 616, 566,
        "3. dict  { key: value }  — Filing Cabinet",
        [
            "ticket = {'id': 42, 'route': 'billing'}",
            "• Instant O(1) lookup even with 1M items",
            "• Standard format for JSON & APIs",
        ],
        accent=TEAL, fill=FILL_TEAL, title_size=21, body_size=18,
    )
    wb.add_region("dict_card", 32, 346, 620, 570, t_d4 - 0.1, t_d5 - 0.2)

    # 4. Set
    wb.draw_card(
        660, 350, 1244, 566,
        "4. set  { a, b, c }  — Unique Items Only",
        [
            "tags = {'billing', 'urgent'}",
            "• Automatically removes duplicates",
            "• Instant 'x in tags' membership check",
        ],
        accent=AMBER, fill=FILL_AMBER, title_size=21, body_size=18,
    )
    wb.add_region("set_card", 656, 346, 1248, 570, t_d5 - 0.1, t_d6 - 0.2)

    # Bottom support-ai pattern
    wb.draw_banner(36, 592, 1244, 688, "SUPPORT-AI", "1 ticket = dict   |   Full dataset = list[dict] (list of dictionaries!)", accent=GREEN, fill=FILL_GREEN)
    wb.add_region("banner", 32, 588, 1248, 692, t_d6 - 0.1, t_end)
    return wb


def scene_05_control(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_c2 = rel(cues, slot, "c2", 5.2)
    t_c3 = rel(cues, slot, "c3", 15.8)
    t_c4 = rel(cues, slot, "c4", 24.2)
    t_c5 = rel(cues, slot, "c5", 34.8)
    t_c6 = rel(cues, slot, "c6", 45.3)
    t_end = slot["speech_end"]

    wb.draw_header(5, "Control Flow & Comprehensions", "BASICS", accent=TEAL)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Fork in the road (if / elif / else)
    wb.sketch_box(36, 108, 412, 566, outline=BLUE, fill=FILL_BLUE, width=3)
    wb.text(56, 122, "Decisions: Fork in the Road", size=20, color=BLUE, kind="hand_bold")
    wb.sketch_box(130, 168, 318, 220, outline=INK, fill=WHITE, width=2)
    wb.text(224, 194, "score >= 0.8 ?", size=18, color=INK, kind="code_bold", anchor="mm")
    wb.sketch_arrow(170, 224, 114, 286, color=GREEN, width=3)
    wb.sketch_arrow(278, 224, 334, 286, color=RED, width=3)
    wb.sketch_box(54, 292, 186, 352, outline=GREEN, fill=FILL_GREEN, width=2)
    wb.text(120, 322, "if -> auto", size=16, color=GREEN, kind="code_bold", anchor="mm")
    wb.sketch_box(244, 292, 394, 352, outline=RED, fill=FILL_RED, width=2)
    wb.text(319, 322, "else -> human", size=16, color=RED, kind="code_bold", anchor="mm")
    wb.draw_code_box(
        52, 376, 396, 548, "4 spaces indent!",
        [
            "if score >= 0.8:",
            "    send_reply()",
            "elif score >= 0.5:",
            "    flag_review()",
            "else:",
            "    escalate()",
        ],
        accent=BLUE, font_size=15,
    )
    wb.add_region("fork", 32, 104, 416, 570, 2.2, t_c3 - 0.2)

    # Middle: Loops + enumerate / zip
    wb.draw_card(
        438, 108, 824, 566,
        "Loops & Built-in Helpers",
        [
            "for t in tickets:  # walk items",
            "while queue:       # until False",
            "",
            "enumerate(tickets):",
            "  -> gives (index, item)",
            "",
            "zip(ids, scores):",
            "  -> walks 2 lists side by side",
        ],
        accent=TEAL, fill=FILL_TEAL, title_size=21, body_size=17,
    )
    wb.add_region("loops", 434, 104, 828, 570, t_c3 - 0.1, t_c5 - 0.2)

    # Right: List Comprehension
    wb.sketch_box(850, 108, 1244, 566, outline=PURPLE, fill=FILL_PURPLE, width=3)
    wb.text(870, 122, "List Comprehension", size=21, color=PURPLE, kind="hand_bold")
    wb.text(870, 156, "4 lines shrunk into 1 clean line:", size=17, color=INK, kind="hand")
    wb.draw_code_box(
        868, 194, 1226, 360, "Before (4 lines)",
        [
            "urgent = []",
            "for t in tickets:",
            "    if t['prio'] == 1:",
            "        urgent.append(t)",
        ],
        accent=SLATE, font_size=15,
    )
    wb.sketch_arrow(1047, 366, 1047, 404, color=PURPLE, width=4)
    wb.draw_code_box(
        868, 410, 1226, 546, "After (1 line!)",
        [
            "urgent = [",
            "  t for t in tickets",
            "  if t['prio'] == 1",
            "]",
        ],
        accent=PURPLE, font_size=15,
    )
    wb.add_region("comp", 846, 104, 1248, 570, t_c5 - 0.1, t_c6 - 0.2)

    # Bottom Mistake Banner
    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "One equals (=) ASSIGNS a value. Two equals (==) COMPARES two values!", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_c6 - 0.1, t_end)
    return wb


def scene_06_functions(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_f2 = rel(cues, slot, "f2", 9.6)
    t_f3 = rel(cues, slot, "f3", 16.4)
    t_f4 = rel(cues, slot, "f4", 26.5)
    t_f5 = rel(cues, slot, "f5", 38.5)
    t_f6 = rel(cues, slot, "f6", 48.5)
    t_end = slot["speech_end"]

    wb.draw_header(6, "Functions, Scope & Type Hints", "BASICS", accent=AMBER)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Blender Metaphor + Typed Code
    wb.sketch_box(36, 108, 724, 300, outline=AMBER, fill=FILL_AMBER, width=3)
    wb.text(56, 120, "Function = A Reusable Blender", size=21, color=AMBER, kind="hand_bold")
    wb.sketch_box(64, 174, 214, 250, outline=BLUE, fill=FILL_BLUE, width=2)
    wb.text(139, 212, "Inputs\n(params)", size=17, color=BLUE, kind="ui_bold", anchor="mm")
    wb.sketch_arrow(220, 212, 290, 212, color=INK, width=3)
    wb.sketch_box(298, 162, 468, 266, outline=AMBER, fill=WHITE, width=3)
    wb.text(383, 198, "def clean()", size=19, color=AMBER, kind="code_bold", anchor="mm")
    wb.text(383, 234, "process", size=16, color=SLATE, kind="hand", anchor="mm")
    wb.sketch_arrow(474, 212, 544, 212, color=INK, width=3)
    wb.sketch_box(552, 174, 698, 250, outline=GREEN, fill=FILL_GREEN, width=2)
    wb.text(625, 212, "Output\n(return)", size=17, color=GREEN, kind="ui_bold", anchor="mm")
    wb.add_region("blender", 32, 104, 728, 304, 2.2, t_f3 - 0.2)

    # Bottom Left: Type hints + *args / **kwargs
    wb.draw_code_box(
        36, 326, 724, 566, "type_hints_and_args.py",
        [
            "def clean_text(text: str, lower: bool = True) -> str:",
            "    out = text.strip()",
            "    return out.lower() if lower else out",
            "",
            "def log_event(*args, **kwargs):",
            "    # *args -> tuple of extra positional values",
            "    # **kwargs -> dict of extra named values",
        ],
        accent=BLUE, font_size=16,
    )
    wb.add_region("func_code", 32, 322, 728, 570, t_f3 - 0.1, t_f5 - 0.2)

    # Right: LEGB Scope Nested Rings
    wb.sketch_box(752, 108, 1244, 566, outline=PURPLE, fill=None, width=3)
    wb.text(998, 134, "LEGB Variable Lookup", size=22, color=PURPLE, kind="hand_bold", anchor="mm")
    rings = [
        (782, 170, 1214, 544, "B — Built-in (len, int)", SLATE, FILL_GRAY),
        (816, 224, 1180, 514, "G — Global (module)", BLUE, FILL_BLUE),
        (850, 278, 1146, 484, "E — Enclosing (outer fn)", TEAL, FILL_TEAL),
        (884, 336, 1112, 452, "L — Local (this fn)", AMBER, FILL_AMBER),
    ]
    for x1, y1, x2, y2, lbl, col, fl in rings:
        wb.sketch_box(x1, y1, x2, y2, outline=col, fill=fl, width=3, radius=14)
        wb.text((x1 + x2) // 2, y1 + 22, lbl, size=17, color=col, kind="ui_bold", anchor="mm")
    wb.add_region("legb", 748, 104, 1248, 570, t_f5 - 0.1, t_f6 - 0.2)

    # Bottom Mistake Banner
    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "print() only shows text on screen. return sends the value back to your code!", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_f6 - 0.1, t_end)
    return wb


def scene_07_functional(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_fn2 = rel(cues, slot, "fn2", 9.3)
    t_fn3 = rel(cues, slot, "fn3", 20.8)
    t_fn4 = rel(cues, slot, "fn4", 28.4)
    t_end = slot["speech_end"]

    wb.draw_header(7, "Functional Tools & Closures", "INTERMEDIATE", accent=AMBER)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Lambda + sorted
    wb.draw_code_box(
        36, 112, 626, 334, "1. Lambda & sorted(key=...)",
        [
            "# Functions are objects -> pass like data!",
            "top = sorted(",
            "    tickets,",
            "    key=lambda t: t['confidence'],",
            "    reverse=True,",
            ")",
        ],
        accent=BLUE, font_size=17,
    )
    wb.add_region("lambda_box", 32, 108, 630, 338, 2.2, t_fn3 - 0.2)

    # Bottom Left: map & filter
    wb.draw_card(
        36, 360, 626, 566,
        "2. map() & filter() Pipelines",
        [
            "map(fn, items)    -> transforms EVERY item",
            "filter(fn, items) -> keeps matching items",
            "",
            "Example: clean all texts, keep high-score ones",
        ],
        accent=TEAL, fill=FILL_TEAL, title_size=21, body_size=18,
    )
    wb.add_region("map_filter", 32, 356, 630, 570, t_fn3 - 0.1, t_fn4 - 0.2)

    # Right: Closure Bubble Diagram
    wb.sketch_box(656, 112, 1244, 566, outline=PURPLE, fill=FILL_PURPLE, width=3)
    wb.text(676, 126, "3. Closure: Memory Inside a Function", size=21, color=PURPLE, kind="hand_bold")
    wb.draw_code_box(
        678, 172, 1222, 392, "closure.py",
        [
            "def make_threshold(min_score):",
            "    def check(t):",
            "        return t['score'] >= min_score",
            "    return check",
            "",
            "is_high = make_threshold(0.85)",
            "is_high({'score': 0.92})  # True!",
        ],
        accent=PURPLE, font_size=16,
    )
    wb.sketch_box(690, 416, 1210, 542, outline=AMBER, fill=FILL_YELLOW, width=3)
    wb.text(950, 452, "Inner fn REMEMBERS min_score = 0.85", size=19, color=INK, kind="hand_bold", anchor="mm")
    wb.text(950, 496, "even after make_threshold() finishes!", size=18, color=PURPLE, kind="hand", anchor="mm")
    wb.add_region("closure", 652, 108, 1248, 570, t_fn4 - 0.1, t_end - 2.5)

    wb.draw_banner(36, 592, 1244, 688, "NEXT UP", "Closures are the exact engine that powers Python @decorators!", accent=AMBER, fill=FILL_AMBER)
    wb.add_region("banner", 32, 588, 1248, 692, t_end - 2.5, t_end)
    return wb


def scene_08_classes(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_l2 = rel(cues, slot, "l2", 6.8)
    t_l3 = rel(cues, slot, "l3", 17.5)
    t_l4 = rel(cues, slot, "l4", 25.1)
    t_l5 = rel(cues, slot, "l5", 35.7)
    t_l6 = rel(cues, slot, "l6", 44.7)
    t_l7 = rel(cues, slot, "l7", 56.8)
    t_end = slot["speech_end"]

    wb.draw_header(8, "Classes, OOP & Dataclasses", "INTERMEDIATE", accent=AMBER)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Top Left: Cookie Cutter -> Objects
    wb.sketch_box(36, 108, 622, 326, outline=AMBER, fill=FILL_AMBER, width=3)
    wb.text(56, 120, "Class = Blueprint  ->  Objects = Cookies", size=20, color=AMBER, kind="hand_bold")
    wb.sketch_box(60, 168, 224, 294, outline=BLUE, fill=FILL_BLUE, width=3)
    wb.text(142, 198, "class Ticket", size=18, color=BLUE, kind="code_bold", anchor="mm")
    wb.text(142, 236, "data: attributes", size=15, color=INK, kind="hand", anchor="mm")
    wb.text(142, 266, "actions: methods", size=15, color=INK, kind="hand", anchor="mm")
    wb.sketch_arrow(230, 210, 324, 196, color=INK, width=3)
    wb.sketch_arrow(230, 254, 324, 268, color=INK, width=3)
    wb.sketch_box(332, 162, 598, 224, outline=TEAL, fill=WHITE, width=2)
    wb.text(465, 193, "t1 = Ticket(1, 'Refund')", size=16, color=TEAL, kind="code_bold", anchor="mm")
    wb.sketch_box(332, 240, 598, 302, outline=GREEN, fill=WHITE, width=2)
    wb.text(465, 271, "t2 = Ticket(2, 'Login')", size=16, color=GREEN, kind="code_bold", anchor="mm")
    wb.add_region("blueprint", 32, 104, 626, 330, 2.2, t_l4 - 0.2)

    # Bottom Left: Inheritance
    wb.sketch_box(36, 352, 622, 566, outline=PURPLE, fill=FILL_PURPLE, width=3)
    wb.text(56, 366, "Inheritance: Reuse & Extend", size=20, color=PURPLE, kind="hand_bold")
    wb.sketch_box(68, 418, 240, 488, outline=INK, fill=WHITE, width=2)
    wb.text(154, 453, "Ticket\n(parent)", size=17, color=INK, kind="ui_bold", anchor="mm")
    wb.sketch_arrow(248, 453, 344, 453, color=PURPLE, width=4)
    wb.sketch_box(352, 408, 598, 502, outline=PURPLE, fill=WHITE, width=3)
    wb.text(475, 438, "UrgentTicket(Ticket)", size=17, color=PURPLE, kind="code_bold", anchor="mm")
    wb.text(475, 474, "+ sla_minutes = 15", size=16, color=RED, kind="code_bold", anchor="mm")
    wb.text(56, 522, "Used everywhere: Pydantic, PyTorch nn.Module, FastAPI!", size=16, color=INK, kind="hand_bold")
    wb.add_region("inherit", 32, 348, 626, 570, t_l4 - 0.1, t_l5 - 0.2)

    # Right: @dataclass clean code
    wb.draw_code_box(
        652, 108, 1244, 566, "Clean OOP with @dataclass",
        [
            "from dataclasses import dataclass",
            "",
            "@dataclass",
            "class Ticket:",
            "    id: int",
            "    text: str",
            "    category: str = 'general'",
            "",
            "    def summary(self) -> str:",
            "        return f'#{self.id}: {self.category}'",
            "",
            "# Auto-generates __init__ and nice print()!",
            "t = Ticket(1, 'Billing error', 'billing')",
            "print(t.summary())  # #1: billing",
        ],
        accent=BLUE, font_size=16,
    )
    wb.add_region("dataclass", 648, 104, 1248, 570, t_l5 - 0.1, t_l7 - 0.2)

    # Bottom Mistake Banner
    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "Never forget self. when saving attributes inside __init__! (self.text = text)", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_l7 - 0.1, t_end)
    return wb


def scene_09_modules(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_m2 = rel(cues, slot, "m2", 8.9)
    t_m3 = rel(cues, slot, "m3", 15.4)
    t_m4 = rel(cues, slot, "m4", 27.8)
    t_m5 = rel(cues, slot, "m5", 36.8)
    t_m6 = rel(cues, slot, "m6", 43.6)
    t_end = slot["speech_end"]

    wb.draw_header(9, "Modules & Project Layout", "INTERMEDIATE", accent=PURPLE)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Workshop Drawers (Folder Tree)
    wb.sketch_box(36, 108, 606, 566, outline=PURPLE, fill=FILL_PURPLE, width=3)
    wb.text(56, 122, "support-ai /  (Labeled Workshop Drawers)", size=20, color=PURPLE, kind="hand_bold")
    wb.icon_folder(64, 168, w=74, h=50, color=AMBER, fill=FILL_AMBER)
    wb.text(154, 192, "src/   (package = folder of modules)", size=18, color=INK, kind="code_bold", anchor="lm")

    drawers = [
        ("src/router.py", "Classifies incoming tickets", BLUE, FILL_BLUE),
        ("src/retrieval.py", "Searches help articles (FAISS)", TEAL, FILL_TEAL),
        ("src/api.py", "Serves FastAPI endpoints", GREEN, FILL_GREEN),
    ]
    for i, (fname, desc, col, fl) in enumerate(drawers):
        y = 248 + i * 102
        wb.sketch_line(100, 218, 100, y + 40, color=SLATE, width=3)
        wb.sketch_line(100, y + 40, 148, y + 40, color=SLATE, width=3)
        wb.sketch_box(152, y, 578, y + 82, outline=col, fill=fl, width=3)
        wb.text(172, y + 14, fname, size=19, color=col, kind="code_bold")
        wb.text(172, y + 48, desc, size=16, color=INK, kind="hand")
    wb.add_region("tree", 32, 104, 610, 570, 2.2, t_m4 - 0.2)

    # Right: import & __main__ guard
    wb.draw_code_box(
        636, 108, 1244, 566, "src/api.py — Clean Imports & Entry Guard",
        [
            "from src.router import classify_ticket",
            "from src.retrieval import search_docs",
            "",
            "def run_pipeline(text: str):",
            "    route = classify_ticket(text)",
            "    docs = search_docs(text)",
            "    return {'route': route, 'docs': docs}",
            "",
            "# Only runs when executed directly,",
            "# NEVER when imported as a helper!",
            "if __name__ == '__main__':",
            "    print(run_pipeline('Need refund'))",
        ],
        accent=BLUE, font_size=16,
    )
    wb.add_region("main_guard", 632, 104, 1248, 570, t_m4 - 0.1, t_m6 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "Never name your file json.py or pandas.py — it shadows the real library!", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_m6 - 0.1, t_end)
    return wb


def scene_10_files(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_e2 = rel(cues, slot, "e2", 6.4)
    t_e3 = rel(cues, slot, "e3", 14.4)
    t_e4 = rel(cues, slot, "e4", 23.9)
    t_e5 = rel(cues, slot, "e5", 33.5)
    t_e6 = rel(cues, slot, "e6", 44.3)
    t_end = slot["speech_end"]

    wb.draw_header(10, "Files, JSON & Error Handling", "INTERMEDIATE", accent=PURPLE)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Top Left: pathlib + with
    wb.draw_card(
        36, 108, 616, 316,
        "1. pathlib.Path + with open()",
        [
            "p = Path('data') / 'tickets.json'",
            "• Works on Windows, Mac & Linux!",
            "• 'with' closes the file automatically",
            "  even if an error crashes mid-read.",
        ],
        accent=BLUE, fill=FILL_BLUE, title_size=20, body_size=17,
    )
    wb.add_region("pathlib", 32, 104, 620, 320, 2.2, t_e4 - 0.2)

    # Bottom Left: JSON two-way diagram
    wb.sketch_box(36, 344, 616, 566, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.text(56, 358, "2. Speaking JSON (Two-Way Bridge)", size=20, color=TEAL, kind="hand_bold")
    wb.sketch_box(60, 418, 224, 524, outline=INK, fill=WHITE, width=3)
    wb.text(142, 456, "JSON Text", size=18, color=INK, kind="ui_bold", anchor="mm")
    wb.text(142, 492, "'{\"id\": 1}'", size=15, color=GREEN, kind="code_bold", anchor="mm")

    wb.sketch_box(426, 418, 592, 524, outline=INK, fill=WHITE, width=3)
    wb.text(509, 456, "Python dict", size=18, color=INK, kind="ui_bold", anchor="mm")
    wb.text(509, 492, "{'id': 1}", size=15, color=BLUE, kind="code_bold", anchor="mm")

    wb.sketch_arrow(232, 446, 418, 446, color=BLUE, width=3)
    wb.text(325, 424, "json.loads()", size=16, color=BLUE, kind="code_bold", anchor="mm")
    wb.sketch_arrow(418, 496, 232, 496, color=TEAL, width=3)
    wb.text(325, 522, "json.dumps()", size=16, color=TEAL, kind="code_bold", anchor="mm")
    wb.add_region("json_bridge", 32, 340, 620, 570, t_e4 - 0.1, t_e5 - 0.2)

    # Right: try / except / else / finally
    wb.draw_code_box(
        646, 108, 1244, 566, "3. Safe Error Handling",
        [
            "from pathlib import Path",
            "import json, logging",
            "",
            "try:",
            "    raw = Path('tickets.json').read_text()",
            "    data = json.loads(raw)",
            "except FileNotFoundError:",
            "    logging.error('Missing tickets.json')",
            "except ValueError as err:",
            "    logging.error(f'Bad JSON: {err}')",
            "else:",
            "    process(data)   # runs if no error",
            "finally:",
            "    cleanup()       # always runs",
        ],
        accent=PURPLE, font_size=16,
    )
    wb.add_region("try_except", 642, 104, 1248, 570, t_e5 - 0.1, t_e6 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "Never write a bare 'except: pass' — always log errors so bugs never hide!", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_e6 - 0.1, t_end)
    return wb


def scene_11_advanced_patterns(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_a2 = rel(cues, slot, "a2", 8.1)
    t_a3 = rel(cues, slot, "a3", 19.2)
    t_a4 = rel(cues, slot, "a4", 28.6)
    t_a5 = rel(cues, slot, "a5", 37.8)
    t_a6 = rel(cues, slot, "a6", 50.1)
    t_end = slot["speech_end"]

    wb.draw_header(11, "Generators (yield) & Decorators (@)", "ADVANCED", accent=RED)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Generators (yield)
    wb.sketch_box(36, 108, 622, 566, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.text(56, 122, "1. Generators: Tiny RAM for 1M Tickets", size=20, color=TEAL, kind="hand_bold")
    wb.sketch_box(58, 166, 316, 266, outline=RED, fill=FILL_RED, width=2)
    wb.text(187, 194, "Normal List", size=18, color=RED, kind="ui_bold", anchor="mm")
    wb.text(187, 232, "Loads ALL 1,000,000\n-> RAM explodes!", size=15, color=INK, kind="hand", anchor="mm")
    wb.sketch_box(340, 166, 600, 266, outline=GREEN, fill=FILL_GREEN, width=2)
    wb.text(470, 194, "Generator (yield)", size=18, color=GREEN, kind="ui_bold", anchor="mm")
    wb.text(470, 232, "Produces 1 at a time\n-> Tiny memory!", size=15, color=INK, kind="hand", anchor="mm")
    wb.draw_code_box(
        58, 290, 600, 542, "lazy_stream.py",
        [
            "def stream_tickets(path):",
            "    with open(path) as f:",
            "        for line in f:",
            "            yield json.loads(line)",
            "",
            "for ticket in stream_tickets('1M.jsonl'):",
            "    classify(ticket)  # 1 in RAM!",
        ],
        accent=TEAL, font_size=15,
    )
    wb.add_region("generators", 32, 104, 626, 570, 2.2, t_a4 - 0.2)

    # Right: Decorators
    wb.sketch_box(652, 108, 1244, 566, outline=RED, fill=FILL_RED, width=3)
    wb.text(672, 122, "2. Decorators: Wrap Without Changing Code", size=20, color=RED, kind="hand_bold")
    wb.draw_code_box(
        674, 168, 1222, 434, "decorators.py",
        [
            "@timer          # measures LLM latency",
            "@retry(tries=3) # retries API timeouts",
            "def call_llm(prompt: str) -> str:",
            "    return client.generate(prompt)",
            "",
            "# Everywhere in AI frameworks:",
            "@app.get('/health')   # FastAPI",
            "@pytest.fixture       # pytest",
        ],
        accent=RED, font_size=16,
    )
    wb.sketch_box(674, 456, 1222, 544, outline=AMBER, fill=FILL_YELLOW, width=2)
    wb.text(948, 500, "Wrapper adds timing & retries -> calls core fn -> returns result", size=15, color=INK, kind="hand_bold", anchor="mm")
    wb.add_region("decorators", 648, 104, 1248, 570, t_a4 - 0.1, t_a6 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "PRO PATTERN", "yield streams huge datasets  |  @decorators add latency logs & retries cleanly!", accent=RED, fill=FILL_AMBER)
    wb.add_region("banner", 32, 588, 1248, 692, t_a6 - 0.1, t_end)
    return wb


def scene_12_asyncio(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_y2 = rel(cues, slot, "y2", 7.9)
    t_y3 = rel(cues, slot, "y3", 19.0)
    t_y4 = rel(cues, slot, "y4", 29.3)
    t_y5 = rel(cues, slot, "y5", 38.9)
    t_end = slot["speech_end"]

    wb.draw_header(12, "Asyncio & Concurrency for LLM APIs", "ADVANCED", accent=RED)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Top Left: Sequential 10s
    wb.sketch_box(36, 108, 622, 316, outline=RED, fill=FILL_RED, width=3)
    wb.text(56, 120, "Sequential (One by One) = 10 Seconds!", size=20, color=RED, kind="hand_bold")
    wb.icon_clock(570, 152, r=20, color=RED, fill=WHITE)
    for i in range(5):
        x = 58 + i * 102
        wb.sketch_box(x, 198, x + 94, 260, outline=RED, fill=WHITE, width=2, radius=8)
        wb.text(x + 47, 229, f"LLM #{i+1}\n2s", size=14, color=INK, kind="code_bold", anchor="mm")
    wb.text(58, 278, "Total wait: 2 + 2 + 2 + 2 + 2 = 10s stuck waiting", size=16, color=RED, kind="hand_bold")
    wb.add_region("seq_bars", 32, 104, 626, 320, 2.2, t_y3 - 0.2)

    # Bottom Left: Parallel asyncio.gather = 2s
    wb.sketch_box(36, 344, 622, 566, outline=GREEN, fill=FILL_GREEN, width=3)
    wb.text(56, 358, "asyncio.gather() (All 5 Together) = ~2s!", size=20, color=GREEN, kind="hand_bold")
    for i in range(5):
        y = 400 + i * 30
        wb.sketch_box(62, y, 250, y + 24, outline=GREEN, fill=WHITE, width=2, radius=6)
        wb.text(156, y + 12, f"LLM #{i+1} (2s)", size=13, color=GREEN, kind="code_bold", anchor="mm")
    wb.text(290, 440, "5x FASTER!", size=28, color=GREEN, kind="ui_bold")
    wb.wrap_text(290, 484, "await pauses while network replies so Python starts the next call.", 310, size=16, color=INK)
    wb.add_region("async_bars", 32, 340, 626, 570, t_y3 - 0.1, t_y4 - 0.2)

    # Right: async/await code
    wb.draw_code_box(
        652, 108, 1244, 566, "async_llm.py",
        [
            "import asyncio",
            "",
            "async def ask_llm(ticket: str) -> str:",
            "    # yields control while waiting on HTTP",
            "    return await client.complete(ticket)",
            "",
            "async def handle_batch(tickets):",
            "    tasks = [ask_llm(t) for t in tickets]",
            "    results = await asyncio.gather(*tasks)",
            "    return results",
            "",
            "# 5 calls x 2s each -> finishes in ~2s!",
        ],
        accent=BLUE, font_size=16,
    )
    wb.add_region("async_code", 648, 104, 1248, 570, t_y4 - 0.1, t_y5 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "GOLDEN RULE", "I/O bound (APIs, DBs) -> asyncio / threads  |  Heavy CPU math -> multiprocessing", accent=BLUE, fill=FILL_YELLOW)
    wb.add_region("rule", 32, 588, 1248, 692, t_y5 - 0.1, t_end)
    return wb


def scene_13_typing_pydantic(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_tp2 = rel(cues, slot, "tp2", 10.3)
    t_tp3 = rel(cues, slot, "tp3", 17.9)
    t_tp4 = rel(cues, slot, "tp4", 24.8)
    t_tp5 = rel(cues, slot, "tp5", 36.8)
    t_end = slot["speech_end"]

    wb.draw_header(13, "Advanced Typing & Pydantic Validation", "ADVANCED", accent=RED)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Validation Shield Flow
    wb.sketch_box(36, 108, 622, 566, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.text(56, 122, "Runtime Guard for Unpredictable LLM JSON", size=20, color=TEAL, kind="hand_bold")

    wb.sketch_box(60, 174, 260, 280, outline=AMBER, fill=FILL_AMBER, width=2)
    wb.text(160, 200, "Raw LLM Output", size=17, color=AMBER, kind="ui_bold", anchor="mm")
    wb.text(160, 240, "confidence: 'high'\ncited_ids: ???", size=14, color=INK, kind="code_bold", anchor="mm")

    wb.sketch_arrow(266, 228, 340, 228, color=INK, width=3)
    wb.icon_shield(378, 228, w=62, h=74, color=BLUE, fill=FILL_BLUE)
    wb.text(378, 284, "Pydantic", size=16, color=BLUE, kind="ui_bold", anchor="mm")

    wb.sketch_arrow(418, 205, 476, 182, color=GREEN, width=3)
    wb.sketch_box(482, 150, 604, 214, outline=GREEN, fill=FILL_GREEN, width=2)
    wb.text(543, 182, "Valid!", size=18, color=GREEN, kind="ui_bold", anchor="mm")

    wb.sketch_arrow(418, 250, 476, 276, color=RED, width=3)
    wb.sketch_box(482, 244, 604, 312, outline=RED, fill=FILL_RED, width=2)
    wb.text(543, 278, "Rejected!\nClear Error", size=14, color=RED, kind="ui_bold", anchor="mm")

    wb.draw_card(
        58, 342, 600, 544,
        "Advanced Type Hints",
        [
            "• list[str]         — list of strings",
            "• dict[str, Any]    — JSON-like mapping",
            "• Optional[str]     — string or None",
            "• Union[int, str]   — either int or str",
        ],
        accent=BLUE, fill=WHITE, title_size=19, body_size=16,
    )
    wb.add_region("shield_flow", 32, 104, 626, 570, 2.2, t_tp3 - 0.2)

    # Right: BaseModel code
    wb.draw_code_box(
        652, 108, 1244, 566, "schema.py — Runtime Validation",
        [
            "from pydantic import BaseModel, Field",
            "from typing import Optional",
            "",
            "class DraftAnswer(BaseModel):",
            "    route: str",
            "    answer: str",
            "    cited_ids: list[str]",
            "    confidence: float = Field(ge=0, le=1)",
            "    reviewer: Optional[str] = None",
            "",
            "# Bad LLM JSON? Caught immediately!",
            "DraftAnswer(route='billing',",
            "            confidence='oops')  # ValidationError!",
        ],
        accent=RED, font_size=16,
    )
    wb.add_region("pydantic_code", 648, 104, 1248, 570, t_tp3 - 0.1, t_tp5 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "ROCK SOLID", "Pydantic + FastAPI + Structured LLM Outputs = Unbreakable API contracts!", accent=GREEN, fill=FILL_GREEN)
    wb.add_region("banner", 32, 588, 1248, 692, t_tp5 - 0.1, t_end)
    return wb


def scene_14_venv(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_n2 = rel(cues, slot, "n2", 10.3)
    t_n3 = rel(cues, slot, "n3", 18.5)
    t_n4 = rel(cues, slot, "n4", 25.4)
    t_n5 = rel(cues, slot, "n5", 42.5)
    t_end = slot["speech_end"]

    wb.draw_header(14, "Virtual Environments (.venv) & uv", "TOOLING", accent=GREEN)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Global Pot Conflict vs Isolated .venv
    wb.sketch_box(36, 108, 616, 320, outline=RED, fill=FILL_RED, width=3)
    wb.text(56, 120, "Global Install = 2 Dishes in 1 Pot!", size=20, color=RED, kind="hand_bold")
    wb.icon_cross(574, 142, r=18, color=RED)
    wb.sketch_box(64, 174, 586, 294, outline=RED, fill=WHITE, width=2)
    wb.text(325, 212, "Project A (pydantic v1)  +  Project B (pydantic v2)", size=17, color=INK, kind="code_bold", anchor="mm")
    wb.text(325, 256, "Sugar + Salt in one pot -> Version Conflicts!", size=17, color=RED, kind="hand_bold", anchor="mm")
    wb.add_region("global_conflict", 32, 104, 620, 324, 2.2, t_n3 - 0.2)

    wb.sketch_box(36, 346, 616, 566, outline=GREEN, fill=FILL_GREEN, width=3)
    wb.text(56, 360, "Isolated .venv = Own Pot Per Project!", size=20, color=GREEN, kind="hand_bold")
    wb.icon_checkmark(574, 382, r=18, color=GREEN)
    wb.sketch_box(64, 418, 306, 538, outline=BLUE, fill=FILL_BLUE, width=2)
    wb.text(185, 452, "Project A / .venv", size=17, color=BLUE, kind="code_bold", anchor="mm")
    wb.text(185, 494, "Python 3.11 + v1", size=16, color=INK, kind="hand", anchor="mm")
    wb.sketch_box(344, 418, 586, 538, outline=TEAL, fill=FILL_TEAL, width=2)
    wb.text(465, 452, "Project B / .venv", size=17, color=TEAL, kind="code_bold", anchor="mm")
    wb.text(465, 494, "Python 3.12 + v2", size=16, color=INK, kind="hand", anchor="mm")
    wb.add_region("venv_isolated", 32, 342, 620, 570, t_n3 - 0.1, t_n4 - 0.2)

    # Right: 3 Fast uv Commands
    wb.sketch_box(646, 108, 1244, 566, outline=BLUE, fill=None, width=3)
    wb.text(666, 122, "uv: Everything in 3 Fast Commands", size=22, color=BLUE, kind="hand_bold")
    cmds = [
        ("1. uv init", "Creates pyproject.toml project manifest", BLUE, FILL_BLUE),
        ("2. uv add pandas pydantic", "Installs packages & writes uv.lock", TEAL, FILL_TEAL),
        ("3. uv run pytest", "Runs inside .venv automatically!", GREEN, FILL_GREEN),
    ]
    for i, (cmd, desc, col, fl) in enumerate(cmds):
        y = 178 + i * 126
        wb.sketch_box(672, y, 1218, y + 98, outline=col, fill=fl, width=3)
        wb.text(694, y + 16, cmd, size=22, color=col, kind="code_bold")
        wb.text(694, y + 56, desc, size=18, color=INK, kind="hand")
        if i < 2:
            wb.sketch_arrow(945, y + 100, 945, y + 124, color=INK, width=3)
    wb.add_region("uv_cmds", 642, 104, 1248, 570, t_n4 - 0.1, t_n5 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "Never commit .venv to Git! Put .venv in .gitignore; commit pyproject.toml + uv.lock", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_n5 - 0.1, t_end)
    return wb


def scene_15_pandas(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_p2 = rel(cues, slot, "p2", 7.8)
    t_p3 = rel(cues, slot, "p3", 13.1)
    t_p4 = rel(cues, slot, "p4", 22.8)
    t_p5 = rel(cues, slot, "p5", 30.6)
    t_p6 = rel(cues, slot, "p6", 37.4)
    t_p7 = rel(cues, slot, "p7", 46.8)
    t_end = slot["speech_end"]

    wb.draw_header(15, "Cleaning tickets.csv with pandas", "TOOLING", accent=GREEN)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: 5-step Visual Cleaning Pipeline
    steps = [
        ("Step 1: Load", "pd.read_csv('tickets.csv')", BLUE, FILL_BLUE, 2.2, t_p3 - 0.2),
        ("Step 2: Inspect", "df.head(), df.info(), df.isna().sum()", TEAL, FILL_TEAL, t_p3 - 0.1, t_p4 - 0.2),
        ("Step 3: Dedupe", "df = df.drop_duplicates()", PURPLE, FILL_PURPLE, t_p4 - 0.1, t_p5 - 0.2),
        ("Step 4: Clean", "fillna('other') & .str.strip()", AMBER, FILL_AMBER, t_p5 - 0.1, t_p6 - 0.2),
        ("Step 5: Count & Export", "value_counts() / groupby() -> SQLite", GREEN, FILL_GREEN, t_p6 - 0.1, t_p7 - 0.2),
    ]
    for i, (st_lbl, st_code, col, fl, ts, te) in enumerate(steps):
        y = 108 + i * 94
        wb.sketch_box(36, y, 636, y + 76, outline=col, fill=fl, width=3)
        wb.text(56, y + 12, st_lbl, size=19, color=col, kind="ui_bold")
        wb.text(56, y + 42, st_code, size=16, color=INK, kind="code_bold")
        if i < 4:
            wb.sketch_arrow(336, y + 77, 336, y + 92, color=INK, width=3, head_len=9)
        wb.add_region(f"step_{i+1}", 32, y - 2, 640, y + 88, ts, te)

    # Right: Clean Script + SQLite DB Icon
    wb.draw_code_box(
        668, 108, 1244, 434, "clean_tickets.py",
        [
            "import pandas as pd, sqlite3",
            "",
            "df = pd.read_csv('tickets.csv')",
            "print(df.isna().sum())",
            "",
            "df = df.drop_duplicates()",
            "df['cat'] = df['cat'].fillna('other')",
            "df['text'] = df['text'].str.strip()",
            "",
            "counts = df['cat'].value_counts()",
            "df.to_sql('tickets', sqlite3.connect('db'))",
        ],
        accent=GREEN, font_size=16,
    )
    wb.sketch_box(668, 456, 1244, 566, outline=TEAL, fill=FILL_TEAL, width=3)
    wb.icon_database(732, 511, w=58, h=64, color=TEAL, fill=WHITE)
    wb.text(786, 480, "Clean SQLite Table Ready!", size=20, color=TEAL, kind="hand_bold")
    wb.text(786, 518, "Zero duplicates • No blanks • Trimmed text", size=17, color=INK, kind="hand")
    wb.add_region("pandas_code", 664, 104, 1248, 570, t_p4 - 0.1, t_p7 - 0.2)

    wb.draw_banner(36, 592, 1244, 688, "WATCH OUT!", "Most pandas methods return a NEW DataFrame — always reassign with df = ... !", accent=RED, fill=FILL_RED)
    wb.add_region("mistake", 32, 588, 1248, 692, t_p7 - 0.1, t_end)
    return wb


def scene_16_testing(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_t2 = rel(cues, slot, "t2", 8.5)
    t_t3 = rel(cues, slot, "t3", 14.9)
    t_t4 = rel(cues, slot, "t4", 21.8)
    t_t5 = rel(cues, slot, "t5", 29.7)
    t_end = slot["speech_end"]

    wb.draw_header(16, "Automated Testing with pytest", "TOOLING", accent=GREEN)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, 2.2)

    # Left: Test Code with fixture & edge cases
    wb.draw_code_box(
        36, 108, 728, 566, "tests/test_router.py",
        [
            "import pytest",
            "from src.router import classify",
            "",
            "@pytest.fixture",
            "def sample_ticket():",
            "    return {'id': 1, 'text': 'Need refund'}",
            "",
            "def test_happy_path(sample_ticket):",
            "    assert classify(sample_ticket) == 'billing'",
            "",
            "def test_edge_cases():",
            "    assert classify({'text': ''}) == 'review'",
            "    with pytest.raises(ValueError):",
            "        classify({'text': 123})  # invalid type",
        ],
        accent=GREEN, font_size=16,
    )
    wb.add_region("test_code", 32, 104, 732, 570, 2.2, t_t4 - 0.2)

    # Right Top: Smoke Detector Checklist
    wb.draw_card(
        758, 108, 1244, 316,
        "Smoke Detector for Your Code",
        [
            "• Functions start with test_",
            "• Check expectations with assert",
            "• @pytest.fixture reuses sample data",
            "• Test happy path + edge cases!",
        ],
        accent=BLUE, fill=FILL_BLUE, title_size=20, body_size=17,
    )
    wb.add_region("smoke_card", 754, 104, 1248, 320, t_t4 - 0.1, t_t5 - 0.2)

    # Right Bottom: Exit Codes 0 vs 1
    wb.sketch_box(758, 342, 1244, 566, outline=INK, fill=FILL_GRAY, width=3)
    wb.text(780, 356, "$ uv run pytest", size=21, color=INK, kind="code_bold")
    wb.sketch_box(780, 402, 1220, 468, outline=GREEN, fill=FILL_GREEN, width=2)
    wb.icon_checkmark(816, 435, r=17, color=GREEN)
    wb.text(850, 435, "Exit Code 0 -> ALL PASSED (Ship it!)", size=17, color=GREEN, kind="ui_bold", anchor="lm")
    wb.sketch_box(780, 484, 1220, 550, outline=RED, fill=FILL_RED, width=2)
    wb.icon_cross(816, 517, r=17, color=RED)
    wb.text(850, 517, "Exit Code 1 -> CI BLOCKS RELEASE!", size=17, color=RED, kind="ui_bold", anchor="lm")
    wb.add_region("exit_codes", 754, 338, 1248, 570, t_t5 - 0.1, t_end - 2.0)

    wb.draw_banner(36, 592, 1244, 688, "CI / CD GATE", "GitHub Actions runs pytest on every push so broken code never reaches production!", accent=GREEN, fill=FILL_GREEN)
    wb.add_region("banner", 32, 588, 1248, 692, t_end - 2.0, t_end)
    return wb


def scene_17_mission(slot, cues) -> WhiteboardCanvas:
    wb = WhiteboardCanvas()
    t_q2 = rel(cues, slot, "q2", 6.0)
    t_q3 = rel(cues, slot, "q3", 16.8)
    t_q4 = rel(cues, slot, "q4", 27.0)
    t_q5 = rel(cues, slot, "q5", 39.3)
    t_q6 = rel(cues, slot, "q6", 47.4)
    t_end = slot["speech_end"]

    wb.draw_header(17, "Your Zero-to-Advanced Python Mission", "SUMMARY", accent=AMBER)
    wb.add_region("header", 20, 14, 1260, 88, 0.0, t_q2 - 0.2)

    cols = [
        (
            "1. FOUNDATIONS", TEAL, FILL_TEAL, t_q2 - 0.1, t_q3 - 0.2,
            [
                "[ ] uv init project",
                "[ ] uv add pandas, pytest, pydantic",
                "[ ] Build Ticket @dataclass",
                "[ ] Add clean type hints",
            ],
        ),
        (
            "2. INTERMEDIATE", BLUE, FILL_BLUE, t_q3 - 0.1, t_q4 - 0.2,
            [
                "[ ] Write pandas CSV cleaner",
                "[ ] Safe pathlib + JSON loader",
                "[ ] try/except with logging",
                "[ ] Lazy yield generator",
            ],
        ),
        (
            "3. ADVANCED", RED, FILL_RED, t_q4 - 0.1, t_q5 - 0.2,
            [
                "[ ] Add @retry decorator",
                "[ ] Validate LLM via Pydantic",
                "[ ] 2 calls via asyncio.gather()",
                "[ ] Pass uv run pytest (exit 0)",
            ],
        ),
    ]
    for i, (title, col, fl, ts, te, items) in enumerate(cols):
        x1 = 36 + i * 410
        x2 = x1 + 388
        wb.draw_card(x1, 112, x2, 558, title, items, accent=col, fill=fl, title_size=22, body_size=19)
        wb.icon_checkmark(x2 - 34, 140, r=16, color=col)
        wb.add_region(f"col_{i+1}", x1 - 4, 108, x2 + 4, 562, ts, te)

    wb.draw_banner(
        36, 590, 1244, 688,
        "NEXT EPISODE",
        "Stage 0 & 1 Ready!  Next up: Git commits, branches & pull requests. See you there!",
        accent=AMBER, fill=FILL_YELLOW,
    )
    wb.add_region("next_ep", 32, 586, 1248, 692, t_q5 - 0.1, t_end)
    return wb


BUILDERS = [
    ("intro", scene_01_intro),
    ("why", scene_02_why),
    ("memory", scene_03_memory),
    ("structures", scene_04_structures),
    ("control", scene_05_control),
    ("functions", scene_06_functions),
    ("functional", scene_07_functional),
    ("classes", scene_08_classes),
    ("modules", scene_09_modules),
    ("files", scene_10_files),
    ("advanced_patterns", scene_11_advanced_patterns),
    ("asyncio", scene_12_asyncio),
    ("typing_pydantic", scene_13_typing_pydantic),
    ("venv", scene_14_venv),
    ("pandas", scene_15_pandas),
    ("testing", scene_16_testing),
    ("mission", scene_17_mission),
]


def main():
    SCENES_DIR.mkdir(parents=True, exist_ok=True)
    slots, cues = load_timeline()
    manifest = []
    for idx, (sc_id, fn) in enumerate(BUILDERS, start=1):
        slot = slots[sc_id]
        wb = fn(slot, cues)
        stem = f"{idx:02d}_{sc_id}"
        img_path = SCENES_DIR / f"{stem}.png"
        plan_path = SCENES_DIR / f"{stem}.plan.json"
        wb.save(img_path, plan_path, sc_id, slot["dur"])
        manifest.append({
            "index": idx,
            "id": sc_id,
            "stem": stem,
            "image": str(img_path),
            "plan": str(plan_path),
            "slot_start": round(slot["start"], 3),
            "slot_end": round(slot["end"], 3),
            "duration": round(slot["dur"], 3),
            "regions": len(wb.regions),
        })
        print(f"Generated {stem}.png ({len(wb.regions)} regions, {slot['dur']:.2f}s)")

    (SCENES_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Done! {len(manifest)} scenes generated in {SCENES_DIR}")


if __name__ == "__main__":
    main()
