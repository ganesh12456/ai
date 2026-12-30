"""Tool Belt Series - Episode 2 (v3): Python Zero to Advanced for AI Engineering.
Editorial illustrations + motion graphics + real support-ai code examples.
Mathematical zero-overlap layout grid:
  - Header + rule:        y in [+3.18, +3.75]
  - Left visual column:   x = -3.45, max_w = 5.4, max_h = 3.9, y = +0.72
  - Right code/card col:  x = +3.05, max_w = 6.2, y = +0.72
  - Bottom banner:        y = -2.06, height = 0.96  (y in [-2.54, -1.58])
  - Caption safe zone:    y in [-3.85, -2.75] (ALWAYS EMPTY)
  - Progress bar:         y = -3.955
"""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from manimlib import *
from ui_kit import (
    BG, PANEL, PANEL2, LINE, TEXT, MUTE,
    P_BLUE, P_TEAL, P_AMBER, P_CORAL, P_GREEN, P_PURPLE,
    txt, mono, card, pill, labeled_box, framed_image,
    code_panel, bottom_banner, make_header,
)


CHAPTER_META = [
    ("intro",             "Python: Zero to Advanced",       P_BLUE,   "START HERE"),
    ("why",               "Why Python for AI?",             P_BLUE,   "BASICS"),
    ("memory",            "Variables, Types & Memory",      P_TEAL,   "BASICS"),
    ("structures",        "Core Data Structures",           P_TEAL,   "BASICS"),
    ("control",           "Control Flow & Comprehensions",  P_TEAL,   "BASICS"),
    ("functions",         "Functions, Scope & Type Hints",  P_AMBER,  "BASICS"),
    ("functional",        "Functional Tools & Closures",    P_AMBER,  "INTERMEDIATE"),
    ("classes",           "Classes, OOP & Dataclasses",     P_AMBER,  "INTERMEDIATE"),
    ("modules",           "Modules & Project Layout",       P_PURPLE, "INTERMEDIATE"),
    ("files",             "Files, JSON & Error Handling",   P_PURPLE, "INTERMEDIATE"),
    ("advanced_patterns", "Generators & Decorators",        P_CORAL,  "ADVANCED"),
    ("asyncio",           "Asyncio & Concurrency",          P_CORAL,  "ADVANCED"),
    ("typing_pydantic",   "Typing & Pydantic Validation",   P_CORAL,  "ADVANCED"),
    ("venv",              "Virtual Environments & uv",      P_GREEN,  "TOOLING"),
    ("pandas",            "Cleaning Data with pandas",      P_GREEN,  "TOOLING"),
    ("testing",           "Testing with pytest",            P_GREEN,  "TOOLING"),
    ("mission",           "Zero-to-Advanced Mission",       P_AMBER,  "SUMMARY"),
]

# Fixed non-overlapping grid anchors
LEFT_POS = np.array([-3.45, 0.72, 0.0])
RIGHT_POS = np.array([3.05, 0.72, 0.0])
BANNER_POS = np.array([0.0, -2.06, 0.0])


