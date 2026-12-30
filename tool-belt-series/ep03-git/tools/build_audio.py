"""narration.txt -> per-sentence neural TTS (cached) with pauses -> data/timeline.js + data/mix.wav
Clear teaching pace: RATE -8%, a natural pause after every sentence and idea.
usage: python tools/build_audio.py      (run from the episode folder)
"""
import asyncio, hashlib, json, re, subprocess, os
import numpy as np, soundfile as sf, edge_tts

VOICE = os.environ.get("VOICE", "en-IN-NeerjaNeural")
RATE = os.environ.get("RATE", "-8%")
SR = 48000
LEAD, GAP, TAIL, SENT_GAP, LINE_GAP = 0.6, 1.9, 2.2, 0.48, 0.85
os.makedirs("work/tts", exist_ok=True)
os.makedirs("data", exist_ok=True)
norm = lambda s: re.findall(r"[a-z0-9']+", s.lower())

def parse():
    scenes, cur = [], None
    for line in open("narration.txt", encoding="utf-8"):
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
                        bounds.append((ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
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
        json.dump(b, open(js, "w"))
    b = json.load(open(js))
    wav = mp3 + ".wav"
    if not os.path.exists(wav):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", str(SR), wav], check=True)
    a, _ = sf.read(wav, dtype="float32")
    nz = np.nonzero(np.abs(a) > 0.008)[0]
    if len(nz):
        s0 = max(0, nz[0] - int(0.03 * SR))
        a = a[s0: nz[-1] + int(0.12 * SR)]
        off = s0 / SR
    else:
        off = 0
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
                times[i] = (0, 0.3)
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
    ("dot git slash objects", ".git/objects"),
    ("dot git slash index", ".git/index"),
    ("dot git slash refs slash heads", ".git/refs/heads"),
    ("dot git slash refs", ".git/refs"),
    ("dot git slash head", ".git/HEAD"),
    ("dot git slash logs", ".git/logs"),
    ("dot git", ".git"),
    ("sha one", "SHA-1"),
    ("SHA one", "SHA-1"),
    ("router dot pie", "router.py"),
    ("config dot json", "config.json"),
    ("support dash ai", "support-ai"),
    ("feat slash embeddings", "feat/embeddings"),
    ("origin slash main", "origin/main"),
    ("dash dash soft", "--soft"),
    ("dash dash mixed", "--mixed"),
    ("dash dash hard", "--hard"),
    ("dash m", "-m"),
    ("dash c", "-c"),
    ("z lib", "zlib"),
    ("D A G", "DAG"),
    ("A P I", "API"),
]

def merge_terms(ws):
    out, i = [], 0
    strip = lambda s: re.sub(r"[.,?!]+$", "", s)
    while i < len(ws):
        for pat, rep in RULES:
            p = [x.lower() for x in pat.split(" ")]
            if [strip(w["w"]).lower() for w in ws[i:i + len(p)]] == p:
                last = ws[i + len(p) - 1]
                tail = last["w"][len(strip(last["w"])):]
                out.append({**ws[i], "w": rep + tail, "e": last["e"], "br": last["br"]})
                i += len(p)
                break
        else:
            out.append(ws[i])
            i += 1
    return out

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
        print(f"  {sc['id']:<12} {start:7.1f} -> {t:7.1f}  ({t - start:5.1f} s, {nsent} sentences)", flush=True)
    tl["words"] = merge_terms(tl["words"])
    total = t + TAIL
    tl["duration"] = round(total, 3)
    open("data/timeline.js", "w", encoding="utf-8").write("window.TL = " + json.dumps(tl) + ";\n")
    print(f"duration {total:.1f} s ({total / 60:.1f} min), {len(tl['cues'])} cues, {len(tl['words'])} words")

    # Mix: voice + soft cue pops + whoosh on chapter cards + quiet pad, ducked; -14 LUFS
    N = int(total * SR) + SR
    voice = np.zeros(N, np.float32)
    for st, a in parts:
        i = int(st * SR)
        voice[i:i + len(a)] += a[: N - i]
    sfx = np.zeros(N, np.float32)
    rng = np.random.default_rng(7)
    def add(at, sig, g):
        i = int(at * SR)
        j = min(N, i + len(sig))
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
    chords = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]]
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
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), "data/mix.wav"], check=True)
    print("data/mix.wav written")

if __name__ == "__main__":
    main()
