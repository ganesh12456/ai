"""narration.txt -> per-sentence neural TTS (cached) with pauses -> data/timeline.json + data/captions.ass + data/mix.wav
Matches Ep01 Terminal slow teaching pace: RATE -10%, pause after every sentence and longer pause after every line.
Usage: .venv/Scripts/python.exe tools/build_audio.py  (run from ep02-python folder)
"""
import asyncio, hashlib, json, re, subprocess, os
import numpy as np, soundfile as sf, edge_tts

VOICE = os.environ.get("VOICE", "en-IN-NeerjaNeural")
RATE = os.environ.get("RATE", "-10%")
SR = 48000
LEAD, GAP, TAIL, SENT_GAP, LINE_GAP = 0.6, 2.0, 2.5, 0.55, 1.0
os.makedirs("work/tts", exist_ok=True)
os.makedirs("data", exist_ok=True)
norm = lambda s: re.findall(r"[a-z0-9']+", s.lower())


def parse():
    scenes, cur = [], None
    with open("narration.txt", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line.startswith("## "):
                cur = {"id": line[3:].strip(), "lines": []}
                scenes.append(cur)
            elif line and cur:
                cur["lines"].append(line)
    return scenes


async def synth(text, path):
    for attempt in range(8):
        try:
            bounds = []
            c = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
            with open(path + ".part", "wb") as f:
                async for ch in c.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        bounds.append((
                            ch["text"],
                            ch["offset"] / 1e7,
                            (ch["offset"] + ch["duration"]) / 1e7,
                        ))
            if not bounds:
                raise RuntimeError("no boundaries")
            os.replace(path + ".part", path)
            return bounds
        except Exception:
            await asyncio.sleep(1.5 + attempt)
    raise SystemExit("TTS failed for: " + text)


def tts(text):
    h = hashlib.md5(f"{VOICE}|{RATE}|{text}".encode()).hexdigest()[:12]
    mp3, js = f"work/tts/{h}.mp3", f"work/tts/{h}.json"
    if not os.path.exists(js):
        b = asyncio.run(synth(text, mp3))
        with open(js, "w", encoding="utf-8") as f:
            json.dump(b, f)
    with open(js, encoding="utf-8") as f:
        b = json.load(f)
    wav = mp3 + ".wav"
    if not os.path.exists(wav):
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", str(SR), wav],
            check=True,
        )
    a, _ = sf.read(wav, dtype="float32")
    nz = np.nonzero(np.abs(a) > 0.008)[0]
    if len(nz):
        s0 = max(0, nz[0] - int(0.03 * SR))
        a = a[s0 : nz[-1] + int(0.12 * SR)]
        off = s0 / SR
    else:
        off = 0.0
    return a, [(t, s - off, e - off) for t, s, e in b]


def align(words, bounds):
    bt = []
    for text, s, e in bounds:
        toks = norm(text) or ["_"]
        for k, tk in enumerate(toks):
            bt.append((tk, s + (e - s) * k / len(toks), e))
    times, j = [None] * len(words), 0
    for i, w in enumerate(words):
        for d in range(6):
            if j + d < len(bt) and bt[j + d][0] == w:
                times[i] = (bt[j + d][1], bt[j + d][2])
                j += d + 1
                break
    known = [i for i, x in enumerate(times) if x]
    for i in range(len(times)):
        if times[i] is None:
            p = max([q for q in known if q < i], default=None)
            n = min([q for q in known if q > i], default=None)
            if p is None and n is None:
                times[i] = (0.0, 0.3)
            elif p is None:
                times[i] = (times[n][0], times[n][0])
            elif n is None:
                times[i] = (times[p][1], times[p][1] + 0.3)
            else:
                f = (i - p) / (n - p)
                s = times[p][1] + (times[n][0] - times[p][1]) * f
                times[i] = (s, s + 0.2)
    return times, len(words) - len(known)


