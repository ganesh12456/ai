import json
from pathlib import Path

d = json.loads(Path(r"D:\ai project vedios\ai engineer\tool-belt-series\ep02-python-v3\data\timeline.json").read_text(encoding="utf-8"))
scenes = d["scenes"]
cues = d["cues"]
print(f"TOTAL_DURATION: {d['duration']:.3f}s")
for i, s in enumerate(scenes):
    st, en = s["start"], s["end"]
    slot_end = scenes[i + 1]["start"] if i + 1 < len(scenes) else d["duration"]
    slot_start = 0.0 if i == 0 else st
    sc_cues = [(k, round(v - slot_start, 2)) for k, v in cues.items() if slot_start - 0.3 <= v <= en + 0.3]
    print(f"{i+1:02d} {s['id']:18s} slot={slot_start:6.2f}..{slot_end:6.2f} (dur={slot_end-slot_start:5.2f}s) cues={sc_cues}")
