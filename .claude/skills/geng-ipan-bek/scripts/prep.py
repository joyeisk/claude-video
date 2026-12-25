"""Build public/media for the template: upscaled band, blurred backdrop, cover stills, audio mix.
usage: python prep.py <source.mp4> <project-dir> [--force]
Reads <project-dir>/src/edit.json. The slow video part is skipped when already built (--force redoes it),
so re-run freely after changing clip times. Needs numpy + ffmpeg."""
import json, os, subprocess, sys, wave
import numpy as np
SRC, PROJ = sys.argv[1:3]
E = json.load(open(f"{PROJ}/src/edit.json"))
OUT = f"{PROJ}/public/media"; os.makedirs(OUT, exist_ok=True)
B = E["band"]; K = 2160 / B["w"]; BAND_H = 2 * round(B["h"] * K / 2)
SR = 48000
rng = np.random.default_rng(7)

# --- picture: only the band holds image; 2160 wide so one panel fills the frame
if "--force" in sys.argv or not os.path.exists(f"{OUT}/bg.mp4"):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-an", "-vf",
        f"crop={B['w']}:{B['h']}:{B['x']}:{B['y']},hqdn3d=1.5:1.5:4:4,scale=2160:{BAND_H}:flags=lanczos,"
        "unsharp=7:7:0.7:3:3:0,eq=contrast=1.06:saturation=1.14:brightness=0.012,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-g", "10", f"{OUT}/band.mp4"], check=True)
    # blurred backdrop, baked small so the renderer does not blur every frame
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-an", "-vf",
        f"crop={B['w']//2}:{B['h']}:{B['x']+B['w']//4}:{B['y']},scale=108:192,gblur=sigma=9,eq=saturation=1.5:brightness=-0.04,scale=540:960:flags=bicubic,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", "10", f"{OUT}/bg.mp4"], check=True)

for side, x, w in (("left", 0, B["leftEnd"] * K), ("right", B["rightStart"] * K, 2160 - B["rightStart"] * K)):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(E["cover"][side]["t"]), "-i", f"{OUT}/band.mp4", "-frames:v", "1",
        "-vf", f"crop={int(w)}:{BAND_H}:{int(x)}:0", f"{OUT}/cover-{side}.png"], check=True)

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
    capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2)

CLIPS = [tuple(c["src"]) for c in E["clips"]]
total = sum(round((e - s) * 30) for s, e in CLIPS) / 30
mix = np.zeros((int(total * SR) + 1, 2))

def level(x, target=-17.0):
    """Slow gain rider: evens out the quiet and loud halves of each clip."""
    w = int(.4 * SR); p = np.convolve((x ** 2).mean(1), np.ones(w) / w, "same")
    db = 10 * np.log10(p + 1e-9)
    g = np.clip(target - db, -14, 9); g[db < -42] = np.minimum(g[db < -42], 3)
    g = np.convolve(g, np.ones(w) / w, "same")
    return x * (10 ** (g / 20))[:, None]

t = 0.0; starts = []; a = level(a.astype(float))   # whole source at once, so joined clips match
for i, (s, e) in enumerate(CLIPS):
    starts.append(t); n = round((e - s) * 30) / 30
    if not E["clips"][i].get("mute"):
        # "tail": seconds of the song that keep playing, fading, under the next clip. Clips that carry on
        # from their neighbour in the source are joined without a dip.
        tail = E["clips"][i].get("tail", 0); last = i == len(CLIPS) - 1
        joined_in = i > 0 and abs(CLIPS[i - 1][1] - s) < .02 and not E["clips"][i - 1].get("mute")
        joined_out = not last and abs(CLIPS[i + 1][0] - e) < .02 and not E["clips"][i + 1].get("mute")
        seg = a[int(round(s * SR)):int(round((s + n + tail) * SR))].copy()
        fi = int(.02 * SR); fo = int((.8 if last else max(tail, .02)) * SR)
        if not joined_in: seg[:fi] *= np.linspace(0, 1, fi)[:, None]
        if not joined_out: seg[-fo:] *= np.linspace(1, 0, fo)[:, None]
        k = int(round(t * SR)); seg = seg[:len(mix) - k]; mix[k:k + len(seg)] += seg
    t += n

def T(d): return np.arange(int(d * SR)) / SR
def add(at, x, g):
    k = int(at * SR); x = x[:max(0, len(mix) - k)]; mix[k:k + len(x)] += (x * g)[:, None]
def lp(x, w): return np.convolve(x, np.ones(w) / w, "same")
def whoosh(d=.4):
    q = T(d); n = rng.standard_normal(len(q)); return (n - lp(n, 40)) * np.sin(np.pi * q / d) ** 3
def boom(d=.9):
    q = T(d); return np.sin(2 * np.pi * (45 * q + 60 * (1 - np.exp(-q * 14)) / 14)) * np.exp(-q * 5)
def pop():
    q = T(.09); return np.sin(2 * np.pi * (500 * q + 4500 * q ** 2)) * np.exp(-q * 45)
def ding():
    q = T(.9); return (np.sin(2*np.pi*1318*q) + .5*np.sin(2*np.pi*1976*q) + .25*np.sin(2*np.pi*2637*q)) * np.exp(-q * 6)

at = lambda clip, src: starts[clip] + src - CLIPS[clip][0]
add(0, boom(), .5); add(0, pop(), .4)
for n, song in enumerate(E["songs"], 1):
    s = next(starts[i] for i, c in enumerate(E["clips"]) if c.get("song") == n)
    add(s - .22, whoosh(), .08); add(s, boom(), .22)   # quiet: the song is the point
    g = at(song["clip"], song["gift"]); add(g, ding(), .1); add(g, pop(), .2)   # gift lands
out = starts[-1]
add(out, boom(), .15); add(out + .35, pop(), .2)

pcm = (np.tanh(mix * 1.1) * .95 * 32767).astype("<i2")
with wave.open(f"{OUT}/raw.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/raw.wav", "-af",
    "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=9,alimiter=limit=0.84:level=0", "-ar", str(SR), f"{OUT}/mix.wav"], check=True)
os.remove(f"{OUT}/raw.wav")
print("duration", total, "starts", [round(x, 3) for x in starts])