class Ep02PythonV3(Scene):
    def setup(self):
        with open("data/timeline.json", encoding="utf-8") as f:
            self.tl = json.load(f)
        self.cues = self.tl["cues"]
        self.scenes_map = {s["id"]: s for s in self.tl["scenes"]}
        self.total_dur = self.tl["duration"]
        self.clock = 0.0
        self.stage = Group()
        self.hdr = None

    def splay(self, *anims, run_time=0.45, **kwargs):
        self.play(*anims, run_time=run_time, **kwargs)
        self.clock += run_time

    def swait(self, dt):
        if dt > 0.02:
            self.wait(dt)
            self.clock += dt

    def sync(self, cue_id, lead=0.0):
        target = self.cues[cue_id] - lead
        gap = target - self.clock
        if gap > 0.03:
            self.swait(gap)

    def sync_end(self, sc_id):
        target = self.scenes_map[sc_id]["end"]
        gap = target - self.clock
        if gap > 0.03:
            self.swait(gap)

    def track(self, *mobs):
        for m in mobs:
            self.stage.add(m)

    def clear_stage_fast(self):
        """Fast 0.22s wipe so elements never overlap across sections."""
        old = list(self.stage)
        if old:
            self.splay(FadeOut(Group(*old)), run_time=0.22)
            self.remove(*old)
            self.stage = Group()

    def replace_banner(self, old_banner, new_banner):
        new_banner.move_to(BANNER_POS)
        if old_banner is not None:
            self.splay(FadeOut(old_banner), run_time=0.18)
            self.remove(old_banner)
            if old_banner in self.stage:
                self.stage.remove(old_banner)
        self.track(new_banner)
        self.splay(FadeIn(new_banner, shift=UP * 0.12), run_time=0.30)
        return new_banner

    def start_chapter(self, idx, sc_id, title, accent, level):
        old = list(self.stage)
        if self.hdr is not None:
            old.append(self.hdr)
        if old:
            self.splay(FadeOut(Group(*old)), run_time=0.24)
            self.remove(*old)
            self.stage = Group()
            self.hdr = None
        self.hdr = make_header(idx, title, accent, level)
        self.splay(FadeIn(self.hdr), run_time=0.24)

    def add_progress_bar(self):
        bar_w = 14.22
        bar_h = 0.09
        track = Rectangle(width=bar_w, height=bar_h).set_fill(PANEL2, opacity=0.95).set_stroke(width=0)
        track.move_to(DOWN * 3.955)
        self.add(track)
        fill = Rectangle(width=0.01, height=bar_h).set_fill(P_BLUE, opacity=1.0).set_stroke(width=0)
        fill.move_to(np.array([-bar_w / 2 + 0.005, -3.955, 0]))
        t_ref = [0.0]

        def upd(m, dt):
            t_ref[0] += dt
            frac = min(1.0, max(0.002, t_ref[0] / max(1.0, self.total_dur)))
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
        for idx, (sc_id, title, accent, level) in enumerate(CHAPTER_META):
            self.start_chapter(idx, sc_id, title, accent, level)
            handlers[sc_id]()
            self.sync_end(sc_id)

        rem = self.total_dur - self.clock
        if rem > 0.05:
            self.swait(rem)

    # =========================================================================
    # 0. INTRO
    # =========================================================================
    def ch_intro(self):
        badge = pill("COMPLETE VISUAL PYTHON GUIDE  ·  ZERO TO ADVANCED", accent=P_BLUE, size=18)
        h1 = txt("Python for AI Engineering", size=54, color=TEXT, weight="BOLD")
        sub = txt("Real illustrations · Motion graphics · Live support-ai examples", size=22, color=MUTE)
        hero = VGroup(badge, h1, sub).arrange(DOWN, buff=0.22).move_to(UP * 1.45)
        self.track(hero)
        self.splay(FadeIn(hero, shift=UP * 0.2), run_time=0.65)

        self.sync("b")
        ladder = VGroup(
            labeled_box("1. Basics", "Types · Loops · Functions", w=3.7, h=1.18, accent=P_TEAL),
            labeled_box("2. Intermediate", "OOP · Modules · Files", w=3.7, h=1.18, accent=P_AMBER),
            labeled_box("3. Advanced", "Generators · Async · Pydantic", w=3.9, h=1.18, accent=P_CORAL),
        ).arrange(RIGHT, buff=0.35).move_to(DOWN * 0.35)
        self.track(ladder)
        self.splay(LaggedStart(*[FadeIn(x, shift=UP * 0.16) for x in ladder], lag_ratio=0.16), run_time=0.8)

        self.sync("c")
        bn = bottom_banner("PROJECT", "Every concept builds our real support-ai assistant", accent=P_GREEN).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

        self.sync("d")
        self.splay(Indicate(ladder[0], color=P_TEAL), Indicate(ladder[1], color=P_AMBER), Indicate(ladder[2], color=P_CORAL), run_time=0.7)

    # =========================================================================
    # 1. WHY PYTHON (with editorial director illustration)
    # =========================================================================
    def ch_why(self):
        img = framed_image("why_director.png", max_w=5.3, max_h=3.85, accent=P_AMBER, caption="Python directs fast engines").move_to(LEFT_POS)
        self.track(img)
        self.splay(FadeIn(img, shift=RIGHT * 0.18), run_time=0.6)

        self.sync("w2")
        pods = VGroup(
            labeled_box("C / C++ Kernels", "NumPy & pandas arrays", w=5.6, h=1.05, accent=P_TEAL),
            labeled_box("CUDA / GPU Cores", "PyTorch neural networks", w=5.6, h=1.05, accent=P_BLUE),
            labeled_box("Rust Engines", "uv & Pydantic validation", w=5.6, h=1.05, accent=P_PURPLE),
        ).arrange(DOWN, buff=0.28).move_to(RIGHT_POS)
        self.track(pods)
        self.splay(FadeIn(pods[0], shift=LEFT * 0.18), run_time=0.45)

        self.sync("w3")
        self.splay(FadeIn(pods[1], shift=LEFT * 0.18), FadeIn(pods[2], shift=LEFT * 0.18), run_time=0.65)

        self.sync("w4")
        bn = bottom_banner("KEY RULE", "Python is fast because it commands fast engines", accent=P_AMBER).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 2. VARIABLES, TYPES & MEMORY (with AI glass memory cubes illustration)
    # =========================================================================
    def ch_memory(self):
        img = framed_image("mem_boxes.png", max_w=5.2, max_h=3.85, accent=P_TEAL, caption="Name tags point to objects in RAM").move_to(LEFT_POS)
        types = VGroup(
            labeled_box("str", '"Need a refund"', w=2.75, h=0.92, accent=P_GREEN),
            labeled_box("int", "101", w=2.75, h=0.92, accent=P_BLUE),
            labeled_box("float", "0.92", w=2.75, h=0.92, accent=P_TEAL),
            labeled_box("bool", "True / False", w=2.75, h=0.92, accent=P_AMBER),
            labeled_box("None", "empty value", w=2.75, h=0.92, accent=MUTE),
        ).arrange_in_grid(n_rows=3, n_cols=2, buff=0.22).move_to(RIGHT_POS)
        self.track(img, types)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), run_time=0.55)

        self.sync("v2")
        self.splay(LaggedStart(*[FadeIn(t, shift=UP * 0.12) for t in types], lag_ratio=0.12), run_time=0.8)

        self.sync("v3")
        self.remove(types)
        self.stage.remove(types)
        mut_code = code_panel([
            ("# IMMUTABLE (new object created)", P_BLUE),
            ('s = "hi"  ->  s = s + "!"', TEXT),
            ("", TEXT),
            ("# MUTABLE (changes SAME object!)", P_CORAL),
            ("a = [1, 2]", TEXT),
            ("b = a             # alias tag!", P_AMBER),
            ("b.append(3)       # a is [1, 2, 3]!", P_CORAL),
        ], title="memory_demo.py", w=5.8, font_size=17, accent=P_AMBER).move_to(RIGHT_POS)
        self.track(mut_code)
        self.splay(FadeIn(mut_code, shift=LEFT * 0.15), run_time=0.5)

        self.sync("v5")
        self.splay(Indicate(mut_code, color=P_CORAL), run_time=0.55)

        self.sync("v6")
        bn = bottom_banner("MISTAKE", '"5" + "5" gives "55", not 10', "Check type(x) & convert with int(x)", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 3. CORE DATA STRUCTURES
    # =========================================================================
    def ch_structures(self):
        grid = VGroup(
            labeled_box("list [ ]", "Ordered · Mutable · Duplicates OK", w=5.6, h=1.32, accent=P_BLUE),
            labeled_box("tuple ( )", "Ordered · Locked (Immutable)", w=5.6, h=1.32, accent=P_PURPLE),
            labeled_box("dict { k: v }", "Key → Value · O(1) instant lookup", w=5.6, h=1.32, accent=P_AMBER),
            labeled_box("set { x }", "Unique items · Fast dedupe", w=5.6, h=1.32, accent=P_TEAL),
        ).arrange_in_grid(n_rows=2, n_cols=2, buff=0.42).move_to(UP * 0.68)
        self.track(grid)
        self.splay(FadeIn(grid[0], shift=UP * 0.12), run_time=0.45)
        self.sync("d2")
        self.splay(Indicate(grid[0], color=P_BLUE), run_time=0.45)
        self.sync("d3")
        self.splay(FadeIn(grid[1], shift=UP * 0.12), run_time=0.45)
        self.sync("d4")
        self.splay(FadeIn(grid[2], shift=UP * 0.12), run_time=0.45)
        self.sync("d5")
        self.splay(FadeIn(grid[3], shift=UP * 0.12), run_time=0.45)

        self.sync("d6")
        bn = bottom_banner("REAL DATA", 'tickets = [ {"id": 101, "category": "billing"}, {"id": 102, "category": "login"} ]', accent=P_GREEN).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 4. CONTROL FLOW & COMPREHENSIONS
    # =========================================================================
    def ch_control(self):
        left = code_panel([
            ("if score < 0.7:", P_AMBER),
            ("    escalate_human(ticket)", P_CORAL),
            ("elif score < 0.85:", P_AMBER),
            ("    draft_review(ticket)", P_BLUE),
            ("else:", P_AMBER),
            ("    draft_auto(ticket)", P_GREEN),
        ], title="if / elif / else  (4 spaces)", w=5.4, font_size=17, accent=P_AMBER).move_to(LEFT_POS + UP * 0.25)

        right = code_panel([
            ("for i, t in enumerate(tickets):", P_BLUE),
            ("    print(i, t['category'])", TEXT),
            ("", TEXT),
            ("for t, lbl in zip(tickets, labels):", P_TEAL),
            ("    check(t, lbl)", TEXT),
            ("", TEXT),
            ("# One-line comprehension:", P_GREEN),
            ("b = [t for t in tickets if t['cat']=='billing']", P_GREEN),
        ], title="loops & comprehensions", w=6.2, font_size=16, accent=P_TEAL).move_to(RIGHT_POS + UP * 0.25)

        self.track(left)
        self.splay(FadeIn(left, shift=RIGHT * 0.15), run_time=0.5)
        self.sync("c3")
        self.track(right)
        self.splay(FadeIn(right, shift=LEFT * 0.15), run_time=0.5)
        self.sync("c4")
        self.splay(Indicate(right, color=P_TEAL), run_time=0.5)
        self.sync("c5")
        self.splay(Indicate(right, color=P_GREEN), run_time=0.5)

        self.sync("c6")
        bn = bottom_banner("MISTAKE", "= assigns a value   vs   == compares two values", "Always indent with 4 spaces", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 5. FUNCTIONS (with blender illustration)
    # =========================================================================
    def ch_functions(self):
        img = framed_image("func_blender.png", max_w=5.1, max_h=3.85, accent=P_AMBER, caption="Messy input → clean output").move_to(LEFT_POS)
        fn = code_panel([
            ("def clean_text(text: str, max_w: int = 50) -> str:", P_BLUE),
            ("    words = text.strip().lower().split()", TEXT),
            ('    return " ".join(words[:max_w])', P_GREEN),
            ("", TEXT),
            ("def log(*args, **kwargs):", P_AMBER),
            ("    # args=tuple, kwargs=dict", MUTE),
        ], title="src/cleaner.py", w=6.2, font_size=16, accent=P_BLUE).move_to(RIGHT_POS + UP * 0.38)
        self.track(img, fn)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), FadeIn(fn, shift=LEFT * 0.15), run_time=0.6)

        self.sync("f3")
        self.splay(Indicate(fn, color=P_BLUE), run_time=0.45)
        self.sync("f4")
        self.splay(Indicate(fn, color=P_AMBER), run_time=0.45)

        self.sync("f5")
        legb = VGroup(
            pill("L: Local", P_GREEN, 15),
            pill("E: Enclosing", P_TEAL, 15),
            pill("G: Global", P_BLUE, 15),
            pill("B: Built-in", P_PURPLE, 15),
        ).arrange(RIGHT, buff=0.14).next_to(fn, DOWN, buff=0.35)
        self.track(legb)
        self.splay(LaggedStart(*[FadeIn(x, shift=UP * 0.1) for x in legb], lag_ratio=0.12), run_time=0.55)

        self.sync("f6")
        bn = bottom_banner("MISTAKE", "print() only shows text  ·  return hands data back", "No return = returns None", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 6. FUNCTIONAL TOOLS & CLOSURES
    # =========================================================================
    def ch_functional(self):
        c1 = code_panel([
            ("# Sort tickets by confidence score", MUTE),
            ("ranked = sorted(tickets, key=lambda t: t['score'], reverse=True)", P_AMBER),
            ("", TEXT),
            ("# Transform & filter in one line", MUTE),
            ("texts  = list(map(lambda t: t['text'], tickets))", P_BLUE),
            ("urgent = list(filter(lambda t: t['score'] > 0.9, tickets))", P_GREEN),
        ], title="lambda · sorted · map · filter", w=11.4, font_size=17, accent=P_AMBER).move_to(UP * 1.38)
        self.track(c1)
        self.splay(FadeIn(c1, shift=UP * 0.14), run_time=0.55)

        self.sync("fn3")
        self.splay(Indicate(c1, color=P_GREEN), run_time=0.5)

        self.sync("fn4")
        c2 = code_panel([
            ("def make_threshold(limit: float):    # remembers 'limit'", P_PURPLE),
            ("    def is_confident(score: float) -> bool:", P_TEAL),
            ("        return score >= limit", P_GREEN),
            ("    return is_confident", P_PURPLE),
        ], title="Closure  →  powers @decorators", w=11.4, font_size=17, accent=P_PURPLE).move_to(DOWN * 0.72)
        self.track(c2)
        self.splay(FadeIn(c2, shift=UP * 0.14), run_time=0.55)

        bn = bottom_banner("WHY IT MATTERS", "Functions are objects you can pass around and wrap", accent=P_TEAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.1), run_time=0.4)

    # =========================================================================
    # 7. CLASSES, OOP & DATACLASSES (with cookie cutter illustration)
    # =========================================================================
    def ch_classes(self):
        img = framed_image("oop_cookiecutter.png", max_w=5.1, max_h=3.85, accent=P_AMBER, caption="1 class blueprint → many objects").move_to(LEFT_POS)
        dc = code_panel([
            ("from dataclasses import dataclass", MUTE),
            ("", TEXT),
            ("@dataclass", P_AMBER),
            ("class Ticket:", P_AMBER),
            ("    id: int", TEXT),
            ("    text: str", TEXT),
            ("    category: str = 'other'", P_GREEN),
            ("", TEXT),
            ("class UrgentTicket(Ticket):  # inherit", P_PURPLE),
            ("    priority: str = 'high'", P_CORAL),
        ], title="src/models.py", w=6.1, font_size=16, accent=P_AMBER).move_to(RIGHT_POS + UP * 0.25)
        self.track(img, dc)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), run_time=0.5)
        self.sync("l3")
        self.splay(FadeIn(dc, shift=LEFT * 0.15), run_time=0.5)
        self.sync("l4")
        self.splay(Indicate(dc, color=P_PURPLE), run_time=0.45)

        self.sync("l6")
        libs = VGroup(
            pill("Pydantic", P_BLUE, 14),
            pill("scikit-learn", P_TEAL, 14),
            pill("PyTorch nn.Module", P_AMBER, 14),
            pill("FastAPI", P_GREEN, 14),
        ).arrange(RIGHT, buff=0.14).next_to(dc, DOWN, buff=0.32)
        self.track(libs)
        self.splay(FadeIn(libs, shift=UP * 0.1), run_time=0.45)

        self.sync("l7")
        bn = bottom_banner("MISTAKE", "Always write  self.field = field  inside __init__", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 8. MODULES & PROJECT LAYOUT (with AI workshop drawers illustration)
    # =========================================================================
    def ch_modules(self):
        img = framed_image("mod_drawers.png", max_w=5.1, max_h=3.85, accent=P_PURPLE, caption="Organized drawers = clean modules").move_to(LEFT_POS)
        imp = code_panel([
            ("# support-ai/ layout", MUTE),
            ("# src/router/classifier.py", P_BLUE),
            ("# src/retrieval/search.py", P_TEAL),
            ("# src/api/main.py", P_AMBER),
            ("", TEXT),
            ("from src.cleaner import clean_text", P_GREEN),
            ("", TEXT),
            ('if __name__ == "__main__":', P_AMBER),
            ("    run_pipeline()", TEXT),
        ], title="imports & entry point", w=6.1, font_size=16, accent=P_PURPLE).move_to(RIGHT_POS)
        self.track(img, imp)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), FadeIn(imp, shift=LEFT * 0.15), run_time=0.6)

        self.sync("m6")
        bn = bottom_banner("MISTAKE", "Never name a script json.py or pandas.py", "It shadows the real library", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 9. FILES, JSON & ERROR HANDLING
    # =========================================================================
    def ch_files(self):
        p_code = code_panel([
            ("from pathlib import Path", P_BLUE),
            ('path = Path("data") / "tickets.json"', P_GREEN),
            ('with open(path, encoding="utf-8") as f:', P_AMBER),
            ("    data = json.loads(f.read())  # str -> dict", TEXT),
        ], title="pathlib + with open + json", w=11.2, font_size=18, accent=P_PURPLE).move_to(UP * 1.5)
        self.track(p_code)
        self.splay(FadeIn(p_code, shift=UP * 0.14), run_time=0.5)

        self.sync("e5")
        te = code_panel([
            ("try:      raw = path.read_text()", P_BLUE),
            ("except FileNotFoundError as e:  log.error(e)", P_CORAL),
            ("else:     process(raw)", P_GREEN),
            ("finally:  close_metrics()", P_AMBER),
        ], title="Safe error handling", w=11.2, font_size=18, accent=P_TEAL).move_to(DOWN * 0.45)
        self.track(te)
        self.splay(FadeIn(te, shift=UP * 0.14), run_time=0.5)

        self.sync("e6")
        bn = bottom_banner("MISTAKE", "Never write bare  except: pass", "Catch specific errors and log them", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 10. ADVANCED: GENERATORS & DECORATORS (with tank vs faucet illustration)
    # =========================================================================
    def ch_advanced_patterns(self):
        img = framed_image("gen_stream.png", max_w=5.1, max_h=3.85, accent=P_TEAL, caption="Full list (RAM) vs yield stream").move_to(LEFT_POS)
        gen = code_panel([
            ("# Generator: 1 ticket at a time", P_GREEN),
            ("def stream_tickets(path):", P_BLUE),
            ("    with open(path) as f:", TEXT),
            ("        for line in f:", TEXT),
            ("            yield line.strip()", P_GREEN),
            ("", TEXT),
            ("# Huge files fit in tiny RAM!", MUTE),
        ], title="lazy yield pipeline", w=6.0, font_size=17, accent=P_TEAL).move_to(RIGHT_POS)
        self.track(img, gen)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), FadeIn(gen, shift=LEFT * 0.15), run_time=0.6)

        self.sync("a4")
        self.remove(gen)
        self.stage.remove(gen)
        dec = code_panel([
            ("def timer(fn):", P_AMBER),
            ("    def wrapper(*a, **kw):", P_BLUE),
            ("        t0 = time.time()", TEXT),
            ("        out = fn(*a, **kw)", P_TEAL),
            ("        print(time.time()-t0)", P_GREEN),
            ("        return out", P_BLUE),
            ("    return wrapper", P_AMBER),
            ("", TEXT),
            ("@timer   # @app.get & @retry!", P_PURPLE),
            ("def call_llm(prompt): ...", TEXT),
        ], title="decorators", w=6.0, font_size=16, accent=P_AMBER).move_to(RIGHT_POS)
        self.track(dec)
        self.splay(FadeIn(dec, shift=LEFT * 0.15), run_time=0.5)

        self.sync("a6")
        bn = bottom_banner("USED EVERYWHERE", "@app.get('/health')  ·  @pytest.fixture  ·  @retry(times=3)", accent=P_PURPLE).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 11. ADVANCED: ASYNCIO (with parallel express lanes illustration)
    # =========================================================================
    def ch_asyncio(self):
        img = framed_image("async_lanes.png", max_w=5.2, max_h=3.85, accent=P_GREEN, caption="1 jammed lane (10s) vs 5 lanes (~2s)").move_to(LEFT_POS)
        code = code_panel([
            ("import asyncio", MUTE),
            ("", TEXT),
            ("async def call_llm(prompt: str):", P_BLUE),
            ("    await asyncio.sleep(2.0)  # API wait", P_TEAL),
            ("    return 'ok'", P_GREEN),
            ("", TEXT),
            ("async def run_batch(prompts):", P_AMBER),
            ("    return await asyncio.gather(", P_GREEN),
            ("        *(call_llm(p) for p in prompts)", P_GREEN),
            ("    )   # 5 calls finish in ~2s!", P_AMBER),
        ], title="async_batch.py", w=6.1, font_size=16, accent=P_GREEN).move_to(RIGHT_POS)
        self.track(img, code)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), FadeIn(code, shift=LEFT * 0.15), run_time=0.6)

        self.sync("y4")
        self.splay(Indicate(code, color=P_GREEN), run_time=0.55)

        self.sync("y5")
        bn = bottom_banner("RULE", "I/O waiting (APIs, DB) → asyncio / threads   ·   Heavy CPU math → multiprocessing", accent=P_AMBER).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 12. ADVANCED: TYPING & PYDANTIC (with AI checkpoint gate illustration)
    # =========================================================================
    def ch_typing_pydantic(self):
        img = framed_image("pydantic_gate.png", max_w=5.2, max_h=3.85, accent=P_TEAL, caption="Valid passes · broken JSON blocked").move_to(LEFT_POS)
        pyd = code_panel([
            ("from pydantic import BaseModel, Field", MUTE),
            ("", TEXT),
            ("class AssistantReply(BaseModel):", P_AMBER),
            ("    draft: str", TEXT),
            ("    cited_ids: list[str]", P_BLUE),
            ("    confidence: float = Field(ge=0, le=1)", P_TEAL),
            ("    needs_review: bool", P_GREEN),
            ("", TEXT),
            ("# 'high' instead of 0.92 -> REJECT!", P_CORAL),
        ], title="runtime schema", w=6.1, font_size=16, accent=P_TEAL).move_to(RIGHT_POS)
        self.track(img, pyd)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), FadeIn(pyd, shift=LEFT * 0.15), run_time=0.6)

        self.sync("tp4")
        self.splay(Indicate(img, color=P_CORAL), run_time=0.5)

        self.sync("tp5")
        bn = bottom_banner("PRODUCTION", "FastAPI + Pydantic + Structured LLM Output = rock-solid contract", accent=P_BLUE).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 13. VENV & UV (with AI isolated cooking pots illustration)
    # =========================================================================
    def ch_venv(self):
        img = framed_image("venv_pots.png", max_w=5.2, max_h=3.85, accent=P_BLUE, caption="Isolated pots = zero dependency clash").move_to(LEFT_POS)
        cmds = VGroup(
            labeled_box("1.  uv init", "Creates pyproject.toml recipe", w=5.6, h=1.05, accent=P_BLUE),
            labeled_box("2.  uv add pandas pytest", "Installs to .venv + writes uv.lock", w=5.6, h=1.05, accent=P_GREEN),
            labeled_box("3.  uv run python app.py", "Runs inside .venv automatically", w=5.6, h=1.05, accent=P_AMBER),
        ).arrange(DOWN, buff=0.28).move_to(RIGHT_POS)
        self.track(img, cmds)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), run_time=0.55)
        self.sync("n4")
        self.splay(LaggedStart(*[FadeIn(c, shift=LEFT * 0.15) for c in cmds], lag_ratio=0.18), run_time=0.75)

        self.sync("n5")
        bn = bottom_banner("MISTAKE", "Never commit .venv/ to Git", "Add to .gitignore · commit pyproject.toml + uv.lock", accent=P_CORAL).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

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
            rb = card(10.6, 0.56, fill=PANEL2 if r_i == 0 else PANEL, stroke=LINE, stroke_w=1.5, radius=0.08)
            t1 = mono(c1, size=18, color=col).move_to(rb.get_left() + RIGHT * 1.0)
            t2 = mono(c2, size=18, color=col).move_to(rb.get_left() + RIGHT * 4.8)
            t3 = mono(c3, size=18, color=col).move_to(rb.get_right() + LEFT * 1.6)
            table.add(VGroup(rb, t1, t2, t3))
        table.arrange(DOWN, buff=0.09).move_to(UP * 0.95)
        self.track(table)
        self.splay(FadeIn(table, shift=UP * 0.12), run_time=0.55)

        bn = self.replace_banner(None, bottom_banner("STEP 1", 'df = pd.read_csv("data/tickets.csv")', accent=P_BLUE))
        self.sync("p3")
        bn = self.replace_banner(bn, bottom_banner("STEP 2", "df.head() · df.info() · df.isna().sum()", "1 missing value spotted", accent=P_AMBER))
        self.splay(Indicate(table[3], color=P_AMBER), run_time=0.45)

        self.sync("p4")
        bn = self.replace_banner(bn, bottom_banner("STEP 3", "df = df.drop_duplicates()", "removes duplicate row #101", accent=P_CORAL))
        self.splay(table[2].animate.set_opacity(0.18), run_time=0.45)

        self.sync("p5")
        bn = self.replace_banner(bn, bottom_banner("STEP 4", 'df["category"].fillna("other") · df["text"].str.strip()', accent=P_GREEN))
        self.splay(Indicate(table[1], color=P_GREEN), run_time=0.45)

        self.sync("p6")
        bn = self.replace_banner(bn, bottom_banner("STEP 5", 'df["category"].value_counts() -> df.to_sql("tickets", conn)', accent=P_TEAL))

        self.sync("p7")
        self.replace_banner(bn, bottom_banner("MISTAKE", "Always reassign: df = df.drop_duplicates()", accent=P_CORAL))

    # =========================================================================
    # 15. PYTEST (with AI emerald radar sensor illustration)
    # =========================================================================
    def ch_testing(self):
        img = framed_image("pytest_sensor.png", max_w=5.1, max_h=3.85, accent=P_GREEN, caption="Auto radar catches broken code").move_to(LEFT_POS)
        t_code = code_panel([
            ("@pytest.fixture", P_PURPLE),
            ('def sample(): return "  REFUND  "', P_BLUE),
            ("", TEXT),
            ("def test_valid(sample):", P_GREEN),
            ('    assert clean_text(sample) == "refund"', TEXT),
            ("", TEXT),
            ("def test_empty():", P_AMBER),
            ('    assert clean_text("   ") == ""', TEXT),
            ("", TEXT),
            ("# $ uv run pytest -> exit 0 (PASS)", P_TEAL),
        ], title="tests/test_cleaner.py", w=6.2, font_size=16, accent=P_GREEN).move_to(RIGHT_POS)
        self.track(img, t_code)
        self.splay(FadeIn(img, shift=RIGHT * 0.15), FadeIn(t_code, shift=LEFT * 0.15), run_time=0.6)

        self.sync("t3")
        self.splay(Indicate(t_code, color=P_PURPLE), run_time=0.45)
        self.sync("t5")
        bn = bottom_banner("CI GATE", "Exit code 0 = PASS   ·   Exit code 1 = BLOCK release in GitHub Actions", accent=P_GREEN).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)

    # =========================================================================
    # 16. COMPLETE MISSION
    # =========================================================================
    def ch_mission(self):
        h = txt("Your Zero → Advanced Python Mission", size=34, color=P_AMBER, weight="BOLD").move_to(UP * 2.25)
        b1 = labeled_box("FOUNDATIONS", "uv init · pandas · pytest · Ticket @dataclass", w=11.0, h=0.98, accent=P_TEAL).move_to(UP * 1.1)
        b2 = labeled_box("INTERMEDIATE", "pandas cleaner · pathlib/JSON · try/except · yield generator", w=11.0, h=0.98, accent=P_AMBER).move_to(DOWN * 0.05)
        b3 = labeled_box("ADVANCED", "@retry decorator · Pydantic schema · asyncio.gather() · pytest CI", w=11.0, h=0.98, accent=P_CORAL).move_to(DOWN * 1.2)
        self.track(h, b1)
        self.splay(FadeIn(h), FadeIn(b1, shift=UP * 0.12), run_time=0.55)

        self.sync("q3")
        self.track(b2)
        self.splay(FadeIn(b2, shift=UP * 0.12), run_time=0.5)
        self.sync("q4")
        self.track(b3)
        self.splay(FadeIn(b3, shift=UP * 0.12), run_time=0.5)
        self.sync("q6")
        bn = bottom_banner("NEXT EPISODE", "Episode 03: Git (Commits, Branches & Pull Requests)", accent=P_BLUE).move_to(BANNER_POS)
        self.track(bn)
        self.splay(FadeIn(bn, shift=UP * 0.12), run_time=0.45)