RULES = [
    ("pie project dot toml", "pyproject.toml"),
    ("Pie project dot toml", "pyproject.toml"),
    ("dot V E N V", ".venv"),
    ("U V dot lock", "uv.lock"),
    ("U V init", "uv init"),
    ("U V add", "uv add"),
    ("U V run", "uv run"),
    ("U V", "uv"),
    ("Fast A P I", "FastAPI"),
    ("A P I", "API"),
    ("G P U", "GPU"),
    ("C plus plus", "C++"),
    ("support dash ai", "support-ai"),
    ("tickets dot csv", "tickets.csv"),
    ("data slash tickets dot csv", "data/tickets.csv"),
    ("dot gitignore", ".gitignore"),
    ("dot py", ".py"),
    ("json dot py", "json.py"),
    ("pandas dot py", "pandas.py"),
    ("script dot py", "script.py"),
    ("clean underscore text", "clean_text"),
    ("ticket underscore id", "ticket_id"),
    ("max underscore words", "max_words"),
    ("is underscore urgent", "is_urgent"),
    ("test underscore cleaner dot py", "test_cleaner.py"),
    ("test underscore", "test_"),
    ("value underscore counts", "value_counts"),
    ("drop underscore duplicates", "drop_duplicates"),
    ("read underscore csv", "read_csv"),
    ("dunder init", "__init__"),
    ("Dunder init", "__init__"),
    ("dunder name", "__name__"),
    ("dunder main", "__main__"),
    ("equals equals", "=="),
    ("at dataclass", "@dataclass"),
    ("self dot", "self."),
    ("P D dot", "pd."),
    ("D F dot", "df."),
    ("D F bracket text dot str dot strip", 'df["text"].str.strip()'),
    ("D F equals", "df ="),
    ("dash dash dev", "--dev"),
    ("pathlib dot Path", "pathlib.Path"),
    ("Json dot loads", "json.loads"),
    ("Json dot dumps", "json.dumps"),
    ("src dot cleaner", "src.cleaner"),
    ("Src slash router", "src/router"),
    ("Src slash retrieval", "src/retrieval"),
    ("Src slash api", "src/api"),
    ("tests slash", "tests/"),
    ("colon str", ": str"),
    ("arrow str", "-> str"),
    ("scikit learn", "scikit-learn"),
    ("C S V", "CSV"),
]


def merge_terms(ws):
    out, i = [], 0
    strip = lambda s: re.sub(r"[.,?!]+$", "", s)
    while i < len(ws):
        for pat, rep in RULES:
            p = pat.split(" ")
            if [strip(w["w"]) for w in ws[i : i + len(p)]] == p:
                last = ws[i + len(p) - 1]
                tail = last["w"][len(strip(last["w"])) :]
                out.append({**ws[i], "w": rep + tail, "e": last["e"], "br": last["br"]})
                i += len(p)
                break
        else:
            out.append(ws[i])
            i += 1
    return out


def fmt_ass_time(sec):
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_ass(words, out_path):
    """Build clean bottom captions matching Ep01 style: 6-9 words per chunk, active word highlighted in amber."""
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Segoe UI,40,&H00F0EAE8,&H003AA4F0,&H00121520,&HC810131C,-1,0,0,0,100,100,0,0,3,12,0,2,120,120,38,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    chunks = []
    cur = []
    for w in words:
        if cur and (
            len(cur) >= 8
            or w["sc"] != cur[-1]["sc"]
            or (w["s"] - cur[-1]["e"] > 0.65)
            or (cur[-1]["br"] and len(cur) >= 4)
        ):
            chunks.append(cur)
            cur = []
        cur.append(w)
    if cur:
        chunks.append(cur)

    lines = [header]
    for ch in chunks:
        for idx, w in enumerate(ch):
            st = w["s"]
            en = ch[idx + 1]["s"] if idx + 1 < len(ch) else (w["e"] + 0.25)
            if en <= st + 0.02:
                en = st + 0.05
            parts = []
            for j, tok in enumerate(ch):
                txt = tok["w"].replace("{", "(").replace("}", ")")
                if j == idx:
                    parts.append(r"{\c&H3AA4F0&}" + txt + r"{\c&HF0EAE8&}")
                else:
                    parts.append(txt)
            lines.append(
                f"Dialogue: 0,{fmt_ass_time(st)},{fmt_ass_time(en)},Cap,,0,0,0,,{' '.join(parts)}\n"
            )
    with open(out_path, "w", encoding="utf-8") as f:
        f.writelines(lines)


