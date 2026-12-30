"""Generate 10 crisp, Kurzgesagt-inspired editorial vector illustrations (2x supersampled PNGs)
matching the exact #0f1117 dark navy palette with soft glows, gradients, and zero garbled text.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
os.makedirs(OUT, exist_ok=True)

W, H = 1600, 1200  # 2x supersampling -> saved at 800x600
BG = (15, 17, 23, 255)
PANEL = (26, 31, 44, 255)
PANEL_LT = (37, 44, 62, 255)
LINE = (58, 67, 94, 255)

BLUE = (108, 140, 255, 255)
TEAL = (47, 191, 155, 255)
AMBER = (240, 164, 58, 255)
CORAL = (229, 96, 122, 255)
GREEN = (60, 207, 122, 255)
PURPLE = (176, 132, 255, 255)
WHITE = (238, 240, 246, 255)
MUTE = (155, 163, 184, 255)


def new_canvas(glow_centers=()):
    img = Image.new("RGBA", (W, H), BG)
    if glow_centers:
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        for cx, cy, r, col, alpha in glow_centers:
            gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(col[0], col[1], col[2], alpha))
        glow = glow.filter(ImageFilter.GaussianBlur(110))
        img = Image.alpha_composite(img, glow)
    d = ImageDraw.Draw(img)
    # Subtle dot grid background
    for gx in range(80, W, 80):
        for gy in range(80, H, 80):
            d.ellipse((gx - 2, gy - 2, gx + 2, gy + 2), fill=(42, 49, 68, 110))
    return img, d


def save(img, name):
    out = img.resize((800, 600), Image.Resampling.LANCZOS).convert("RGB")
    path = os.path.join(OUT, name)
    out.save(path, "PNG", optimize=True)
    print(f"saved {name}")


def rrect(d, box, r, fill, outline=None, width=4):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def gear(d, cx, cy, r_out, r_in, teeth, col, hole_col=BG):
    pts = []
    for i in range(teeth * 2):
        ang = i * math.pi / teeth
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    d.polygon(pts, fill=col)
    hr = int(r_in * 0.45)
    d.ellipse((cx - hr, cy - hr, cx + hr, cy + hr), fill=hole_col)


def draw_director():
    img, d = new_canvas([(420, 620, 290, AMBER, 55), (1180, 320, 210, TEAL, 45), (1180, 620, 210, BLUE, 50), (1180, 920, 210, PURPLE, 45)])
    # Spotlight beams from director megaphone to 3 engine pods
    beam = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(beam)
    for ty, col in [(310, TEAL), (610, BLUE), (910, PURPLE)]:
        bd.polygon([(540, 560), (960, ty - 75), (960, ty + 75)], fill=(col[0], col[1], col[2], 32))
    img = Image.alpha_composite(img, beam)
    d = ImageDraw.Draw(img)

    # Director chair
    d.line((250, 960, 460, 740), fill=LINE, width=18)
    d.line((460, 960, 250, 740), fill=LINE, width=18)
    rrect(d, (230, 710, 480, 760), 18, AMBER)
    rrect(d, (230, 500, 270, 730), 14, PANEL_LT, outline=AMBER, width=4)

    # Stylized director figure
    d.ellipse((300, 390, 430, 520), fill=WHITE)
    rrect(d, (295, 530, 445, 710), 42, AMBER)
    # Megaphone
    d.polygon([(445, 565), (600, 490), (600, 640)], fill=CORAL, outline=WHITE, width=5)
    rrect(d, (425, 550, 460, 595), 8, WHITE)
    # Sound waves
    for r in (45, 85, 125):
        d.arc((590 - r // 2, 565 - r, 650 + r, 565 + r), start=-45, end=45, fill=AMBER, width=8)

    # 3 Engine pods on right
    pods = [(230, TEAL, "gear"), (530, BLUE, "gpu"), (830, PURPLE, "bolt")]
    for py, col, kind in pods:
        rrect(d, (960, py, 1410, py + 180), 28, PANEL, outline=col, width=7)
        if kind == "gear":
            gear(d, 1080, py + 90, 58, 42, 8, col, PANEL)
            gear(d, 1170, py + 115, 36, 26, 7, WHITE, PANEL)
            for k in range(3):
                rrect(d, (1245, py + 52 + k * 32, 1365, py + 68 + k * 32), 8, col)
        elif kind == "gpu":
            rrect(d, (1015, py + 38, 1150, py + 142), 18, col)
            for rx in range(3):
                for ry in range(3):
                    d.ellipse((1034 + rx * 34, py + 54 + ry * 28, 1052 + rx * 34, py + 72 + ry * 28), fill=PANEL)
            for k in range(4):
                rrect(d, (1195, py + 44 + k * 28, 1365, py + 58 + k * 28), 7, WHITE if k == 0 else BLUE)
        else:
            bolt = [(1110, py + 28), (1045, py + 102), (1095, py + 102), (1075, py + 156), (1150, py + 82), (1100, py + 82)]
            d.polygon(bolt, fill=col)
            for k in range(3):
                rrect(d, (1200, py + 55 + k * 30, 1365, py + 72 + k * 30), 8, col)

    save(img, "why_director.png")


def draw_memory():
    img, d = new_canvas([(430, 420, 260, TEAL, 48), (1130, 540, 280, AMBER, 50), (1130, 880, 240, CORAL, 42)])
    # Shelf line
    rrect(d, (880, 390, 1440, 416), 12, LINE)
    rrect(d, (880, 720, 1440, 746), 12, LINE)
    rrect(d, (880, 1030, 1440, 1056), 12, LINE)

    # Floating glass cubes (objects)
    cubes = [
        (1040, 200, 1280, 385, BLUE),
        (1040, 520, 1280, 715, AMBER),
        (1040, 830, 1280, 1025, CORAL),
    ]
    for x1, y1, x2, y2, col in cubes:
        rrect(d, (x1, y1, x2, y2), 28, PANEL, outline=col, width=8)
        rrect(d, (x1 + 36, y1 + 36, x2 - 36, y2 - 36), 16, (col[0], col[1], col[2], 70))

    # Variable name tags on left with curved pointer strings
    tags = [
        (210, 240, 500, 340, TEAL, 1040, 290),
        (210, 520, 500, 620, AMBER, 1040, 610),
        (210, 740, 500, 840, CORAL, 1040, 635),  # Alias pointing to same AMBER object!
    ]
    for x1, y1, x2, y2, col, tx, ty in tags:
        # Smooth line
        d.line((x2, (y1 + y2) // 2, tx - 10, ty), fill=col, width=10)
        d.ellipse((tx - 24, ty - 14, tx + 4, ty + 14), fill=col)
        rrect(d, (x1, y1, x2, y2), 24, PANEL_LT, outline=col, width=7)
        d.ellipse((x2 - 42, (y1 + y2) // 2 - 14, x2 - 14, (y1 + y2) // 2 + 14), fill=col)
        rrect(d, (x1 + 38, y1 + 36, x2 - 80, y1 + 64), 10, col)

    # Immutable lock badge on top cube
    d.arc((1130, 145, 1190, 205), 180, 0, fill=WHITE, width=8)
    rrect(d, (1120, 175, 1200, 225), 10, BLUE, outline=WHITE, width=4)

    save(img, "mem_boxes.png")


def draw_blender():
    img, d = new_canvas([(800, 580, 340, AMBER, 48), (800, 960, 240, GREEN, 50)])
    # Messy crumpled tickets falling in top
    mess = [(680, 130, -18, CORAL), (820, 105, 22, AMBER), (930, 165, -35, BLUE), (745, 220, 12, PURPLE)]
    for cx, cy, ang, col in mess:
        rrect(d, (cx - 48, cy - 30, cx + 48, cy + 30), 10, PANEL_LT, outline=col, width=6)
        d.line((cx - 26, cy, cx + 26, cy), fill=col, width=5)

    # Glass blender jar
    d.polygon([(560, 300), (1040, 300), (960, 740), (640, 740)], fill=(30, 38, 56, 220), outline=TEAL, width=10)
    # Glowing vortex swirl
    d.ellipse((670, 440, 930, 580), outline=AMBER, width=10)
    d.ellipse((700, 510, 900, 630), outline=TEAL, width=8)
    # Blades
    d.polygon([(660, 665), (940, 645), (940, 675), (660, 655)], fill=WHITE)
    d.ellipse((772, 634, 828, 690), fill=AMBER)

    # Blender base
    rrect(d, (610, 740, 990, 860), 28, PANEL_LT, outline=BLUE, width=7)
    d.ellipse((765, 765, 835, 835), fill=GREEN, outline=WHITE, width=5)

    # Neat output cards coming out bottom
    for i in range(3):
        ox = 570 + i * 165
        rrect(d, (ox, 925, ox + 135, 1065), 18, PANEL, outline=GREEN, width=7)
        d.ellipse((ox + 48, 955, ox + 88, 995), fill=GREEN)
        rrect(d, (ox + 26, 1018, ox + 109, 1034), 8, WHITE)

    save(img, "func_blender.png")


def draw_cookiecutter():
    img, d = new_canvas([(800, 330, 260, AMBER, 55), (800, 790, 380, BLUE, 42)])
    # Conveyor belt
    rrect(d, (160, 850, 1440, 940), 44, PANEL_LT, outline=LINE, width=6)
    for wx in range(250, 1400, 180):
        d.ellipse((wx - 28, 867, wx + 28, 923), fill=BG, outline=MUTE, width=5)

    # Glowing cookie cutter blueprint suspended above
    rrect(d, (630, 165, 970, 415), 36, (240, 164, 58, 35), outline=AMBER, width=12)
    rrect(d, (685, 220, 915, 360), 22, None, outline=AMBER, width=5)
    # Dashed projection guide lines
    for y in range(445, 600, 32):
        d.line((650, y, 650, y + 16), fill=AMBER, width=5)
        d.line((950, y, 950, y + 16), fill=AMBER, width=5)

    # 3 Stamped object instances on belt
    objs = [(280, BLUE), (640, TEAL), (1000, GREEN)]
    for ox, col in objs:
        rrect(d, (ox, 620, ox + 320, 845), 26, PANEL, outline=col, width=8)
        d.ellipse((ox + 125, 658, ox + 195, 728), fill=col)
        rrect(d, (ox + 60, 756, ox + 260, 778), 10, WHITE)
        rrect(d, (ox + 95, 794, ox + 225, 812), 9, MUTE)

    save(img, "oop_cookiecutter.png")


def draw_drawers():
    img, d = new_canvas([(800, 600, 420, PURPLE, 38)])
    drawers = [
        (240, 210, BLUE),
        (820, 210, TEAL),
        (240, 620, AMBER),
        (820, 620, GREEN),
    ]
    for dx, dy, col in drawers:
        # Cabinet body
        rrect(d, (dx, dy, dx + 540, dy + 350), 26, PANEL, outline=col, width=8)
        # Inner glow strip
        rrect(d, (dx + 34, dy + 38, dx + 506, dy + 160), 18, (col[0], col[1], col[2], 55), outline=col, width=4)
        # Handle
        rrect(d, (dx + 205, dy + 235, dx + 335, dy + 265), 14, WHITE)
        # Simple icon inside open drawer
        cx, cy = dx + 270, dy + 99
        d.ellipse((cx - 34, cy - 34, cx + 34, cy + 34), fill=col)
        d.ellipse((cx - 14, cy - 14, cx + 14, cy + 14), fill=WHITE)
    save(img, "mod_drawers.png")


def draw_generator():
    img, d = new_canvas([(400, 600, 310, CORAL, 52), (1180, 640, 290, TEAL, 55)])
    # Divider line
    d.line((800, 120, 800, 1080), fill=LINE, width=6)

    # LEFT: Overflowing giant tank (list in RAM)
    rrect(d, (165, 320, 635, 980), 34, PANEL, outline=CORAL, width=10)
    for row in range(10):
        for col_i in range(5):
            bx = 195 + col_i * 84
            by = 910 - row * 66
            c = CORAL if row >= 7 else (BLUE if (row + col_i) % 2 == 0 else PURPLE)
            rrect(d, (bx, by, bx + 70, by + 50), 10, c)
    # Bursting blocks overflowing top
    for ox, oy in [(240, 210), (390, 175), (510, 225)]:
        rrect(d, (ox, oy, ox + 78, oy + 52), 10, CORAL, outline=WHITE, width=4)

    # RIGHT: Sleek faucet yielding 1 diamond droplet at a time
    rrect(d, (960, 240, 1240, 315), 22, PANEL_LT, outline=TEAL, width=8)
    rrect(d, (1180, 240, 1255, 395), 22, PANEL_LT, outline=TEAL, width=8)
    # Handle
    rrect(d, (1040, 185, 1130, 235), 14, AMBER)
    # Single glowing diamond droplets falling one by one
    for dy, sz, col in [(500, 44, TEAL), (660, 38, GREEN)]:
        d.polygon([(1217, dy - sz), (1217 + sz, dy), (1217, dy + sz), (1217 - sz, dy)], fill=col, outline=WHITE, width=4)
    # Small neat cup
    d.polygon([(1110, 810), (1325, 810), (1290, 995), (1145, 995)], fill=PANEL, outline=GREEN, width=9)
    rrect(d, (1152, 910, 1283, 980), 12, (60, 207, 122, 130))

    save(img, "gen_stream.png")


def draw_async():
    img, d = new_canvas([(800, 280, 310, CORAL, 45), (800, 740, 390, GREEN, 48)])
    # TOP: Single jammed lane (Sync)
    rrect(d, (120, 175, 1480, 325), 26, PANEL, outline=CORAL, width=7)
    for i in range(5):
        bx = 165 + i * 255
        rrect(d, (bx, 208, bx + 220, 292), 18, CORAL)
        d.ellipse((bx + 20, 226, bx + 68, 274), fill=WHITE)

    # BOTTOM: 5 parallel express lanes (Async)
    for lane in range(5):
        ly = 440 + lane * 130
        rrect(d, (120, ly, 1480, ly + 96), 20, PANEL, outline=LINE, width=4)
        # Checkpoint gate arch
        rrect(d, (1080, ly - 8, 1130, ly + 104), 12, GREEN)
        # Glowing fast data orb + motion streak
        rrect(d, (210, ly + 32, 680, ly + 64), 16, (60, 207, 122, 110))
        d.ellipse((630, ly + 14, 700, ly + 84), fill=GREEN, outline=WHITE, width=5)

    save(img, "async_lanes.png")


def draw_pydantic():
    img, d = new_canvas([(800, 580, 380, TEAL, 46), (340, 700, 220, CORAL, 45), (1260, 520, 220, GREEN, 48)])
    # Checkpoint arch in center
    rrect(d, (640, 200, 960, 940), 48, PANEL, outline=TEAL, width=14)
    rrect(d, (710, 300, 890, 860), 30, (47, 191, 155, 40), outline=TEAL, width=5)
    # Green check beacon top
    d.ellipse((745, 225, 855, 335), fill=GREEN, outline=WHITE, width=6)
    d.line((775, 280, 796, 302, 830, 258), fill=BG, width=12)

    # Valid card passing right through
    rrect(d, (1020, 440, 1430, 640), 26, PANEL_LT, outline=GREEN, width=8)
    d.ellipse((1065, 500, 1145, 580), fill=GREEN)
    rrect(d, (1175, 498, 1380, 524), 10, WHITE)
    rrect(d, (1175, 548, 1330, 572), 10, TEAL)
    d.line((960, 540, 1020, 540), fill=GREEN, width=10)

    # Rejected jagged block bouncing left off coral shield
    rrect(d, (170, 560, 480, 760), 22, PANEL_LT, outline=CORAL, width=8)
    # X mark
    d.line((285, 620, 365, 700), fill=CORAL, width=16)
    d.line((365, 620, 285, 700), fill=CORAL, width=16)
    # Coral bounce shield
    d.line((585, 500, 585, 820), fill=CORAL, width=16)

    save(img, "pydantic_gate.png")


def draw_venv():
    img, d = new_canvas([(480, 600, 310, BLUE, 52), (1120, 600, 310, TEAL, 52)])
    # Stove base
    rrect(d, (140, 880, 1460, 960), 26, PANEL_LT, outline=LINE, width=6)

    # Left isolated pot (support-ai .venv)
    rrect(d, (210, 440, 710, 875), 48, PANEL, outline=BLUE, width=12)
    rrect(d, (255, 600, 665, 835), 28, (108, 140, 255, 95))
    d.ellipse((350, 495, 420, 565), fill=BLUE)
    d.ellipse((475, 520, 540, 585), fill=WHITE)
    d.ellipse((410, 660, 495, 745), fill=BLUE, outline=WHITE, width=4)
    # Side handles
    rrect(d, (145, 520, 210, 565), 14, BLUE)
    rrect(d, (710, 520, 775, 565), 14, BLUE)

    # Right isolated pot (other-app .venv)
    rrect(d, (890, 440, 1390, 875), 48, PANEL, outline=TEAL, width=12)
    rrect(d, (935, 600, 1345, 835), 28, (47, 191, 155, 95))
    d.ellipse((1030, 505, 1105, 580), fill=AMBER)
    d.ellipse((1165, 515, 1225, 575), fill=TEAL)
    d.ellipse((1100, 665, 1185, 750), fill=AMBER, outline=WHITE, width=4)
    rrect(d, (825, 520, 890, 565), 14, TEAL)
    rrect(d, (1390, 520, 1455, 565), 14, TEAL)

    # Shield wall between them
    d.line((800, 200, 800, 860), fill=GREEN, width=10)
    d.ellipse((760, 220, 840, 300), fill=GREEN, outline=WHITE, width=5)

    save(img, "venv_pots.png")


def draw_pytest():
    img, d = new_canvas([(800, 580, 400, GREEN, 48)])
    # Concentric emerald radar rings
    for r, w_r, alpha in [(180, 8, 220), (310, 6, 150), (440, 5, 90)]:
        d.ellipse((800 - r, 580 - r, 800 + r, 580 + r), outline=(60, 207, 122, alpha), width=w_r)

    # Central glowing sensor
    d.ellipse((690, 470, 910, 690), fill=PANEL_LT, outline=GREEN, width=14)
    d.ellipse((750, 530, 850, 630), fill=GREEN)

    # 3 passing green cards & 1 flagged coral card
    cards = [
        (200, 220, GREEN),
        (1140, 220, GREEN),
        (200, 770, GREEN),
        (1140, 770, CORAL),
    ]
    for cx, cy, col in cards:
        rrect(d, (cx, cy, cx + 260, cy + 170), 22, PANEL, outline=col, width=8)
        if col == GREEN:
            d.line((cx + 92, cy + 88, cx + 118, cy + 116, cx + 170, cy + 56), fill=GREEN, width=14)
        else:
            d.line((cx + 96, cy + 52, cx + 164, cy + 120), fill=CORAL, width=14)
            d.line((cx + 164, cy + 52, cx + 96, cy + 120), fill=CORAL, width=14)

    save(img, "pytest_sensor.png")


if __name__ == "__main__":
    draw_director()
    draw_memory()
    draw_blender()
    draw_cookiecutter()
    draw_drawers()
    draw_generator()
    draw_async()
    draw_pydantic()
    draw_venv()
    draw_pytest()
    print("ALL 10 ILLUSTRATIONS GENERATED")
