"""Tool Belt Series - Episode 2 (v2): Python Zero to Advanced for AI Engineering.
ManimGL OpenGL visuals synced to EVERY cue in data/timeline.json.
Strict layout guarantee:
  - Header: y = +3.55
  - Safe content zone: y in [-2.65, +2.85]
  - Caption safe zone: y in [-3.85, -2.75] (ALWAYS empty)
  - Zero blank frames: chapter visuals replace cleanly with no empty waits.
"""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from manimlib import *
from ui_kit import (
    BG, PANEL, PANEL2, LINE, TEXT, MUTE,
    P_BLUE, P_TEAL, P_AMBER, P_CORAL, P_GREEN, P_PURPLE,
    txt, mono, card, labeled_box, pill, code_panel,
    mistake_card, quote_banner, header_bar, chapter_card,
)


CHAPTER_META = [
    ("intro",             "Python: Zero to Advanced",       "Complete visual guide for AI engineering",         P_BLUE,   "ALL"),
    ("why",               "Why Python for AI?",             "Readable code, fast C/GPU/Rust engines",           P_BLUE,   "BASICS"),
    ("memory",            "Variables, Types & Memory",      "Core types, mutability & references",              P_TEAL,   "BASICS"),
    ("structures",        "Core Data Structures",           "list · tuple · dict · set",                        P_TEAL,   "BASICS"),
    ("control",           "Control Flow & Comprehensions",  "if/elif/else · for/while · enumerate · zip",       P_TEAL,   "BASICS"),
    ("functions",         "Functions, Scope & Type Hints",  "def · *args/**kwargs · LEGB · return",             P_AMBER,  "BASICS"),
    ("functional",        "Functional Tools & Closures",    "lambda · sorted(key=) · map/filter · closures",    P_AMBER,  "INTERMEDIATE"),
    ("classes",           "Classes, OOP & Dataclasses",     "Blueprints, self, inheritance & @dataclass",       P_AMBER,  "INTERMEDIATE"),
    ("modules",           "Modules & Project Layout",       "Packages, imports & __name__ == '__main__'",       P_PURPLE, "INTERMEDIATE"),
    ("files",             "Files, JSON & Error Handling",   "pathlib · with open · json · try/except",          P_PURPLE, "INTERMEDIATE"),
    ("advanced_patterns", "Generators & Decorators",        "Lazy yield pipelines & @wrapper decorators",       P_CORAL,  "ADVANCED"),
    ("asyncio",           "Asyncio & Concurrency",          "Sync vs async/await & asyncio.gather()",           P_CORAL,  "ADVANCED"),
    ("typing_pydantic",   "Typing & Pydantic Validation",   "Runtime schemas for reliable LLM JSON",            P_CORAL,  "ADVANCED"),
    ("venv",              "Virtual Environments & uv",      "Isolated .venv, pyproject.toml & uv.lock",         P_GREEN,  "TOOLING"),
    ("pandas",            "Cleaning Data with pandas",      "Inspect, dedupe, fillna & export to SQLite",       P_GREEN,  "TOOLING"),
    ("testing",           "Testing with pytest",            "Assertions, fixtures, edge cases & CI gates",      P_GREEN,  "TOOLING"),
    ("mission",           "Zero-to-Advanced Mission",       "Complete checklist for support-ai",                P_AMBER,  "SUMMARY"),
]


