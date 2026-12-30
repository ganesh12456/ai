"""Render all 17 cue-synced whiteboard scenes using masihsultani/whiteboard-animator
and assemble the final narrated MP4 with ep02-python-v3/data/mix.wav.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import time
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import numpy as np
from PIL import Image
from whiteboard_animator import WhiteboardAnimator

BASE_DIR = Path(r"D:\ai project vedios\ai engineer\tool-belt-series\ep02-python-v3-whiteboard")
SCENES_DIR = BASE_DIR / "scenes"
RENDERS_DIR = BASE_DIR / "renders"
AUDIO_PATH = Path(r"D:\ai project vedios\ai engineer\tool-belt-series\ep02-python-v3\data\mix.wav")
FINAL_OUT = Path(r"D:\ai project vedios\ai engineer\tool-belt-series\Ep02_Python_ZeroToAdvanced_v3_Whiteboard.mp4")


def render_one(item: dict, fps: int, bitrate: str, force: bool) -> tuple[str, float, str]:
    stem = item["stem"]
    out_mp4 = RENDERS_DIR / f"{stem}.mp4"
    if out_mp4.exists() and out_mp4.stat().st_size > 10_000 and not force:
        return stem, 0.0, "skipped"

    t0 = time.perf_counter()
    plan_data = json.loads(Path(item["plan"]).read_text(encoding="utf-8"))
    duration = float(plan_data["duration"])
    element_plan = plan_data["element_plan"]
    draw_dur = max(e["end"] for e in element_plan) if element_plan else duration * 0.75

    with Image.open(item["image"]) as im:
        img_array = np.array(im.convert("RGB"))

    animator = WhiteboardAnimator(fade_duration=0.06)
    tmp_mp4 = RENDERS_DIR / f"{stem}.tmp.mp4"
    animator.render_to_file(
        img_array,
        draw_duration=draw_dur,
        total_duration=duration,
        output_path=str(tmp_mp4),
        element_plan=element_plan,
        fps=fps,
        bitrate=bitrate,
    )
    if out_mp4.exists():
        out_mp4.unlink()
    tmp_mp4.rename(out_mp4)
    elapsed = time.perf_counter() - t0
    return stem, elapsed, "rendered"


def assemble_final(manifest: list[dict], out_path: Path):
    concat_file = RENDERS_DIR / "concat.txt"
    lines = []
    for item in manifest:
        mp4 = RENDERS_DIR / f"{item['stem']}.mp4"
        if not mp4.exists():
            raise FileNotFoundError(f"Missing rendered scene: {mp4}")
        # FFmpeg concat expects forward slashes or escaped backslashes
        safe = str(mp4.resolve()).replace("\\", "/")
        lines.append(f"file '{safe}'")
    concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

    silent_mp4 = RENDERS_DIR / "all_scenes_silent.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "concat", "-safe", "0",
            "-i", str(concat_file),
            "-c", "copy",
            str(silent_mp4),
        ],
        check=True,
    )
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(silent_mp4),
            "-i", str(AUDIO_PATH),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart",
            "-shortest",
            str(out_path),
        ],
        check=True,
    )
    print(f"ASSEMBLED FINAL VIDEO: {out_path} ({out_path.stat().st_size / 1e6:.1f} MB)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--bitrate", type=str, default="2500k")
    ap.add_argument("--only", type=str, default="", help="Comma-separated scene stems or indices to render")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-assemble", action="store_true")
    args = ap.parse_args()

    RENDERS_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((SCENES_DIR / "manifest.json").read_text(encoding="utf-8"))

    if args.only:
        want = {x.strip() for x in args.only.split(",") if x.strip()}
        targets = [m for m in manifest if m["stem"] in want or str(m["index"]) in want or m["id"] in want]
    else:
        targets = manifest

    t_all = time.perf_counter()
    if args.workers <= 1 or len(targets) == 1:
        for item in targets:
            stem, dt, status = render_one(item, args.fps, args.bitrate, args.force)
            print(f"[{status:8s}] {stem:22s} ({dt:.1f}s)", flush=True)
    else:
        with ProcessPoolExecutor(max_workers=args.workers) as pool:
            futs = {pool.submit(render_one, item, args.fps, args.bitrate, args.force): item["stem"] for item in targets}
            for fut in as_completed(futs):
                stem, dt, status = fut.result()
                print(f"[{status:8s}] {stem:22s} ({dt:.1f}s)", flush=True)

    print(f"Render batch finished in {time.perf_counter() - t_all:.1f}s", flush=True)

    if not args.no_assemble and not args.only:
        assemble_final(manifest, FINAL_OUT)


if __name__ == "__main__":
    main()
