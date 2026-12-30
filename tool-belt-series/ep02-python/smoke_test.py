from manimlib import *


class SmokeScene(Scene):
    def construct(self):
        title = Text("ManimGL Ready", font="Segoe UI", font_size=56, color="#6c8cff")
        box = SurroundingRectangle(title, buff=0.4, color="#2fbf9b")
        self.play(Write(title), ShowCreation(box), run_time=0.8)
        self.wait(0.2)