class Ep02PythonV2(Scene):
    def setup(self):
        with open("data/timeline.json", encoding="utf-8") as f:
            self.tl = json.load(f)
        self.cues = self.tl["cues"]
        self.scenes_map = {s["id"]: s for s in self.tl["scenes"]}
        self.total_dur = self.tl["duration"]
        self.only_chapter = os.environ.get("ONLY_CHAPTER", "").strip()
        self.clock = 0.0
        self.stage = Group()
        self.hdr = None

    # ---- timing helpers ----
    def splay(self, *anims, run_time=0.5, **kwargs):
        self.play(*anims, run_time=run_time, **kwargs)
        self.clock += run_time

    def swait(self, dt):
        if dt > 0.02:
            self.wait(dt)
            self.clock += dt

    def sync(self, cue_id, lead=0.0):
        if self.only_chapter:
            sc = self.scenes_map[self.only_chapter]
            target = (self.cues[cue_id] - sc["start"]) - lead
        else:
            target = self.cues[cue_id] - lead
        gap = target - self.clock
        if gap > 0.03:
            self.swait(gap)

    def sync_end(self, sc_id):
        sc = self.scenes_map[sc_id]
        target = (sc["end"] - sc["start"]) if self.only_chapter else sc["end"]
        gap = target - self.clock
        if gap > 0.03:
            self.swait(gap)

    def set_stage(self, *mobs):
        for m in mobs:
            self.stage.add(m)

    def swap_stage(self, *new_mobs, run_time=0.45):
        """Fade out old stage and fade in new stage SIMULTANEOUSLY — never blank."""
        old_items = list(self.stage)
        anims = []
        if old_items:
            anims.append(FadeOut(Group(*old_items), shift=UP * 0.1))
        new_grp = Group(*new_mobs)
        anims.append(FadeIn(new_grp, shift=UP * 0.15))
        self.splay(*anims, run_time=run_time)
        if old_items:
            self.remove(*old_items)
        self.stage = Group(*new_mobs)

    def make_header(self, idx, title, accent, level):
        dot = Dot(radius=0.085, color=accent)
        label = txt(f"PART {idx:02d}  ·  {title.upper()}", size=19, color=MUTE, weight="BOLD")
        left = VGroup(dot, label).arrange(RIGHT, buff=0.14).to_corner(UL, buff=0.32)
        badge = pill(level, accent=accent, size=14)
        badge.to_corner(UR, buff=0.30)
        return VGroup(left, badge)

    def transition_chapter(self, idx, sc_id, title, subtitle, accent, level):
        new_hdr = self.make_header(idx, title, accent, level)
        if idx > 0 and not self.only_chapter:
            cc = chapter_card(idx, title, subtitle, accent)
            old_items = list(self.stage)
            if self.hdr is not None:
                old_items.append(self.hdr)
            anims = [FadeIn(cc, shift=UP * 0.18)]
            if old_items:
                anims.append(FadeOut(Group(*old_items)))
            self.splay(*anims, run_time=0.42)
            if old_items:
                self.remove(*old_items)
            self.stage = Group()
            self.hdr = None
            sc_start = self.scenes_map[sc_id]["start"]
            hold = max(0.25, sc_start - self.clock - 0.35)
            self.swait(hold)
            self.hdr = new_hdr
            self.splay(FadeOut(cc, shift=UP * 0.12), FadeIn(self.hdr), run_time=0.32)
            self.remove(cc)
        else:
            self.hdr = new_hdr
            self.splay(FadeIn(self.hdr), run_time=0.25)

    def add_progress_bar(self):
        bar_w = 14.22
        bar_h = 0.09
        track = Rectangle(width=bar_w, height=bar_h)
        track.set_fill(PANEL2, opacity=0.95).set_stroke(width=0)
        track.move_to(DOWN * 3.955)
        self.add(track)

        fill = Rectangle(width=0.01, height=bar_h)
        fill.set_fill(P_BLUE, opacity=1.0).set_stroke(width=0)
        fill.move_to(np.array([-bar_w / 2 + 0.005, -3.955, 0]))
        total = (
            self.scenes_map[self.only_chapter]["end"]
            - self.scenes_map[self.only_chapter]["start"]
            if self.only_chapter
            else self.total_dur
        )
        t_ref = [0.0]

        def upd(m, dt):
            t_ref[0] += dt
            frac = min(1.0, max(0.002, t_ref[0] / max(1.0, total)))
            m.set_width(bar_w * frac, stretch=True)
            m.move_to(np.array([-bar_w / 2 + (bar_w * frac) / 2, -3.955, 0]))

        fill.add_updater(upd)
        self.add(fill)

    def construct(self):
        self.add_progress_bar()
        handlers = {
            "intro": self.ch_intro,
            "why": self.ch_why,
            "memory": self.ch_memory,
            "structures": self.ch_structures,
            "control": self.ch_control,
            "functions": self.ch_functions,
            "functional": self.ch_functional,
            "classes": self.ch_classes,
            "modules": self.ch_modules,
            "files": self.ch_files,
            "advanced_patterns": self.ch_advanced_patterns,
            "asyncio": self.ch_asyncio,
            "typing_pydantic": self.ch_typing_pydantic,
            "venv": self.ch_venv,
            "pandas": self.ch_pandas,
            "testing": self.ch_testing,
            "mission": self.ch_mission,
        }
        for idx, (sc_id, title, sub, accent, level) in enumerate(CHAPTER_META):
            if self.only_chapter and sc_id != self.only_chapter:
                continue
            self.transition_chapter(idx, sc_id, title, sub, accent, level)
            handlers[sc_id]()
            self.sync_end(sc_id)

        if not self.only_chapter:
            rem = self.total_dur - self.clock
            if rem > 0.05:
                self.swait(rem)

    # =========================================================================
    # 0. INTRO
    # =========================================================================
    def ch_intro(self):
        badge = pill("COMPLETE VISUAL GUIDE  ·  ZERO TO ADVANCED", accent=P_BLUE, size=19)
        h1 = txt("Python for AI Engineering", size=58, color=TEXT, weight="BOLD")
        sub = txt("Simple English · Animated visuals · Real support-ai code", size=24, color=MUTE)
        hero = VGroup(badge, h1, sub).arrange(DOWN, buff=0.28).move_to(UP * 1.15)
        self.set_stage(hero)
        self.splay(FadeIn(hero, shift=UP * 0.2), run_time=0.7)

        self.sync("b")
        ladder = VGroup(
            labeled_box("1. Basics", "Types · Loops · Functions", w=3.7, h=1.15, accent=P_TEAL),
            labeled_box("2. Intermediate", "OOP · Modules · Files", w=3.7, h=1.15, accent=P_AMBER),
            labeled_box("3. Advanced", "Generators · Async · Pydantic", w=3.9, h=1.15, accent=P_CORAL),
        ).arrange(RIGHT, buff=0.35).move_to(DOWN * 0.55)
        self.set_stage(ladder)
        self.splay(LaggedStart(*[FadeIn(x, shift=UP * 0.18) for x in ladder], lag_ratio=0.18), run_time=0.85)

        self.sync("c")
        note = quote_banner("Every concept wired into our  support-ai  project  ·  No blank screens", accent=P_GREEN, w=11.0)
        note.move_to(DOWN * 1.95)
        self.set_stage(note)
        self.splay(FadeIn(note, shift=UP * 0.12), run_time=0.55)

        self.sync("d")
        self.splay(
            Indicate(ladder[0], color=P_TEAL),
            Indicate(ladder[1], color=P_AMBER),
            Indicate(ladder[2], color=P_CORAL),
            run_time=0.75,
        )

    # =========================================================================
    # 1. WHY PYTHON
    # =========================================================================
    def ch_why(self):
        q = txt("Why Python Leads AI Engineering", size=38, color=TEXT, weight="BOLD").move_to(UP * 2.25)
        self.set_stage(q)
        self.splay(FadeIn(q), run_time=0.45)

        self.sync("w2")
        director = labeled_box("Python (Director)", "Clean, readable instructions", w=4.1, h=1.4, accent=P_AMBER)
        director.move_to(LEFT * 3.5 + UP * 0.25)
        self.set_stage(director)
        self.splay(FadeIn(director, shift=RIGHT * 0.2), run_time=0.55)

        self.sync("w3")
        crew = VGroup(
            labeled_box("C / C++ Kernels", "NumPy & pandas arrays", w=3.9, h=0.95, accent=P_TEAL),
            labeled_box("CUDA / GPU", "PyTorch neural nets", w=3.9, h=0.95, accent=P_BLUE),
            labeled_box("Rust Engines", "uv & Pydantic speed", w=3.9, h=0.95, accent=P_PURPLE),
        ).arrange(DOWN, buff=0.22).move_to(RIGHT * 3.2 + UP * 0.25)
        arrs = VGroup(*[
            Arrow(director.get_right() + RIGHT * 0.1, c.get_left() + LEFT * 0.1, color=P_AMBER, stroke_width=3)
            for c in crew
        ])
        self.set_stage(arrs, crew)
        self.splay(
            LaggedStart(*[ShowCreation(a) for a in arrs], lag_ratio=0.14),
            LaggedStart(*[FadeIn(c, shift=LEFT * 0.2) for c in crew], lag_ratio=0.14),
            run_time=0.85,
        )

        self.sync("w4")
        qt = quote_banner("Python is fast because it commands fast engines.", accent=P_AMBER, w=10.6)
        qt.move_to(DOWN * 1.85)
        self.set_stage(qt)
        self.splay(FadeIn(qt, shift=UP * 0.12), run_time=0.55)

    # =========================================================================
    # 2. VARIABLES, TYPES & MEMORY
    # =========================================================================
    def ch_memory(self):
        tag = labeled_box("ticket_id", "Variable (name tag)", w=3.3, h=1.15, accent=P_TEAL).move_to(LEFT * 3.3 + UP * 1.45)
        obj = labeled_box("101", "Object in memory (int)", w=3.6, h=1.15, accent=P_AMBER).move_to(RIGHT * 2.5 + UP * 1.45)
        ptr = Arrow(tag.get_right() + RIGHT * 0.1, obj.get_left() + LEFT * 0.1, color=P_AMBER, stroke_width=3.5)
        self.set_stage(tag, ptr, obj)
        self.splay(FadeIn(tag), ShowCreation(ptr), FadeIn(obj), run_time=0.65)

        self.sync("v2")
        types = VGroup(
            labeled_box("str", '"refund"', w=2.25, h=1.15, accent=P_GREEN),
            labeled_box("int", "101", w=2.25, h=1.15, accent=P_BLUE),
            labeled_box("float", "0.92", w=2.25, h=1.15, accent=P_TEAL),
            labeled_box("bool", "True / False", w=2.25, h=1.15, accent=P_AMBER),
            labeled_box("None", "empty", w=2.25, h=1.15, accent=MUTE),
        ).arrange(RIGHT, buff=0.2).move_to(DOWN * 0.45)
        self.set_stage(types)
        self.splay(LaggedStart(*[FadeIn(t, shift=UP * 0.15) for t in types], lag_ratio=0.14), run_time=0.9)

        self.sync("v3")
        imm = code_panel([
            ("# IMMUTABLE (new object)", P_BLUE),
            ('s = "hi"', TEXT),
            ('s = s + "!"  # new address', P_BLUE),
            ("t = (1, 2)   # locked", TEXT),
        ], title="str · int · float · tuple", w=5.6, font_size=19)[0].move_to(LEFT * 3.15 + UP * 0.95)
        mut = code_panel([
            ("# MUTABLE (changes in place)", P_CORAL),
            ("a = [1, 2]", TEXT),
            ("b = a        # SAME list!", P_AMBER),
            ("b.append(3)  # a is [1,2,3]!", P_CORAL),
        ], title="list · dict · set", w=5.6, font_size=19)[0].move_to(RIGHT * 3.15 + UP * 0.95)
        self.swap_stage(imm, mut, run_time=0.55)

        self.sync("v4")
        self.splay(Indicate(imm, color=P_BLUE), run_time=0.55)
        self.sync("v5")
        self.splay(Indicate(mut, color=P_CORAL), run_time=0.55)

        self.sync("v6")
        mc = mistake_card('"5" + "5"  gives  "55",  not  10!', "Check types with type(x) and convert strings with int(x) or float(x).", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 3. CORE DATA STRUCTURES
    # =========================================================================
    def ch_structures(self):
        cards = VGroup(
            labeled_box("list [ ]", "Ordered · Mutable · Duplicates OK", w=5.5, h=1.35, accent=P_BLUE),
            labeled_box("tuple ( )", "Ordered · Locked (Immutable)", w=5.5, h=1.35, accent=P_PURPLE),
            labeled_box("dict { k: v }", "Key → Value · O(1) fast lookup", w=5.5, h=1.35, accent=P_AMBER),
            labeled_box("set { x }", "Unique items · Fast membership", w=5.5, h=1.35, accent=P_TEAL),
        ).arrange_in_grid(n_rows=2, n_cols=2, buff=0.4).move_to(UP * 0.75)
        self.set_stage(cards)
        self.splay(FadeIn(cards[0], shift=UP * 0.12), run_time=0.5)

        self.sync("d2")
        self.splay(Indicate(cards[0], color=P_BLUE), run_time=0.5)
        self.sync("d3")
        self.splay(FadeIn(cards[1], shift=UP * 0.12), run_time=0.5)
        self.sync("d4")
        self.splay(FadeIn(cards[2], shift=UP * 0.12), run_time=0.5)
        self.sync("d5")
        self.splay(FadeIn(cards[3], shift=UP * 0.12), run_time=0.5)

        self.sync("d6")
        ds = quote_banner('support-ai dataset:   tickets = [ {"id": 101, "category": "billing"},  ... ]', accent=P_GREEN, w=11.4)
        ds.move_to(DOWN * 1.65)
        self.set_stage(ds)
        self.splay(FadeIn(ds, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 4. CONTROL FLOW & COMPREHENSIONS
    # =========================================================================
    def ch_control(self):
        if_p = code_panel([
            ("if score < 0.7:", P_AMBER),
            ("    escalate_to_human(ticket)", P_CORAL),
            ("elif score < 0.85:", P_AMBER),
            ("    draft_with_review(ticket)", P_BLUE),
            ("else:", P_AMBER),
            ("    draft_auto(ticket)", P_GREEN),
        ], title="if / elif / else  (4 spaces)", w=5.6, font_size=18)[0].move_to(LEFT * 3.15 + UP * 1.0)
        lp_p = code_panel([
            ("for i, t in enumerate(tickets):", P_BLUE),
            ("    print(i, t['category'])", TEXT),
            ("", TEXT),
            ("for t, label in zip(tickets, labels):", P_TEAL),
            ("    check(t, label)", TEXT),
        ], title="for · enumerate · zip", w=5.6, font_size=18)[0].move_to(RIGHT * 3.15 + UP * 1.0)
        self.set_stage(if_p)
        self.splay(FadeIn(if_p, shift=UP * 0.12), run_time=0.55)

        self.sync("c3")
        self.set_stage(lp_p)
        self.splay(FadeIn(lp_p, shift=UP * 0.12), run_time=0.55)
        self.sync("c4")
        self.splay(Indicate(lp_p, color=P_TEAL), run_time=0.55)

        self.sync("c5")
        comp = code_panel([
            ('billing = [t for t in tickets if t["category"] == "billing"]  # list', P_GREEN),
            ('by_id   = {t["id"]: t["category"] for t in tickets}           # dict', P_AMBER),
            ('cats    = {t["category"] for t in tickets}                    # set', P_TEAL),
        ], title="Comprehensions (clean one-liners)", w=11.4, font_size=17)[0].move_to(DOWN * 0.55)
        self.set_stage(comp)
        self.splay(FadeIn(comp, shift=UP * 0.15), run_time=0.55)

        self.sync("c6")
        mc = mistake_card("= assigns a value   vs   == compares values", "Use == inside if conditions, and always stick to 4 spaces.", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.5)

    # =========================================================================
    # 5. FUNCTIONS, SCOPE & TYPE HINTS
    # =========================================================================
    def ch_functions(self):
        fn_code = code_panel([
            ("def clean_text(text: str, max_words: int = 50) -> str:", P_BLUE),
            ('    words = text.strip().lower().split()', TEXT),
            ('    return " ".join(words[:max_words])', P_GREEN),
            ("", TEXT),
            ("def log_event(*args, **kwargs):  # flexible inputs", P_AMBER),
            ("    # args = tuple,  kwargs = dict", MUTE),
        ], title="src/cleaner.py  (type hints + *args/**kwargs)", w=10.8, font_size=19)[0].move_to(UP * 1.15)
        self.set_stage(fn_code)
        self.splay(FadeIn(fn_code, shift=UP * 0.15), run_time=0.55)

        self.sync("f3")
        self.splay(Indicate(fn_code, color=P_BLUE), run_time=0.5)
        self.sync("f4")
        self.splay(Indicate(fn_code, color=P_AMBER), run_time=0.5)

        self.sync("f5")
        legb = VGroup(
            labeled_box("L · Local", "Inside function", w=2.6, h=0.95, accent=P_GREEN),
            labeled_box("E · Enclosing", "Outer function", w=2.6, h=0.95, accent=P_TEAL),
            labeled_box("G · Global", "Module level", w=2.6, h=0.95, accent=P_BLUE),
            labeled_box("B · Built-in", "len, print, sum", w=2.6, h=0.95, accent=P_PURPLE),
        ).arrange(RIGHT, buff=0.22).move_to(DOWN * 0.65)
        self.set_stage(legb)
        self.splay(LaggedStart(*[FadeIn(x, shift=UP * 0.12) for x in legb], lag_ratio=0.14), run_time=0.7)

        self.sync("f6")
        mc = mistake_card("print() only shows on screen  ·  return sends data back", "Forgetting return makes your function quietly return None.", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.5)

    # =========================================================================
    # 6. FUNCTIONAL TOOLS & CLOSURES
    # =========================================================================
    def ch_functional(self):
        c1 = code_panel([
            ("# lambda: quick 1-line sorting function", MUTE),
            ("ranked = sorted(tickets, key=lambda t: t['score'], reverse=True)", P_AMBER),
            ("", TEXT),
            ("# map & filter: transform or keep items", MUTE),
            ("texts  = list(map(lambda t: t['text'], tickets))", P_BLUE),
            ("urgent = list(filter(lambda t: t['score'] > 0.9, tickets))", P_GREEN),
        ], title="lambda · sorted · map · filter", w=11.0, font_size=18)[0].move_to(UP * 1.15)
        self.set_stage(c1)
        self.splay(FadeIn(c1, shift=UP * 0.15), run_time=0.55)

        self.sync("fn3")
        self.splay(Indicate(c1, color=P_GREEN), run_time=0.55)

        self.sync("fn4")
        clos = code_panel([
            ("def make_threshold(limit: float):   # Closure remembers 'limit'", P_PURPLE),
            ("    def is_confident(score: float) -> bool:", P_TEAL),
            ("        return score >= limit", P_GREEN),
            ("    return is_confident", P_PURPLE),
        ], title="Closures  →  foundation for @decorators", w=10.6, font_size=19)[0].move_to(DOWN * 1.15)
        self.set_stage(clos)
        self.splay(FadeIn(clos, shift=UP * 0.15), run_time=0.6)

    # =========================================================================
    # 7. CLASSES, OOP & DATACLASSES
    # =========================================================================
    def ch_classes(self):
        cls_code = code_panel([
            ("class Ticket:", P_AMBER),
            ("    def __init__(self, id: int, text: str):", P_BLUE),
            ("        self.id = id", TEXT),
            ("        self.text = text", TEXT),
            ("", TEXT),
            ("class UrgentTicket(Ticket):  # inheritance", P_PURPLE),
            ("    priority: str = 'high'", P_CORAL),
        ], title="OOP + Inheritance", w=6.1, font_size=17)[0].move_to(LEFT * 3.05 + UP * 1.05)

        dc_code = code_panel([
            ("from dataclasses import dataclass", MUTE),
            ("", TEXT),
            ("@dataclass", P_AMBER),
            ("class Ticket:", P_AMBER),
            ("    id: int", TEXT),
            ("    text: str", TEXT),
            ("    category: str = 'other'", P_GREEN),
        ], title="Modern @dataclass", w=5.1, font_size=17)[0].move_to(RIGHT * 3.35 + UP * 1.05)

        self.set_stage(cls_code)
        self.splay(FadeIn(cls_code, shift=UP * 0.12), run_time=0.55)

        self.sync("l4")
        self.splay(Indicate(cls_code, color=P_PURPLE), run_time=0.5)

        self.sync("l5")
        self.set_stage(dc_code)
        self.splay(FadeIn(dc_code, shift=LEFT * 0.18), run_time=0.55)

        self.sync("l6")
        libs = VGroup(
            pill("Pydantic BaseModel", P_BLUE, 16),
            pill("scikit-learn Estimators", P_TEAL, 16),
            pill("PyTorch nn.Module", P_AMBER, 16),
            pill("FastAPI Apps", P_GREEN, 16),
        ).arrange(RIGHT, buff=0.22).move_to(DOWN * 0.85)
        self.set_stage(libs)
        self.splay(LaggedStart(*[FadeIn(x, shift=UP * 0.1) for x in libs], lag_ratio=0.12), run_time=0.6)

        self.sync("l7")
        mc = mistake_card("Forgetting self. when saving attributes in __init__", "Without self., the variable vanishes as soon as __init__ finishes.", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.12), run_time=0.5)

    # =========================================================================
    # 8. MODULES & PROJECT LAYOUT
    # =========================================================================
    def ch_modules(self):
        drawers = VGroup(
            labeled_box("src/router/", "classifier.py", w=2.75, h=1.2, accent=P_BLUE),
            labeled_box("src/retrieval/", "search.py", w=2.75, h=1.2, accent=P_TEAL),
            labeled_box("src/api/", "main.py (FastAPI)", w=2.75, h=1.2, accent=P_AMBER),
            labeled_box("src/cleaner.py", "clean_text()", w=2.75, h=1.2, accent=P_GREEN),
        ).arrange(RIGHT, buff=0.24).move_to(UP * 1.75)
        self.set_stage(drawers)
        self.splay(LaggedStart(*[FadeIn(d, shift=UP * 0.14) for d in drawers], lag_ratio=0.14), run_time=0.75)

        self.sync("m4")
        imp = code_panel([
            ("import json", P_BLUE),
            ("from src.cleaner import clean_text", P_GREEN),
            ("", TEXT),
            ('if __name__ == "__main__":', P_AMBER),
            ("    run_pipeline()   # runs ONLY when executed directly", MUTE),
        ], title="Clean imports & entry guard", w=10.8, font_size=19)[0].move_to(DOWN * 0.15)
        self.set_stage(imp)
        self.splay(FadeIn(imp, shift=UP * 0.15), run_time=0.6)

        self.sync("m6")
        mc = mistake_card("Never name your file json.py, pandas.py, or random.py", "Python will import your own file instead of the real library and crash.", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.12), run_time=0.5)

    # =========================================================================
    # 9. FILES, JSON & ERROR HANDLING
    # =========================================================================
    def ch_files(self):
        p_code = code_panel([
            ("from pathlib import Path", P_BLUE),
            ('path = Path("data") / "tickets.csv"   # Win / Mac / Linux', P_GREEN),
            ('with open(path, encoding="utf-8") as f:', P_AMBER),
            ("    data = json.loads(f.read())       # str -> dict", TEXT),
        ], title="pathlib + with open + json", w=10.8, font_size=19)[0].move_to(UP * 1.45)
        self.set_stage(p_code)
        self.splay(FadeIn(p_code, shift=UP * 0.15), run_time=0.55)

        self.sync("e4")
        j_left = labeled_box("JSON String", '\'{"id": 101}\'', w=3.3, h=1.05, accent=P_AMBER)
        j_right = labeled_box("Python dict", '{"id": 101}', w=3.3, h=1.05, accent=P_TEAL)
        a_top = Arrow(LEFT * 1.1, RIGHT * 1.1, color=P_TEAL, stroke_width=3).shift(UP * 0.2)
        a_bot = Arrow(RIGHT * 1.1, LEFT * 1.1, color=P_AMBER, stroke_width=3).shift(DOWN * 0.2)
        t_top = mono("json.loads()", size=17, color=P_TEAL).next_to(a_top, UP, buff=0.05)
        t_bot = mono("json.dumps()", size=17, color=P_AMBER).next_to(a_bot, DOWN, buff=0.05)
        bridge = VGroup(j_left, VGroup(a_top, a_bot, t_top, t_bot), j_right).arrange(RIGHT, buff=0.35).move_to(DOWN * 0.35)
        self.set_stage(bridge)
        self.splay(FadeIn(bridge, shift=UP * 0.12), run_time=0.6)

        self.sync("e5")
        te = code_panel([
            ("try:    raw = path.read_text()", P_BLUE),
            ("except FileNotFoundError as err:  log.error(err)", P_CORAL),
            ("else:   process(raw)", P_GREEN),
            ("finally: close_metrics()", P_AMBER),
        ], title="try / except / else / finally", w=10.8, font_size=18)[0].move_to(UP * 0.75)
        mc = mistake_card("Never write a bare  except: pass", "Catch specific errors and log them so real bugs never hide silently.", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.swap_stage(te, run_time=0.45)

        self.sync("e6")
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.12), run_time=0.5)

    # =========================================================================
    # 10. INTERMEDIATE/ADVANCED: GENERATORS & DECORATORS
    # =========================================================================
    def ch_advanced_patterns(self):
        gen = code_panel([
            ("# Normal: loads 1,000,000 rows into RAM!", P_CORAL),
            ("def load_all(path):   return [row for row in open(path)]", MUTE),
            ("", TEXT),
            ("# Generator: yields 1 row at a time (tiny RAM!)", P_GREEN),
            ("def stream_tickets(path):", P_BLUE),
            ("    with open(path) as f:", TEXT),
            ("        for line in f:  yield line.strip()", P_GREEN),
        ], title="Generators (yield)", w=11.0, font_size=18)[0].move_to(UP * 0.95)
        self.set_stage(gen)
        self.splay(FadeIn(gen, shift=UP * 0.15), run_time=0.55)

        self.sync("a3")
        self.splay(Indicate(gen, color=P_GREEN), run_time=0.55)

        self.sync("a4")
        dec = code_panel([
            ("def timer(fn):                      # Decorator wrapper", P_AMBER),
            ("    def wrapper(*args, **kwargs):", P_BLUE),
            ("        t0 = time.time()", TEXT),
            ("        res = fn(*args, **kwargs)   # call original LLM fn", P_TEAL),
            ("        print(f'took {time.time()-t0:.2f}s')", P_GREEN),
            ("        return res", P_BLUE),
            ("    return wrapper", P_AMBER),
            ("", TEXT),
            ("@timer   # also powers @app.get & @pytest.fixture!", P_PURPLE),
            ("def call_llm(prompt): ...", TEXT),
        ], title="Decorators (@timer / @retry)", w=11.0, font_size=17)[0].move_to(UP * 0.15)
        self.swap_stage(dec, run_time=0.5)

        self.sync("a6")
        pills = VGroup(
            pill("@app.get('/health')", P_BLUE, 17),
            pill("@pytest.fixture", P_GREEN, 17),
            pill("@retry(times=3)", P_AMBER, 17),
        ).arrange(RIGHT, buff=0.35).move_to(DOWN * 2.15)
        self.set_stage(pills)
        self.splay(LaggedStart(*[FadeIn(p, shift=UP * 0.1) for p in pills], lag_ratio=0.14), run_time=0.6)

    # =========================================================================
    # 11. ADVANCED: ASYNCIO & CONCURRENCY
    # =========================================================================
    def ch_asyncio(self):
        t_lbl = txt("5 LLM API Calls (2 seconds each)", size=30, color=TEXT, weight="BOLD").move_to(UP * 2.3)
        sync_lbl = txt("Sync (one by one):  10 s", size=22, color=P_CORAL, weight="BOLD").move_to(LEFT * 3.8 + UP * 1.25)
        sync_bars = VGroup(*[
            Rectangle(width=1.6, height=0.45).set_fill(P_CORAL, opacity=0.85).set_stroke(BG, width=2)
            for _ in range(5)
        ]).arrange(RIGHT, buff=0.05).next_to(sync_lbl, DOWN, aligned_edge=LEFT, buff=0.18)

        async_lbl = txt("async + asyncio.gather():  ~2 s", size=22, color=P_GREEN, weight="BOLD").move_to(LEFT * 3.8 + DOWN * 0.1)
        async_bars = VGroup(*[
            Rectangle(width=1.6, height=0.22).set_fill(P_GREEN, opacity=0.9).set_stroke(BG, width=1.5)
            for _ in range(5)
        ]).arrange(DOWN, buff=0.06).next_to(async_lbl, DOWN, aligned_edge=LEFT, buff=0.18)

        self.set_stage(t_lbl, sync_lbl, sync_bars)
        self.splay(FadeIn(t_lbl), FadeIn(sync_lbl), LaggedStart(*[FadeIn(b) for b in sync_bars], lag_ratio=0.16), run_time=0.95)

        self.sync("y3")
        self.set_stage(async_lbl, async_bars)
        self.splay(FadeIn(async_lbl), FadeIn(async_bars), run_time=0.6)

        self.sync("y4")
        acode = mono("results = await asyncio.gather(*(call_llm(p) for p in prompts))", size=19, color=P_TEAL).move_to(RIGHT * 1.6 + DOWN * 1.05)
        self.set_stage(acode)
        self.splay(FadeIn(acode), run_time=0.5)

        self.sync("y5")
        rule = quote_banner("I/O waiting (APIs, DB) → asyncio / threads   ·   Heavy CPU math → multiprocessing", accent=P_AMBER, w=11.6)
        rule.move_to(DOWN * 2.05)
        self.set_stage(rule)
        self.splay(FadeIn(rule, shift=UP * 0.12), run_time=0.55)

    # =========================================================================
    # 12. ADVANCED: TYPING & PYDANTIC
    # =========================================================================
    def ch_typing_pydantic(self):
        pyd = code_panel([
            ("from pydantic import BaseModel, Field", MUTE),
            ("", TEXT),
            ("class AssistantReply(BaseModel):", P_AMBER),
            ("    draft: str", TEXT),
            ("    cited_ids: list[str]", P_BLUE),
            ("    confidence: float = Field(ge=0.0, le=1.0)", P_TEAL),
            ("    needs_review: bool", P_GREEN),
        ], title="Runtime validation schema", w=6.8, font_size=18)[0].move_to(LEFT * 2.5 + UP * 0.85)
        self.set_stage(pyd)
        self.splay(FadeIn(pyd, shift=UP * 0.15), run_time=0.55)

        self.sync("tp3")
        ok = labeled_box("Valid LLM JSON", '{"confidence": 0.92}', w=4.3, h=1.05, accent=P_GREEN).move_to(RIGHT * 3.85 + UP * 1.35)
        bad = labeled_box("Broken LLM JSON", '{"confidence": "high"} -> REJECT', w=4.3, h=1.05, accent=P_CORAL).move_to(RIGHT * 3.85 + DOWN * 0.05)
        self.set_stage(ok, bad)
        self.splay(FadeIn(ok, shift=LEFT * 0.15), run_time=0.5)
        self.sync("tp4")
        self.splay(FadeIn(bad, shift=LEFT * 0.15), Indicate(bad, color=P_CORAL), run_time=0.6)

        self.sync("tp5")
        b = quote_banner("FastAPI + Pydantic + Structured LLM Output  =  rock-solid API contract", accent=P_BLUE, w=11.4)
        b.move_to(DOWN * 1.85)
        self.set_stage(b)
        self.splay(FadeIn(b, shift=UP * 0.12), run_time=0.55)

    # =========================================================================
    # 13. VIRTUAL ENVIRONMENTS & UV
    # =========================================================================
    def ch_venv(self):
        pot = labeled_box("Global Python (Conflict!)", "Project A: pandas 2.0   vs   Project B: pandas 1.5", w=8.4, h=1.25, accent=P_CORAL).move_to(UP * 1.8)
        envA = labeled_box("support-ai / .venv", "Python 3.12 · pandas 2.2 · FastAPI", w=5.0, h=1.15, accent=P_GREEN)
        envB = labeled_box("other-app / .venv", "Python 3.11 · pandas 1.5", w=5.0, h=1.15, accent=P_BLUE)
        envs = VGroup(envA, envB).arrange(RIGHT, buff=0.6).move_to(UP * 0.1)
        self.set_stage(pot, envs)
        self.splay(FadeIn(pot), run_time=0.5)
        self.sync("n3")
        self.splay(FadeIn(envs, shift=UP * 0.15), run_time=0.6)

        self.sync("n4")
        uv_cmds = VGroup(
            labeled_box("1. uv init", "pyproject.toml", w=3.6, h=1.1, accent=P_BLUE),
            labeled_box("2. uv add pandas", ".venv + uv.lock", w=3.6, h=1.1, accent=P_GREEN),
            labeled_box("3. uv run app.py", "auto-uses .venv", w=3.6, h=1.1, accent=P_AMBER),
        ).arrange(RIGHT, buff=0.3).move_to(UP * 0.95)
        mc = mistake_card("Never commit .venv/ to Git!", "Add .venv/ to .gitignore. Commit only pyproject.toml and uv.lock.", w=11.4).move_to(DOWN * 2.02)
        self.swap_stage(uv_cmds, run_time=0.5)
        self.sync("n5")
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.12), run_time=0.5)

    # =========================================================================
    # 14. PANDAS DATA CLEANING
    # =========================================================================
    def ch_pandas(self):
        rows_data = [
            ("id",  "text",                "category", MUTE),
            ("101", "  Need refund  ",     "billing",  TEXT),
            ("101", "  Need refund  ",     "billing",  P_CORAL),
            ("102", "Can't log in",        "NaN",      P_AMBER),
            ("103", "App crashes on save", "bug",      TEXT),
        ]
        table = VGroup()
        for r_i, (c1, c2, c3, col) in enumerate(rows_data):
            row_bg = card(9.8, 0.52, fill=PANEL2 if r_i == 0 else PANEL, stroke=LINE, stroke_w=1.5, radius=0.08)
            t1 = mono(c1, size=18, color=col).move_to(row_bg.get_left() + RIGHT * 0.9)
            t2 = mono(c2, size=18, color=col).move_to(row_bg.get_left() + RIGHT * 4.4)
            t3 = mono(c3, size=18, color=col).move_to(row_bg.get_right() + LEFT * 1.4)
            table.add(VGroup(row_bg, t1, t2, t3))
        table.arrange(DOWN, buff=0.07).move_to(UP * 1.42)
        bar = quote_banner('df = pd.read_csv("data/tickets.csv")', accent=P_BLUE, w=10.2).move_to(DOWN * 0.72)
        self.set_stage(table, bar)
        self.splay(FadeIn(table), FadeIn(bar), run_time=0.6)

        self.sync("p3")
        b2 = quote_banner("df.head()  ·  df.info()  ·  df.isna().sum()  ->  1 missing", accent=P_AMBER, w=10.2).move_to(DOWN * 0.72)
        self.splay(Transform(bar, b2), Indicate(table[3], color=P_AMBER), run_time=0.55)

        self.sync("p4")
        b3 = quote_banner("df = df.drop_duplicates()   # removes duplicate #101", accent=P_CORAL, w=10.2).move_to(DOWN * 0.72)
        self.splay(Transform(bar, b3), Indicate(table[2], color=P_CORAL), table[2].animate.set_opacity(0.18), run_time=0.6)

        self.sync("p5")
        b4 = quote_banner('df["category"].fillna("other")  ·  df["text"].str.strip()', accent=P_GREEN, w=10.8).move_to(DOWN * 0.72)
        self.splay(Transform(bar, b4), Indicate(table[1], color=P_GREEN), run_time=0.55)

        self.sync("p6")
        b5 = quote_banner('df["category"].value_counts()  ->  df.to_sql("tickets", conn)', accent=P_TEAL, w=10.8).move_to(DOWN * 0.72)
        self.splay(Transform(bar, b5), run_time=0.5)

        self.sync("p7")
        mc = mistake_card("Always reassign:  df = df.drop_duplicates()", "Most pandas methods return a new DataFrame and leave df unchanged.", w=11.4).move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.12), run_time=0.5)

    # =========================================================================
    # 15. TESTING WITH PYTEST
    # =========================================================================
    def ch_testing(self):
        t_code = code_panel([
            ("@pytest.fixture", P_PURPLE),
            ('def sample_ticket():  return "  REFUND  "', P_BLUE),
            ("", TEXT),
            ("def test_valid(sample_ticket):", P_GREEN),
            ('    assert clean_text(sample_ticket) == "refund"', TEXT),
            ("", TEXT),
            ("def test_empty():", P_AMBER),
            ('    assert clean_text("   ") == ""', TEXT),
        ], title="tests/test_cleaner.py", w=6.8, font_size=17)[0].move_to(LEFT * 2.5 + UP * 0.95)
        term = code_panel([
            ("$ uv run pytest", P_BLUE),
            ("tests/test_cleaner.py ..  [100%]", P_GREEN),
            ("2 passed in 0.06s", P_GREEN),
            ("# exit code 0 -> CI PASS", P_TEAL),
            ("", TEXT),
            ("# F -> exit code 1", P_CORAL),
            ("# GitHub Actions blocks release!", P_CORAL),
        ], title="terminal / CI gate", w=4.9, font_size=17)[0].move_to(RIGHT * 3.8 + UP * 0.95)
        self.set_stage(t_code)
        self.splay(FadeIn(t_code, shift=UP * 0.12), run_time=0.55)
        self.sync("t3")
        self.splay(Indicate(t_code, color=P_PURPLE), run_time=0.5)
        self.sync("t5")
        self.set_stage(term)
        self.splay(FadeIn(term, shift=LEFT * 0.18), run_time=0.55)

        mc = mistake_card("Test edge cases, not just the happy path", "Empty strings, missing fields, and wrong types catch real bugs before users do.", w=11.4).move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.12), run_time=0.5)

    # =========================================================================
    # 16. COMPLETE ZERO-TO-ADVANCED MISSION
    # =========================================================================
    def ch_mission(self):
        h = txt("Your Complete Zero → Advanced Python Mission", size=33, color=P_AMBER, weight="BOLD").move_to(UP * 2.35)
        b1 = labeled_box("FOUNDATIONS", "uv init · pandas · pytest · Ticket @dataclass", w=10.8, h=1.0, accent=P_TEAL).move_to(UP * 1.15)
        b2 = labeled_box("INTERMEDIATE", "pandas cleaner · pathlib/JSON · try/except · yield generator", w=10.8, h=1.0, accent=P_AMBER).move_to(DOWN * 0.05)
        b3 = labeled_box("ADVANCED", "@retry decorator · Pydantic schema · asyncio.gather() · pytest CI", w=10.8, h=1.0, accent=P_CORAL).move_to(DOWN * 1.25)
        self.set_stage(h, b1)
        self.splay(FadeIn(h), FadeIn(b1, shift=UP * 0.12), run_time=0.6)

        self.sync("q3")
        self.set_stage(b2)
        self.splay(FadeIn(b2, shift=UP * 0.12), run_time=0.55)

        self.sync("q4")
        self.set_stage(b3)
        self.splay(FadeIn(b3, shift=UP * 0.12), run_time=0.55)

        self.sync("q6")
        nxt = quote_banner("Next Episode  →  Episode 03: Git (Commits, Branches & Pull Requests)", accent=P_BLUE, w=11.2)
        nxt.move_to(DOWN * 2.35)
        self.set_stage(nxt)
        self.splay(FadeIn(nxt, shift=UP * 0.12), run_time=0.55)