def main():
    tl = {"scenes": [], "cues": {}, "words": []}
    parts, t = [], LEAD
    for si, sc in enumerate(parse()):
        if si > 0:
            t += GAP
        start = t
        nsent = 0
        for line in sc["lines"]:
            for sent in [s for s in re.split(r"(?<=[.?!])\s+", line) if s.strip()]:
                markers, clean = [], ""
                for p in re.split(r"(\[\[\w+\]\])", sent):
                    m = re.fullmatch(r"\[\[(\w+)\]\]", p)
                    if m:
                        markers.append((m.group(1), len(norm(clean))))
                    else:
                        clean += p
                clean = re.sub(r"\s+", " ", clean).strip()
                if not norm(clean):
                    for name, _ in markers:
                        tl["cues"][name] = round(t, 3)
                    continue
                a, bounds = tts(clean)
                nsent += 1
                words = norm(clean)
                times, _ = align(words, bounds)
                for name, wi in markers:
                    tl["cues"][name] = round(t + times[min(wi, len(times) - 1)][0] - 0.04, 3)
                k = 0
                for tok in clean.split(" "):
                    n = len(norm(tok))
                    if not n:
                        continue
                    tl["words"].append({
                        "w": tok,
                        "s": round(t + times[k][0], 3),
                        "e": round(t + times[k + n - 1][1], 3),
                        "sc": sc["id"],
                        "br": bool(re.search(r"[.?!,]$", tok)),
                    })
                    k += n
                parts.append((t, a))
                t += len(a) / SR + SENT_GAP
            t += LINE_GAP - SENT_GAP
        t -= LINE_GAP
        tl["scenes"].append({"id": sc["id"], "start": round(start, 3), "end": round(t, 3)})
        print(f"  {sc['id']:<10} {start:7.1f} -> {t:7.1f}  ({t - start:5.1f} s, {nsent} sentences)", flush=True)

    tl["words"] = merge_terms(tl["words"])
    total = t + TAIL
    tl["duration"] = round(total, 3)
    with open("data/timeline.json", "w", encoding="utf-8") as f:
        json.dump(tl, f, indent=2)
    write_ass(tl["words"], "data/captions.ass")
    print(f"duration {total:.1f} s ({total / 60:.1f} min), {len(tl['cues'])} cues, {len(tl['words'])} words")

    # Mix: voice + soft cue pops + chapter whooshes + quiet ducked pad -> -14 LUFS
    N = int(total * SR) + SR
    voice = np.zeros(N, np.float32)
    for st, a in parts:
        i = int(st * SR)
        voice[i : i + len(a)] += a[: N - i]
    sfx = np.zeros(N, np.float32)
    rng = np.random.default_rng(7)

    def add(at, sig, g):
        i = int(at * SR)
        j = min(N, i + len(sig))
        if i >= 0 and j > i:
            sfx[i:j] += sig[: j - i] * g

    def pop(f0):
        x = np.arange(int(0.09 * SR)) / SR
        return (np.sin(2 * np.pi * (f0 * x - 1800 * x * x)) * np.exp(-x * 45)).astype(np.float32)

    def whoosh(d=0.9):
        n = int(d * SR)
        w = rng.standard_normal(n).astype(np.float32)
        cs = np.cumsum(w)
        y = (cs[24:] - cs[:-24]) / 24
        y = np.concatenate([y, np.zeros(24, np.float32)]) * np.exp(-np.linspace(-3, 3, n) ** 2)
        return (y / (np.abs(y).max() + 1e-6)).astype(np.float32)

    for i, (_, ct) in enumerate(sorted(tl["cues"].items(), key=lambda x: x[1])):
        add(ct, pop(760 + (i % 3) * 140), 0.07)
    for sc in tl["scenes"][1:]:
        add(sc["start"] - GAP + 0.05, whoosh(), 0.18)

    x = np.arange(N) / SR
    bgm = np.zeros(N, np.float32)
    seg = 8.0
    chords = [
        [220.0, 277.2, 329.6],
        [196.0, 246.9, 293.7],
        [174.6, 220.0, 261.6],
        [196.0, 246.9, 329.6],
    ]
    for ci in range(int(total / seg) + 2):
        a0, b0 = int(ci * seg * SR), min(N, int((ci + 1) * seg * SR) + SR)
        if a0 >= N:
            break
        xs = x[a0:b0] - ci * seg
        env = np.clip(xs / 1.5, 0, 1) * np.clip((seg + 1 - xs) / 1.5, 0, 1)
        for f in chords[ci % 4]:
            bgm[a0:b0] += ((np.sin(2 * np.pi * f * xs) + 0.3 * np.sin(4 * np.pi * f * xs)) * env * 0.05).astype(np.float32)

    kk = int(0.3 * SR)
    cs = np.concatenate([[0], np.cumsum(np.abs(voice), dtype=np.float64)])
    idx = np.arange(N)
    envv = ((cs[np.clip(idx + kk // 2, 0, N)] - cs[np.clip(idx - kk // 2, 0, N)]) / kk).astype(np.float32)
    mix = voice + sfx + bgm * (1 - 0.6 * np.clip(envv / 0.04, 0, 1)) * 0.3
    mix /= max(1e-6, np.abs(mix).max() / 0.9)
    sf.write("work/mix_raw.wav", np.stack([mix, mix], 1), SR)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", "work/mix_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), "data/mix.wav"],
        check=True,
    )
    print("data/mix.wav written", flush=True)


if __name__ == "__main__":
    main()
