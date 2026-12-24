"""Prep "Reaksi Ipan dapat gift lagu": upscale + grade the split-screen band, build the audio mix.
usage: python prep-gift-lagu.py <source.mp4> <outdir> [--audio-only]    (needs numpy + ffmpeg)"""
import subprocess, sys, wave
import numpy as np
SRC, OUT = sys.argv[1:3]
SR = 48000
rng = np.random.default_rng(7)

# --- picture: only the 720x652 band holds image; 3x so one 9:16 panel fills the frame
if "--audio-only" not in sys.argv:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-an", "-vf",
        "crop=720:652:0:314,hqdn3d=1.5:1.5:4:4,scale=2160:1956:flags=lanczos,"
        "unsharp=7:7:0.7:3:3:0,eq=contrast=1.06:saturation=1.14:brightness=0.012,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-g", "10", f"{OUT}/band.mp4"], check=True)
    # blurred backdrop, baked small so the renderer does not blur every frame
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-an", "-vf",
        "crop=366:652:177:314,scale=108:192,gblur=sigma=9,eq=saturation=1.5:brightness=-0.04,scale=540:960:flags=bicubic,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", "10", f"{OUT}/bg.mp4"], check=True)

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
    capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2)

# (source start, source end) -- keep in sync with CLIPS in src/GiftLagu.tsx
CLIPS = [(17.05, 18.75), (0.85, 9.35), (11.9, 19.4), (20.45, 22.25), (24.45, 29.35), (32.9, 39.95), (30.6, 32.4)]
total = sum(round((e - s) * 30) for s, e in CLIPS) / 30
mix = np.zeros((int(total * SR) + 1, 2))

def level(x, target=-17.0):
    """Slow gain rider: evens out the quiet and loud halves of each clip."""
    w = int(.4 * SR); p = np.convolve((x ** 2).mean(1), np.ones(w) / w, "same")
    db = 10 * np.log10(p + 1e-9)
    g = np.clip(target - db, -14, 9); g[db < -42] = np.minimum(g[db < -42], 3)
    g = np.convolve(g, np.ones(w) / w, "same")
    return x * (10 ** (g / 20))[:, None]

t = 0.0; starts = []
for i, (s, e) in enumerate(CLIPS):
    starts.append(t); n = round((e - s) * 30) / 30
    if i != len(CLIPS) - 1:  # the outro's room tone is a whine: leave it silent under the sfx
        seg = level(a[int(s * SR):int((s + n) * SR)].astype(float))
        f = int(.02 * SR); r = np.linspace(0, 1, f)[:, None]
        seg[:f] *= r; seg[-f:] *= r[::-1]
        k = int(t * SR); mix[k:k + len(seg)] += seg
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

c, l1, l2, l3, l3b, l4, out = starts
add(0, boom(), .5); add(0, pop(), .4)
for s in (l1, l2, l3, l4): add(s - .22, whoosh(), .16); add(s, boom(), .55)
for s in (l1 + 1.75, l2 + 2.15, l3b + .15, l4 + .8): add(s, ding(), .2); add(s, pop(), .4)  # gift lands
add(out, boom(), .5); add(out + .35, pop(), .5); add(out + .8, pop(), .5)

pcm = (np.tanh(mix * 1.1) * .95 * 32767).astype("<i2")
with wave.open(f"{OUT}/raw.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/raw.wav", "-af",
    "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=9,alimiter=limit=0.84:level=0", "-ar", str(SR), f"{OUT}/mix.wav"], check=True)
print("duration", total, "starts", [round(x, 3) for x in starts])
