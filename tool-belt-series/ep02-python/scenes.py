"""Tool Belt Series - Episode 2: Python for AI Engineering (ManimGL visuals).
Synced directly to data/timeline.json generated from narration.txt.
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
    ("intro",     "Welcome to Python",          "Stage 0 · Tool Belt Series",                 P_BLUE),
    ("why",       "Why Python for AI?",         "Readable instructions, fast engines",        P_BLUE),
    ("values",    "Variables, Types & Data",    "Strings, numbers, lists & dictionaries",     P_TEAL),
    ("control",   "Control Flow & Loops",       "Decisions with if, repetition with for",     P_TEAL),
    ("functions", "Functions & Type Hints",     "Reusable blocks with def and return",        P_AMBER),
    ("classes",   "Classes & Dataclasses",      "Blueprints, self, attributes & methods",     P_AMBER),
    ("modules",   "Modules & Project Layout",   "Splitting code cleanly across files",        P_PURPLE),
    ("files",     "Files, JSON & Errors",       "Pathlib, with open, json & try/except",      P_PURPLE),
    ("venv",      "Virtual Environments & uv",  "Isolated dependencies & reproducible locks", P_GREEN),
    ("pandas",    "Cleaning Data with pandas",  "Inspect, deduplicate & save tickets.csv",    P_GREEN),
    ("testing",   "Testing with pytest",        "Automated checks & exit codes",              P_CORAL),
    ("mission",   "Stage 0 Python Mission",     "8 hands-on tasks to prove you are ready",    P_AMBER),
]


class Ep02Python(Scene):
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
    def splay(self, *anims, run_time=0.55, **kwargs):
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

    def clear_stage(self, run_time=0.35):
        items = list(self.stage)
        if items:
            self.splay(FadeOut(Group(*items)), run_time=run_time)
            self.remove(*items)
            self.stage = Group()

    def set_stage(self, *mobs):
        for m in mobs:
            self.stage.add(m)

    def transition_chapter(self, idx, sc_id, title, subtitle, accent):
        # Clear previous chapter visuals + header
        to_fade = list(self.stage)
        if self.hdr is not None:
            to_fade.append(self.hdr)
        if to_fade:
            self.splay(FadeOut(Group(*to_fade)), run_time=0.35)
            self.remove(*to_fade)
            self.stage = Group()
            self.hdr = None

        if idx > 0 and not self.only_chapter:
            # Show chapter card during the 2.0s inter-chapter gap
            cc = chapter_card(idx, title, subtitle, accent)
            self.splay(FadeIn(cc, shift=UP * 0.2), run_time=0.45)
            sc_start = self.scenes_map[sc_id]["start"]
            hold = max(0.25, sc_start - self.clock - 0.45)
            self.swait(hold)
            self.splay(FadeOut(cc, shift=UP * 0.15), run_time=0.35)
            self.remove(cc)

        self.hdr = header_bar(idx, title, accent)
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
        fill.align_to(track, LEFT).move_to(
            np.array([-bar_w / 2 + 0.005, -3.955, 0])
        )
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
            "values": self.ch_values,
            "control": self.ch_control,
            "functions": self.ch_functions,
            "classes": self.ch_classes,
            "modules": self.ch_modules,
            "files": self.ch_files,
            "venv": self.ch_venv,
            "pandas": self.ch_pandas,
            "testing": self.ch_testing,
            "mission": self.ch_mission,
        }
        for idx, (sc_id, title, sub, accent) in enumerate(CHAPTER_META):
            if self.only_chapter and sc_id != self.only_chapter:
                continue
            self.transition_chapter(idx, sc_id, title, sub, accent)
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
        self.sync("a")
        badge = pill("TOOL BELT SERIES  ·  EPISODE 02", accent=P_BLUE, size=20)
        h1 = txt("Python for AI Engineering", size=58, color=TEXT, weight="BOLD")
        sub = txt("From zero to clean, tested, production-ready scripts", size=24, color=MUTE)
        hero = VGroup(badge, h1, sub).arrange(DOWN, buff=0.28).move_to(UP * 1.15)
        self.set_stage(hero)
        self.splay(FadeIn(hero, shift=UP * 0.25), run_time=0.8)

        self.sync("b")
        ep1 = labeled_box("Ep 01: Terminal", "Control the computer", w=3.7, h=1.05, accent=MUTE)
        ep2 = labeled_box("Ep 02: Python", "Build the AI system", w=3.7, h=1.05, accent=P_BLUE)
        arr = Arrow(LEFT * 0.7, RIGHT * 0.7, color=P_AMBER, stroke_width=4)
        flow = VGroup(ep1, arr, ep2).arrange(RIGHT, buff=0.45).move_to(DOWN * 0.75)
        self.set_stage(flow)
        self.splay(FadeIn(ep1, shift=RIGHT * 0.2), ShowCreation(arr), FadeIn(ep2, shift=LEFT * 0.2), run_time=0.8)

        self.sync("d")
        self.splay(FadeOut(flow), hero.animate.scale(0.72).move_to(UP * 2.15), run_time=0.55)
        self.remove(flow)
        self.stage.remove(flow)

        qs = VGroup(
            labeled_box("1. Why?", "Why AI engineers need it", w=2.9, h=1.35, accent=P_BLUE),
            labeled_box("2. Real Life?", "Simple everyday analogy", w=2.9, h=1.35, accent=P_TEAL),
            labeled_box("3. How?", "Clear working code", w=2.9, h=1.35, accent=P_AMBER),
            labeled_box("4. Mistakes?", "Traps beginners hit", w=2.9, h=1.35, accent=P_CORAL),
        ).arrange(RIGHT, buff=0.25).move_to(UP * 0.15)
        self.set_stage(qs)
        self.splay(LaggedStart(*[FadeIn(q, shift=UP * 0.2) for q in qs], lag_ratio=0.18), run_time=1.0)

        self.sync("e")
        proj = quote_banner("Project:  support-ai   ·   Stage 0 Tool Belt (AI Engineer Roadmap)", accent=P_GREEN, w=10.8)
        proj.move_to(DOWN * 1.45)
        self.set_stage(proj)
        self.splay(FadeIn(proj, shift=UP * 0.15), run_time=0.6)

    # =========================================================================
    # 1. WHY PYTHON
    # =========================================================================
    def ch_why(self):
        self.sync("w1")
        q = txt("Why is Python #1 for AI Engineering?", size=38, color=TEXT, weight="BOLD").move_to(UP * 2.25)
        self.set_stage(q)
        self.splay(Write(q), run_time=0.7)

        self.sync("w2")
        director = labeled_box("Python (Director)", "Clear, English-like code", w=4.0, h=1.35, accent=P_AMBER)
        director.move_to(LEFT * 3.4 + UP * 0.2)
        self.set_stage(director)
        self.splay(FadeIn(director, shift=RIGHT * 0.2), run_time=0.6)

        self.sync("w5")
        crew = VGroup(
            labeled_box("C / C++ Kernels", "NumPy & pandas speed", w=3.8, h=0.95, accent=P_TEAL),
            labeled_box("CUDA / GPU", "PyTorch tensor math", w=3.8, h=0.95, accent=P_BLUE),
            labeled_box("Rust Tooling", "uv, Ruff & Pydantic", w=3.8, h=0.95, accent=P_PURPLE),
        ).arrange(DOWN, buff=0.25).move_to(RIGHT * 3.2 + UP * 0.2)
        arrows = VGroup(*[
            Arrow(director.get_right() + RIGHT * 0.1, c.get_left() + LEFT * 0.1, color=P_AMBER, stroke_width=3)
            for c in crew
        ])
        self.set_stage(crew, arrows)
        self.splay(
            LaggedStart(*[ShowCreation(a) for a in arrows], lag_ratio=0.15),
            LaggedStart(*[FadeIn(c, shift=LEFT * 0.2) for c in crew], lag_ratio=0.15),
            run_time=0.9,
        )

        self.sync("w6")
        self.clear_stage()
        h = txt("3 Reasons Python Matters on Our Roadmap", size=34, color=TEXT, weight="BOLD").move_to(UP * 2.3)
        self.set_stage(h)
        self.splay(FadeIn(h), run_time=0.45)

        self.sync("w7")
        r1 = labeled_box("1. AI Ecosystem", "pandas · scikit-learn · PyTorch · FastAPI", w=3.9, h=1.8, accent=P_BLUE)
        r1.move_to(LEFT * 4.2 + UP * 0.25)
        self.set_stage(r1)
        self.splay(FadeIn(r1, shift=UP * 0.2), run_time=0.6)

        self.sync("w8")
        r2 = labeled_box("2. Fast Ideas", "10 lines vs 200 lines in other languages", w=3.9, h=1.8, accent=P_TEAL)
        r2.move_to(UP * 0.25)
        self.set_stage(r2)
        self.splay(FadeIn(r2, shift=UP * 0.2), run_time=0.6)

        self.sync("w9")
        r3 = labeled_box("3. Stage 0 → Stage 8", "One language from scripts to cloud API", w=3.9, h=1.8, accent=P_GREEN)
        r3.move_to(RIGHT * 4.2 + UP * 0.25)
        self.set_stage(r3)
        self.splay(FadeIn(r3, shift=UP * 0.2), run_time=0.6)

        self.sync("w10")
        qt = quote_banner("Python is fast because it commands fast engines.", accent=P_AMBER, w=10.6)
        qt.move_to(DOWN * 1.6)
        self.set_stage(qt)
        self.splay(FadeIn(qt, shift=UP * 0.15), run_time=0.6)

    # =========================================================================
    # 2. VARIABLES, TYPES & DATA STRUCTURES
    # =========================================================================
    def ch_values(self):
        self.sync("v2")
        box = card(4.2, 1.8, fill=PANEL2, stroke=P_TEAL, stroke_w=3.0)
        lbl = pill("ticket_id", accent=P_TEAL, size=22)
        lbl.next_to(box, UP, buff=-0.18)
        val = mono("101", size=54, color=P_AMBER, weight="BOLD").move_to(box)
        shelf = VGroup(box, lbl, val).move_to(LEFT * 3.2 + UP * 0.9)
        code, _ = code_panel([
            ("ticket_id = 101", P_AMBER),
            ('category  = "billing"', P_GREEN),
            ("score     = 0.92", P_BLUE),
        ], title="variables.py", w=5.6, font_size=22)
        code.move_to(RIGHT * 2.5 + UP * 0.9)
        self.set_stage(shelf, code)
        self.splay(FadeIn(box), FadeIn(lbl), FadeIn(val, scale=1.3), run_time=0.8)

        self.sync("v4")
        self.splay(FadeIn(code, shift=LEFT * 0.2), run_time=0.6)

        self.sync("v5")
        types = VGroup(
            labeled_box("str", '"refund request"', w=2.35, h=1.25, accent=P_GREEN),
            labeled_box("int", "101", w=2.35, h=1.25, accent=P_BLUE),
            labeled_box("float", "0.92", w=2.35, h=1.25, accent=P_TEAL),
            labeled_box("bool", "True / False", w=2.35, h=1.25, accent=P_AMBER),
            labeled_box("None", "empty / no value", w=2.35, h=1.25, accent=MUTE),
        ).arrange(RIGHT, buff=0.2).move_to(DOWN * 1.25)
        self.set_stage(types)
        self.splay(FadeIn(types[0], shift=UP * 0.15), run_time=0.4)
        self.sync("v7")
        self.splay(FadeIn(types[1], shift=UP * 0.15), run_time=0.4)
        self.sync("v8")
        self.splay(FadeIn(types[2], shift=UP * 0.15), run_time=0.4)
        self.sync("v9")
        self.splay(FadeIn(types[3], shift=UP * 0.15), run_time=0.4)
        self.sync("v10")
        self.splay(FadeIn(types[4], shift=UP * 0.15), run_time=0.4)

        self.sync("v11")
        self.clear_stage()
        lst_panel, _ = code_panel([
            ("# list: ordered items [ ]", MUTE),
            ("categories = [", P_BLUE),
            ('    "billing", "login",', P_GREEN),
            ('    "shipping", "bug", "other"', P_GREEN),
            ("]", P_BLUE),
        ], title="list [ ]", w=5.8, font_size=20)
        lst_panel.move_to(LEFT * 3.25 + UP * 1.05)

        dct_panel, _ = code_panel([
            ("# dict: key -> value pairs { }", MUTE),
            ("ticket = {", P_AMBER),
            ('    "id": 101,', TEXT),
            ('    "category": "billing",', P_GREEN),
            ('    "text": "Need a refund"', P_GREEN),
            ("}", P_AMBER),
        ], title="dict { }", w=5.8, font_size=20)
        dct_panel.move_to(RIGHT * 3.25 + UP * 1.05)

        self.sync("v12")
        self.set_stage(lst_panel)
        self.splay(FadeIn(lst_panel, shift=UP * 0.15), run_time=0.6)

        self.sync("v13")
        self.set_stage(dct_panel)
        self.splay(FadeIn(dct_panel, shift=UP * 0.15), run_time=0.6)

        self.sync("v15")
        ds = quote_banner('Dataset in support-ai:   tickets = [ {"id": 101, ...}, {"id": 102, ...} ]', accent=P_TEAL, w=11.4)
        ds.move_to(DOWN * 0.7)
        self.set_stage(ds)
        self.splay(FadeIn(ds, shift=UP * 0.15), run_time=0.55)

        self.sync("v16")
        mc = mistake_card('"5" + "5"  gives  "55",  not  10!', 'Strings join together; numbers add. Check with type(x) or convert with int(x).', w=11.4)
        mc.move_to(DOWN * 2.05)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 3. CONTROL FLOW & LOOPS
    # =========================================================================
    def ch_control(self):
        self.sync("c2")
        cond = labeled_box("score < 0.7 ?", "Decision fork", w=3.2, h=1.1, accent=P_AMBER)
        cond.move_to(LEFT * 4.2 + UP * 0.8)
        yes_b = labeled_box("Send to Human", "needs_review = True", w=3.3, h=1.0, accent=P_CORAL)
        yes_b.move_to(LEFT * 0.2 + UP * 1.65)
        no_b = labeled_box("Auto Draft", "draft_reply(ticket)", w=3.3, h=1.0, accent=P_GREEN)
        no_b.move_to(LEFT * 0.2 + DOWN * 0.05)
        a_yes = Arrow(cond.get_right(), yes_b.get_left(), color=P_CORAL, stroke_width=3)
        a_no = Arrow(cond.get_right(), no_b.get_left(), color=P_GREEN, stroke_width=3)
        t_yes = txt("True", size=18, color=P_CORAL, weight="BOLD").next_to(a_yes, UP, buff=0.05)
        t_no = txt("False", size=18, color=P_GREEN, weight="BOLD").next_to(a_no, DOWN, buff=0.05)

        if_code, _ = code_panel([
            ("if score < 0.7:", P_AMBER),
            ("    escalate_to_human(ticket)", P_CORAL),
            ("else:", P_AMBER),
            ("    draft_answer(ticket)", P_GREEN),
        ], title="4-space indentation", w=5.2, font_size=20)
        if_code.move_to(RIGHT * 4.1 + UP * 0.8)

        self.set_stage(cond, yes_b, no_b, a_yes, a_no, t_yes, t_no)
        self.splay(FadeIn(cond), run_time=0.5)
        self.sync("c3")
        self.splay(ShowCreation(a_yes), FadeIn(t_yes), FadeIn(yes_b), ShowCreation(a_no), FadeIn(t_no), FadeIn(no_b), run_time=0.75)

        self.sync("c4")
        self.set_stage(if_code)
        self.splay(FadeIn(if_code, shift=LEFT * 0.2), run_time=0.6)

        self.sync("c5")
        self.clear_stage()
        loop_code, _ = code_panel([
            ("billing_count = 0", TEXT),
            ("for ticket in tickets:", P_BLUE),
            ('    if ticket["category"] == "billing":', P_AMBER),
            ("        billing_count += 1", P_GREEN),
        ], title="for_loop.py", w=6.8, font_size=21)
        loop_code.move_to(LEFT * 2.5 + UP * 1.1)

        items = VGroup(
            labeled_box("#101 billing", "", w=2.5, h=0.62, accent=P_GREEN),
            labeled_box("#102 login", "", w=2.5, h=0.62, accent=LINE),
            labeled_box("#103 billing", "", w=2.5, h=0.62, accent=P_GREEN),
            labeled_box("#104 bug", "", w=2.5, h=0.62, accent=LINE),
        ).arrange(DOWN, buff=0.14).move_to(RIGHT * 4.1 + UP * 1.1)

        self.set_stage(loop_code, items)
        self.splay(FadeIn(loop_code), FadeIn(items), run_time=0.7)

        self.sync("c7")
        for it in items:
            self.splay(Indicate(it, color=P_AMBER), run_time=0.35)

        self.sync("c8")
        comp, _ = code_panel([
            ("# List comprehension (one clean line)", MUTE),
            ('billing = [t for t in tickets if t["category"] == "billing"]', P_TEAL),
        ], title="shortcut", w=11.4, font_size=20)
        comp.move_to(DOWN * 0.65)
        self.set_stage(comp)
        self.splay(FadeIn(comp, shift=UP * 0.15), run_time=0.6)

        self.sync("c10")
        mc = mistake_card("= assigns a value   vs   == compares two values", "Use == inside if statements, and always indent with 4 spaces (never mix tabs).", w=11.4)
        mc.move_to(DOWN * 2.05)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 4. FUNCTIONS
    # =========================================================================
    def ch_functions(self):
        self.sync("f2")
        inp = labeled_box('Input: "  REFUND!  "', "raw messy text", w=3.5, h=1.05, accent=P_CORAL)
        box = labeled_box("clean_text(text)", "Reusable function", w=3.5, h=1.25, accent=P_AMBER)
        out = labeled_box('Output: "refund!"', "clean text returned", w=3.5, h=1.05, accent=P_GREEN)
        a1 = Arrow(LEFT * 0.45, RIGHT * 0.45, color=P_AMBER, stroke_width=4)
        a2 = Arrow(LEFT * 0.45, RIGHT * 0.45, color=P_GREEN, stroke_width=4)
        pipe = VGroup(inp, a1, box, a2, out).arrange(RIGHT, buff=0.25).move_to(UP * 1.65)
        self.set_stage(pipe)
        self.splay(FadeIn(inp), ShowCreation(a1), FadeIn(box), ShowCreation(a2), FadeIn(out), run_time=0.9)

        self.sync("f5")
        fn_code, _ = code_panel([
            ("def clean_text(text: str, max_words: int = 50) -> str:", P_BLUE),
            ('    """Trim spaces, lowercase, and cap word count."""', MUTE),
            ("    words = text.strip().lower().split()", TEXT),
            ('    return " ".join(words[:max_words])', P_GREEN),
        ], title="src/cleaner.py", w=10.6, font_size=21)
        fn_code.move_to(DOWN * 0.45)
        self.set_stage(fn_code)
        self.splay(FadeIn(fn_code, shift=UP * 0.2), run_time=0.7)

        self.sync("f7")
        th = pill("Type hints:  text: str  ->  str   (used by FastAPI & Pydantic)", accent=P_TEAL, size=18)
        th.move_to(DOWN * 2.05)
        self.set_stage(th)
        self.splay(FadeIn(th, shift=UP * 0.15), run_time=0.55)

        self.sync("f10")
        self.clear_stage()
        p_box, _ = code_panel([
            ("def bad_clean(text):", P_CORAL),
            ("    print(text.strip())", P_CORAL),
            ("# Shows on screen, returns None!", MUTE),
            ("x = bad_clean(' hi ')  # x is None", P_CORAL),
        ], title="print()  ≠  return", w=5.6, font_size=19)
        p_box.move_to(LEFT * 3.15 + UP * 0.9)

        r_box, _ = code_panel([
            ("def good_clean(text):", P_GREEN),
            ("    return text.strip()", P_GREEN),
            ("# Hands value back to program!", MUTE),
            ("x = good_clean(' hi ') # x is 'hi'", P_GREEN),
        ], title="return hands value back", w=5.6, font_size=19)
        r_box.move_to(RIGHT * 3.15 + UP * 0.9)

        mc = mistake_card("Forgetting return makes your function return None", "Use print() for debugging; use return so the next line of code can use the result.", w=11.4)
        mc.move_to(DOWN * 1.4)
        self.set_stage(p_box, r_box, mc)
        self.splay(FadeIn(p_box, shift=UP * 0.15), FadeIn(r_box, shift=UP * 0.15), run_time=0.7)
        self.sync("f12")
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 5. CLASSES & DATACLASSES
    # =========================================================================
    def ch_classes(self):
        self.sync("l2")
        bp = labeled_box("class Ticket", "Blueprint (cookie cutter)", w=4.2, h=1.25, accent=P_AMBER)
        bp.move_to(UP * 1.85)
        objs = VGroup(
            labeled_box("t1: Ticket", 'id=101 · "billing"', w=3.4, h=1.15, accent=P_BLUE),
            labeled_box("t2: Ticket", 'id=102 · "login"', w=3.4, h=1.15, accent=P_TEAL),
            labeled_box("t3: Ticket", 'id=103 · "bug"', w=3.4, h=1.15, accent=P_GREEN),
        ).arrange(RIGHT, buff=0.45).move_to(DOWN * 0.35)
        arrs = VGroup(*[
            Arrow(bp.get_bottom(), o.get_top(), color=P_AMBER, stroke_width=3) for o in objs
        ])
        self.set_stage(bp, arrs, objs)
        self.splay(FadeIn(bp, shift=DOWN * 0.2), run_time=0.6)
        self.sync("l3")
        self.splay(
            LaggedStart(*[ShowCreation(a) for a in arrs], lag_ratio=0.15),
            LaggedStart(*[FadeIn(o, shift=UP * 0.2) for o in objs], lag_ratio=0.15),
            run_time=0.9,
        )

        self.sync("l6")
        self.clear_stage()
        cls_code, _ = code_panel([
            ("class Ticket:", P_AMBER),
            ("    def __init__(self, id: int, text: str, category: str):", P_BLUE),
            ("        self.id = id", TEXT),
            ("        self.text = text", TEXT),
            ("        self.category = category", P_GREEN),
            ("", TEXT),
            ("    def is_urgent(self) -> bool:", P_BLUE),
            ('        return "urgent" in self.text.lower()', P_TEAL),
        ], title="Traditional class", w=6.8, font_size=18)
        cls_code.move_to(LEFT * 2.55 + UP * 0.95)
        self.set_stage(cls_code)
        self.splay(FadeIn(cls_code, shift=UP * 0.15), run_time=0.7)

        self.sync("l11")
        dc_code, _ = code_panel([
            ("from dataclasses import dataclass", MUTE),
            ("", TEXT),
            ("@dataclass", P_AMBER),
            ("class Ticket:", P_AMBER),
            ("    id: int", TEXT),
            ("    text: str", TEXT),
            ("    category: str", P_GREEN),
            ("    needs_review: bool = False", P_TEAL),
        ], title="Modern @dataclass", w=4.8, font_size=18)
        dc_code.move_to(RIGHT * 3.85 + UP * 0.95)
        self.set_stage(dc_code)
        self.splay(FadeIn(dc_code, shift=LEFT * 0.2), run_time=0.7)

        self.sync("l13")
        libs = VGroup(
            pill("Pydantic Schemas", P_BLUE, 18),
            pill("scikit-learn Models", P_TEAL, 18),
            pill("PyTorch nn.Module", P_AMBER, 18),
            pill("FastAPI Requests", P_GREEN, 18),
        ).arrange(RIGHT, buff=0.25).move_to(DOWN * 0.95)
        self.set_stage(libs)
        self.splay(LaggedStart(*[FadeIn(x, shift=UP * 0.1) for x in libs], lag_ratio=0.12), run_time=0.6)

        self.sync("l14")
        mc = mistake_card("Forgetting self or self.attribute inside a class", "Without self., variables vanish when __init__ finishes and cannot be accessed later.", w=11.4)
        mc.move_to(DOWN * 2.05)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 6. MODULES & PROJECT STRUCTURE
    # =========================================================================
    def ch_modules(self):
        self.sync("m2")
        drawers = VGroup(
            labeled_box("src/router/", "classifier.py", w=2.8, h=1.25, accent=P_BLUE),
            labeled_box("src/retrieval/", "search.py", w=2.8, h=1.25, accent=P_TEAL),
            labeled_box("src/api/", "main.py (FastAPI)", w=2.8, h=1.25, accent=P_AMBER),
            labeled_box("src/cleaner.py", "clean_text()", w=2.8, h=1.25, accent=P_GREEN),
        ).arrange(RIGHT, buff=0.25).move_to(UP * 1.75)
        self.set_stage(drawers)
        self.splay(LaggedStart(*[FadeIn(d, shift=UP * 0.15) for d in drawers], lag_ratio=0.15), run_time=0.8)

        self.sync("m6")
        imp, _ = code_panel([
            ("import json", P_BLUE),
            ("from src.cleaner import clean_text", P_GREEN),
            ("", TEXT),
            ('if __name__ == "__main__":', P_AMBER),
            ("    run_pipeline()  # runs ONLY when executed directly", MUTE),
        ], title="imports & entry point", w=10.6, font_size=20)
        imp.move_to(DOWN * 0.25)
        self.set_stage(imp)
        self.splay(FadeIn(imp, shift=UP * 0.15), run_time=0.7)

        self.sync("m11")
        mc = mistake_card("Never name your file json.py, pandas.py, or random.py", "Python will import your own file instead of the real library and crash.", w=11.4)
        mc.move_to(DOWN * 2.05)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 7. FILES, JSON & ERRORS
    # =========================================================================
    def ch_files(self):
        self.sync("e2")
        p_code, _ = code_panel([
            ("from pathlib import Path", P_BLUE),
            ('path = Path("data") / "tickets.csv"   # Win / Mac / Linux', P_GREEN),
            ("", TEXT),
            ('with open(path, encoding="utf-8") as f:', P_AMBER),
            ("    raw = f.read()   # auto-closes file safely", TEXT),
        ], title="pathlib + with open", w=10.8, font_size=20)
        p_code.move_to(UP * 1.45)
        self.set_stage(p_code)
        self.splay(FadeIn(p_code, shift=UP * 0.15), run_time=0.7)

        self.sync("e6")
        j_left = labeled_box('JSON String', '\'{"id": 101}\'', w=3.6, h=1.15, accent=P_AMBER)
        j_right = labeled_box('Python dict', '{"id": 101}', w=3.6, h=1.15, accent=P_TEAL)
        a_top = Arrow(LEFT * 1.1, RIGHT * 1.1, color=P_TEAL, stroke_width=3).shift(UP * 0.22)
        a_bot = Arrow(RIGHT * 1.1, LEFT * 1.1, color=P_AMBER, stroke_width=3).shift(DOWN * 0.22)
        t_top = mono("json.loads()", size=18, color=P_TEAL).next_to(a_top, UP, buff=0.06)
        t_bot = mono("json.dumps()", size=18, color=P_AMBER).next_to(a_bot, DOWN, buff=0.06)
        mid = VGroup(a_top, a_bot, t_top, t_bot)
        bridge = VGroup(j_left, mid, j_right).arrange(RIGHT, buff=0.35).move_to(DOWN * 1.0)
        self.set_stage(bridge)
        self.splay(FadeIn(j_left), FadeIn(j_right), ShowCreation(a_top), FadeIn(t_top), ShowCreation(a_bot), FadeIn(t_bot), run_time=0.85)

        self.sync("e8")
        self.clear_stage()
        te_code, _ = code_panel([
            ("try:", P_AMBER),
            ('    text = Path("data/tickets.csv").read_text()', TEXT),
            ("except FileNotFoundError:", P_CORAL),
            ('    print("Missing data/tickets.csv — run make data first.")', P_GREEN),
        ], title="safe error handling", w=10.8, font_size=20)
        te_code.move_to(UP * 0.85)
        self.set_stage(te_code)
        self.splay(FadeIn(te_code, shift=UP * 0.15), run_time=0.7)

        self.sync("e11")
        mc = mistake_card("Never write a bare  except: pass", "Catch specific errors (FileNotFoundError, ValueError) and log what failed.", w=11.4)
        mc.move_to(DOWN * 1.45)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 8. VIRTUAL ENVIRONMENTS & UV
    # =========================================================================
    def ch_venv(self):
        self.sync("n2")
        pot = labeled_box("Global System Python", "Project A (pandas 2.0)  vs  Project B (pandas 1.5)", w=8.2, h=1.4, accent=P_CORAL)
        pot.move_to(UP * 1.55)
        clash = pill("VERSION CONFLICT!", accent=P_CORAL, size=20).next_to(pot, DOWN, buff=0.2)
        self.set_stage(pot, clash)
        self.splay(FadeIn(pot), FadeIn(clash), run_time=0.7)

        self.sync("n5")
        envA = labeled_box("support-ai / .venv", "Python 3.12 · pandas 2.2 · FastAPI", w=5.0, h=1.35, accent=P_GREEN)
        envB = labeled_box("other-app / .venv", "Python 3.11 · pandas 1.5", w=5.0, h=1.35, accent=P_BLUE)
        envs = VGroup(envA, envB).arrange(RIGHT, buff=0.6).move_to(DOWN * 0.75)
        self.set_stage(envs)
        self.splay(FadeOut(clash), FadeIn(envs, shift=UP * 0.2), run_time=0.75)
        self.remove(clash)
        self.stage.remove(clash)

        self.sync("n6")
        self.clear_stage()
        uv_cmds = VGroup(
            labeled_box("1.  uv init", "Creates pyproject.toml recipe card", w=3.7, h=1.55, accent=P_BLUE),
            labeled_box("2.  uv add pandas pytest", "Installs to .venv + writes uv.lock", w=3.9, h=1.55, accent=P_GREEN),
            labeled_box("3.  uv run python app.py", "Runs inside .venv automatically", w=3.8, h=1.55, accent=P_AMBER),
        ).arrange(RIGHT, buff=0.25).move_to(UP * 1.1)
        self.set_stage(uv_cmds)
        self.sync("n8")
        self.splay(FadeIn(uv_cmds[0], shift=UP * 0.2), run_time=0.55)
        self.sync("n9")
        self.splay(FadeIn(uv_cmds[1], shift=UP * 0.2), run_time=0.55)
        self.sync("n11")
        self.splay(FadeIn(uv_cmds[2], shift=UP * 0.2), run_time=0.55)

        self.sync("n12")
        mc = mistake_card("Never commit the .venv folder to Git!", "Add .venv/ to .gitignore. Commit only pyproject.toml and uv.lock.", w=11.4)
        mc.move_to(DOWN * 1.45)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 9. PANDAS DATA CLEANING
    # =========================================================================
    def ch_pandas(self):
        self.sync("p2")
        # Animated DataFrame table
        rows_data = [
            ("id",  "text",               "category",  MUTE),
            ("101", "  Need refund  ",    "billing",   TEXT),
            ("101", "  Need refund  ",    "billing",   P_CORAL),   # duplicate
            ("102", "Can't log in",       "NaN",       P_AMBER),   # missing
            ("103", "App crashes on save","bug",       TEXT),
        ]
        table = VGroup()
        for r_i, (c1, c2, c3, col) in enumerate(rows_data):
            bg_c = PANEL2 if r_i == 0 else PANEL
            row_bg = card(9.6, 0.54, fill=bg_c, stroke=LINE, stroke_w=1.5, radius=0.08)
            t1 = mono(c1, size=19, color=col).move_to(row_bg.get_left() + RIGHT * 0.9)
            t2 = mono(c2, size=19, color=col).move_to(row_bg.get_left() + RIGHT * 4.3)
            t3 = mono(c3, size=19, color=col).move_to(row_bg.get_right() + LEFT * 1.4)
            table.add(VGroup(row_bg, t1, t2, t3))
        table.arrange(DOWN, buff=0.07).move_to(UP * 1.42)
        self.set_stage(table)
        self.splay(LaggedStart(*[FadeIn(r, shift=DOWN * 0.1) for r in table], lag_ratio=0.1), run_time=0.8)

        step_bar = quote_banner('df = pd.read_csv("data/tickets.csv")', accent=P_BLUE, w=9.6).move_to(DOWN * 0.72)
        self.set_stage(step_bar)
        self.sync("p3")
        self.splay(FadeIn(step_bar), run_time=0.45)

        self.sync("p5")
        b2 = quote_banner("df.head()   ·   df.info()   ·   df.isna().sum()  ->  1 missing", accent=P_AMBER, w=9.6).move_to(DOWN * 0.72)
        self.splay(Transform(step_bar, b2), Indicate(table[3], color=P_AMBER), run_time=0.6)

        self.sync("p7")
        b3 = quote_banner("df = df.drop_duplicates()   # removes duplicate row #101", accent=P_CORAL, w=9.6).move_to(DOWN * 0.72)
        self.splay(Transform(step_bar, b3), Indicate(table[2], color=P_CORAL), run_time=0.55)
        self.splay(table[2].animate.set_opacity(0.18), run_time=0.45)

        self.sync("p8")
        b4 = quote_banner('df["category"] = df["category"].fillna("other")   ·   df["text"].str.strip()', accent=P_GREEN, w=10.8).move_to(DOWN * 0.72)
        self.splay(Transform(step_bar, b4), Indicate(table[1], color=P_GREEN), Indicate(table[3], color=P_GREEN), run_time=0.65)

        self.sync("p10")
        b5 = quote_banner('df["category"].value_counts()   ->   df.to_sql("tickets", conn)', accent=P_TEAL, w=10.4).move_to(DOWN * 0.72)
        self.splay(Transform(step_bar, b5), run_time=0.55)

        self.sync("p11")
        mc = mistake_card("Always reassign:  df = df.drop_duplicates()", "Calling df.drop_duplicates() alone returns a new DataFrame and leaves df unchanged.", w=11.4)
        mc.move_to(DOWN * 2.02)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 10. PYTEST TESTING
    # =========================================================================
    def ch_testing(self):
        self.sync("t3")
        t_code, _ = code_panel([
            ("from src.cleaner import clean_text", MUTE),
            ("", TEXT),
            ("def test_valid_ticket():", P_GREEN),
            ('    assert clean_text("  REFUND  ") == "refund"', TEXT),
            ("", TEXT),
            ("def test_empty_ticket():", P_AMBER),
            ('    assert clean_text("   ") == ""', TEXT),
        ], title="tests/test_cleaner.py", w=6.8, font_size=19)
        t_code.move_to(LEFT * 2.5 + UP * 1.05)
        self.set_stage(t_code)
        self.splay(FadeIn(t_code, shift=UP * 0.15), run_time=0.7)

        self.sync("t7")
        term, _ = code_panel([
            ("$ uv run pytest", P_BLUE),
            ("tests/test_cleaner.py ..   [100%]", P_GREEN),
            ("2 passed in 0.08s", P_GREEN),
            ("# Exit code: 0  ->  CI PASS", P_TEAL),
            ("", TEXT),
            ("# If failed: F  ->  Exit code: 1", P_CORAL),
            ("# GitHub Actions blocks release!", P_CORAL),
        ], title="terminal", w=4.9, font_size=18)
        term.move_to(RIGHT * 3.8 + UP * 1.05)
        self.set_stage(term)
        self.splay(FadeIn(term, shift=LEFT * 0.2), run_time=0.7)

        self.sync("t9")
        mc = mistake_card("Do not test only the happy path!", "Always test empty strings, missing fields, and invalid inputs too.", w=11.4)
        mc.move_to(DOWN * 1.55)
        self.set_stage(mc)
        self.splay(FadeIn(mc, shift=UP * 0.15), run_time=0.55)

    # =========================================================================
    # 11. STAGE 0 MISSION
    # =========================================================================
    def ch_mission(self):
        self.sync("q1")
        h = txt("Your Stage 0 Python Mission (8 Tasks)", size=34, color=P_AMBER, weight="BOLD").move_to(UP * 2.45)
        self.set_stage(h)
        self.splay(FadeIn(h), run_time=0.45)

        tasks = [
            ("q2", "1.  Run  uv init  inside support-ai/"),
            ("q3", "2.  uv add pandas   &   uv add --dev pytest"),
            ("q4", "3.  Create Ticket @dataclass + clean_text() with type hints"),
            ("q5", "4.  Read tickets.csv with pandas, dedupe, save to SQLite"),
            ("q6", "5.  Wrap file loading in try / except FileNotFoundError"),
            ("q7", '6.  Put script entry point in if __name__ == "__main__":'),
            ("q8", "7.  Write 2 pytest tests (valid + empty/invalid ticket)"),
            ("q9", "8.  Run  uv run pytest  and see both tests pass green"),
        ]
        left_col = VGroup()
        right_col = VGroup()
        rows = []
        for i, (cid, label) in enumerate(tasks):
            row_bg = card(5.9, 0.72, fill=PANEL2, stroke=LINE, stroke_w=1.8, radius=0.12)
            t = txt(label, size=18, color=TEXT)
            if t.get_width() > 5.4:
                t.set_width(5.4)
            t.move_to(row_bg.get_left() + RIGHT * (0.28 + t.get_width() / 2))
            item = VGroup(row_bg, t)
            rows.append((cid, item))
            if i < 4:
                left_col.add(item)
            else:
                right_col.add(item)

        left_col.arrange(DOWN, buff=0.18).move_to(LEFT * 3.15 + UP * 0.25)
        right_col.arrange(DOWN, buff=0.18).move_to(RIGHT * 3.15 + UP * 0.25)
        self.set_stage(left_col, right_col)

        for cid, item in rows:
            self.sync(cid)
            item[0].set_stroke(P_GREEN, width=2.5)
            self.splay(FadeIn(item, shift=UP * 0.12), run_time=0.4)

        self.sync("q11")
        nxt = quote_banner("Next Episode  →  Episode 03: Git (Commits, Branches & Pull Requests)", accent=P_BLUE, w=11.4)
        nxt.move_to(DOWN * 1.95)
        self.set_stage(nxt)
        self.splay(FadeIn(nxt, shift=UP * 0.15), run_time=0.6)
