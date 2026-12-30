"""narration.txt -> per-scene neural TTS + word timings -> data/timeline.js + data/mix.wav
usage: python tools/build_audio.py [--no-tts]   (run from the project folder; --no-tts reuses work/*.mp3)
"""
import asyncio, json, re, subprocess, sys, os
import numpy as np
import soundfile as sf
import edge_tts

VOICE = os.environ.get("VOICE", "en-IN-PrabhatNeural")
SR = 48000
LEAD, GAP, TAIL = 0.5, 1.6, 2.0          # silence before intro, chapter-card gap, end tail
os.makedirs("work", exist_ok=True); os.makedirs("data", exist_ok=True)

def parse():
    scenes, cur = [], None
    for line in open("narration.txt", encoding="utf-8"):
        line = line.strip()
        if line.startswith("## "):
            cur = {"id": line[3:].strip(), "raw": ""}; scenes.append(cur)
        elif line and cur: cur["raw"] += " " + line
    return scenes

norm = lambda s: re.findall(r"[a-z0-9']+", s.lower())

async def synth(text, path):
    bounds = []
    for attempt in range(4):
        try:
            c = edge_tts.Communicate(text, VOICE, boundary="WordBoundary")
            with open(path, "wb") as f:
                async for ch in c.stream():
                    if ch["type"] == "audio": f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        bounds.append((ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
            return bounds
        except Exception as e:
            print("  retry", attempt, e); bounds = []; await asyncio.sleep(2)
    raise SystemExit("TTS failed")

def load(path):
    wav = path + ".wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "1", "-ar", str(SR), wav], check=True)
    a, _ = sf.read(wav, dtype="float32"); return a

def align(clean, bounds):
    """time for every script norm-token, by sequential fuzzy match against the TTS boundaries"""
    words = norm(clean)
    bt = []
    for text, s, e in bounds:
        toks = norm(text) or ["_"]
        for k, tk in enumerate(toks): bt.append((tk, s + (e - s) * k / len(toks), e))
    times, j = [None] * len(words), 0
    for i, w in enumerate(words):
        for d in range(0, 6):
            if j + d < len(bt) and bt[j + d][0] == w:
                times[i] = (bt[j + d][1], bt[j + d][2]); j = j + d + 1; break
    # fill gaps by interpolation
    known = [i for i, x in enumerate(times) if x]
    for i in range(len(times)):
        if times[i] is None:
            p = max([k for k in known if k < i], default=None); n = min([k for k in known if k > i], default=None)
            if p is None: times[i] = (times[n][0], times[n][0])
            elif n is None: times[i] = (times[p][1], times[p][1] + .3)
            else:
                f = (i - p) / (n - p); s = times[p][1] + (times[n][0] - times[p][1]) * f; times[i] = (s, s + .2)
    miss = len(words) - sum(1 for x in known)
    return words, times, miss

def main():
    scenes = parse()
    tl = {"scenes": [], "cues": {}, "words": []}
    voice_parts, t = [], LEAD
    for si, sc in enumerate(scenes):
        parts = re.split(r"(\[\[\w+\]\])", sc["raw"])
        clean, markers = "", []
        for p in parts:
            m = re.fullmatch(r"\[\[(\w+)\]\]", p)
            if m: markers.append((m.group(1), len(norm(clean))))
            else: clean += p
        clean = re.sub(r"\s+", " ", clean).strip()
        mp3 = f"work/{sc['id']}.mp3"
        if "--no-tts" in sys.argv and os.path.exists(mp3 + ".json"):
            bounds = json.load(open(mp3 + ".json"))
        else:
            print("TTS", sc["id"]); bounds = asyncio.run(synth(clean, mp3)); json.dump(bounds, open(mp3 + ".json", "w"))
        audio = load(mp3)
        # trim trailing silence to 0.35 s
        nz = np.nonzero(np.abs(audio) > 0.01)[0]
        if len(nz): audio = audio[: min(len(audio), nz[-1] + int(.35 * SR))]
        dur = len(audio) / SR
        if si > 0: t += GAP
        start = t
        words, times, miss = align(clean, bounds)
        if miss: print(f"  {sc['id']}: {miss} words interpolated")
        for name, wi in markers:
            tl["cues"][name] = round(start + times[min(wi, len(times) - 1)][0] - 0.04, 3)
        # caption words keep punctuation: map whitespace tokens to norm tokens
        k = 0
        for tok in clean.split(" "):
            n = len(norm(tok))
            if n == 0: continue
            s0, e0 = times[k][0], times[k + n - 1][1]
            tl["words"].append({"w": tok, "s": round(start + s0, 3), "e": round(start + e0, 3), "sc": sc["id"],
                                "br": bool(re.search(r"[.?!,]$", tok))})
            k += n
        tl["scenes"].append({"id": sc["id"], "start": round(start, 3), "end": round(start + dur, 3)})
        voice_parts.append((start, audio)); t = start + dur
        print(f"  {sc['id']}: {start:7.2f} -> {start + dur:7.2f}  ({dur:5.1f} s, {len(markers)} cues)")
    # captions: show real terms instead of the spelled-out TTS forms
    RULES = [("Pie project dot toml", "pyproject.toml"), ("dot V E N V", ".venv"), ("U V dot lock", "uv.lock"), ("Fast A P I", "FastAPI"),
             ("L L M A P Is", "LLM APIs"), ("L L M A P I", "LLM API"), ("A P I", "API"), ("U R L", "URL"), ("U V", "uv"), ("P W D", "pwd"),
             ("L S", "ls"), ("C D", "cd"), ("C I", "CI"), ("I D", "ID"), ("i d", "id"), ("dot dot", ".."), ("t dot is urgent", "t.is_urgent()"),
             ("dot git ignore", ".gitignore"), ("dot env", ".env"), ("POST slash tickets", "POST /tickets"), ("data class", "dataclass")]
    ws, out, i = tl["words"], [], 0
    strip = lambda s: re.sub(r"[.,?!]+$", "", s)
    while i < len(ws):
        for pat, rep in RULES:
            p = pat.split(" ")
            if [strip(w["w"]) for w in ws[i:i + len(p)]] == p and all(w["sc"] == ws[i]["sc"] for w in ws[i:i + len(p)]):
                last = ws[i + len(p) - 1]; tail = last["w"][len(strip(last["w"])):]
                out.append({**ws[i], "w": rep + tail, "e": last["e"], "br": last["br"]}); i += len(p); break
        else:
            out.append(ws[i]); i += 1
    tl["words"] = out
    total = t + TAIL; tl["duration"] = round(total, 3)
    open("data/timeline.js", "w", encoding="utf-8").write("window.TL = " + json.dumps(tl) + ";\n")
    print(f"duration {total:.2f} s, {len(tl['cues'])} cues, {len(tl['words'])} words")

    # ---------- mix ----------
    N = int(total * SR) + SR
    voice = np.zeros(N, np.float32)
    for st, a in voice_parts: i = int(st * SR); voice[i:i + len(a)] += a
    rng = np.random.default_rng(7)
    sfx = np.zeros(N, np.float32)
    def add(buf, at, sig, g):
        i = int(at * SR); j = min(N, i + len(sig)); buf[i:j] += sig[: j - i] * g
    def pop(f0=880):
        n = int(.09 * SR); x = np.arange(n) / SR
        return (np.sin(2 * np.pi * (f0 * x - 1800 * x * x)) * np.exp(-x * 45)).astype(np.float32)
    def whoosh(d=.9):
        n = int(d * SR); w = rng.standard_normal(n).astype(np.float32)
        k = np.exp(-np.linspace(-3, 3, n) ** 2)
        y = np.convolve(w, np.ones(24) / 24, "same") * k; return (y / (np.abs(y).max() + 1e-6)).astype(np.float32)
    for i, (name, ct) in enumerate(sorted(tl["cues"].items(), key=lambda x: x[1])):
        add(sfx, ct, pop(760 + (i % 3) * 140), .10)
    for sc in tl["scenes"][1:]: add(sfx, sc["start"] - GAP + .05, whoosh(), .22)
    # soft pad: slow chords, quiet
    x = np.arange(N) / SR
    chords = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]]
    bgm = np.zeros(N, np.float32)
    seg = 8.0
    for ci in range(int(total / seg) + 2):
        a, b = int(ci * seg * SR), min(N, int((ci + 1) * seg * SR) + SR)
        if a >= N: break
        xs = x[a:b] - ci * seg
        env = np.clip(xs / 1.5, 0, 1) * np.clip((seg + 1 - xs) / 1.5, 0, 1)
        for f in chords[ci % 4]:
            bgm[a:b] += (np.sin(2 * np.pi * f * xs) + .3 * np.sin(2 * np.pi * 2 * f * xs)) * env * .05
    bgm *= (0.8 + 0.2 * np.sin(2 * np.pi * x / 11)).astype(np.float32)
    # duck under voice
    kk = int(.3 * SR); cs = np.concatenate([[0], np.cumsum(np.abs(voice), dtype=np.float64)])
    idx = np.arange(N); lo = np.clip(idx - kk // 2, 0, N); hi = np.clip(idx + kk // 2, 0, N)
    envv = ((cs[hi] - cs[lo]) / kk).astype(np.float32)
    duck = 1 - 0.6 * np.clip(envv / 0.04, 0, 1)
    mix = voice + sfx + bgm * duck * 0.35
    mix /= max(1e-6, np.abs(mix).max() / 0.9)
    sf.write("work/mix_raw.wav", np.stack([mix, mix], 1), SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), "data/mix.wav"], check=True)
    print("data/mix.wav written")

main()
