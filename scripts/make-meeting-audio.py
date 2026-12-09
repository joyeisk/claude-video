"""Soundtrack for the 30 s "Meeting Stress" reel: tense bed (0-13 s) that
turns into a calm, confident bed when the product appears, plus SFX placed
on the animation cues in src/MeetingStress.tsx. All synthesised, royalty-free.

Usage: python3 scripts/make-meeting-audio.py OUT.wav
"""
import sys, wave
import numpy as np

SR = 44100
LEN = 30.0
N = int(SR * LEN)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(3)
t_all = np.arange(N) / SR


def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    s = sig[: N - i] * g
    L[i:i + len(s)] += s * (1 - pan) ** 0.5 if pan > 0 else s
    R[i:i + len(s)] += s * (1 + pan) ** 0.5 if pan < 0 else s


def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def lp(x, k=0.05):  # one-pole low-pass
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc); y[i] = acc
    return y


def noise(sec): return rng.standard_normal(int(sec * SR))

# ---------------- tension bed 0-13 s
drone_t = t_all[: int(13 * SR)]
drone = (np.sin(2 * np.pi * 55 * drone_t) + 0.6 * np.sin(2 * np.pi * 55.4 * drone_t)
         + 0.3 * np.sin(2 * np.pi * 82.4 * drone_t) + 0.15 * np.sin(2 * np.pi * 110.7 * drone_t))
drone *= np.minimum(1, drone_t / 1.5) * (0.5 + 0.5 * np.minimum(1, drone_t / 12)) * 0.16
drone[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
add(drone, 0)

def tick(g=1.0):
    n = int(0.03 * SR); x = noise(0.03) * env(n, 0.0005, 0.004)
    x += np.sin(2 * np.pi * 3200 * np.arange(n) / SR) * env(n, 0.0005, 0.006) * 0.6
    return x * g

t = 0.0
while t < 9.0:  # steady clock tick, 2 per second
    add(tick(0.35), t, pan=0.2); t += 0.5
t = 9.0; step = 0.5
while t < 12.8:  # clock speeds up in scene 3
    add(tick(0.45), t, pan=0.2); t += step; step = max(0.07, step * 0.86)

def pulse(g=1.0):  # low heartbeat-ish kick
    n = int(0.35 * SR); tt = np.arange(n) / SR
    f = 90 * np.exp(-tt * 18) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12) * g

for k in range(int((12.8 - 4.0) / 0.5)):
    tt = 4.0 + k * 0.5
    add(pulse(0.55 + 0.25 * (tt - 4) / 9), tt)
# riser 9-12.8
n = int(3.8 * SR); r = lp(noise(3.8), 0.08) * np.linspace(0, 1, n) ** 2 * 0.35
add(r, 9.0)

# ---------------- calm bed 13-30 s (120 BPM, warm keys)
def keys(freqs, dur, g=0.12):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3) for f in freqs)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.5 * tt)
    return x * np.minimum(1, tt / 0.02) * np.exp(-tt * 0.55) * trem * g / len(freqs) * 3

CH = [[261.6, 329.6, 392.0, 493.9], [220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [196.0, 246.9, 293.7, 392.0]]
bar = 2.0
for k in range(8):
    tt = 13.0 + k * bar
    if tt >= 29: break
    add(keys(CH[k % 4], bar + 0.6), tt)
    add(keys([CH[k % 4][0] / 2], bar, 0.10), tt)  # bass

def kick(g=1.0):
    n = int(0.25 * SR); tt = np.arange(n) / SR
    f = 120 * np.exp(-tt * 30) + 48
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.09) * g

def shaker(g=1.0):
    n = int(0.06 * SR); x = noise(0.06); x = x - lp(x, 0.3)
    return x * env(n, 0.01, 0.025) * g

b = 15.0
while b < 27.0:
    add(kick(0.55), b)
    for h in (0.25, 0.75): add(shaker(0.12), b + h, pan=-0.3)
    b += 1.0
# final resolve chord on the end card
add(keys([130.8, 261.6, 329.6, 392.0, 523.3], 3.2, 0.16), 27.0)

# ---------------- SFX
def buzz(sec=0.45, g=1.0):
    n = int(sec * SR); tt = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 150 * tt)) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * tt))
    return lp(x, 0.15) * np.minimum(1, tt / 0.01) * np.minimum(1, (sec - tt) / 0.05) * g

def whoosh(sec=0.45, g=1.0, up=True):
    n = int(sec * SR); x = noise(sec)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    ks = np.linspace(0.02, 0.35, n) if up else np.linspace(0.35, 0.02, n)
    y = np.empty(n); acc = 0.0
    for i in range(n):
        acc += ks[i] * (x[i] - acc); y[i] = acc
    return y * e * g

def click(g=1.0):
    n = int(0.02 * SR); x = noise(0.02) * env(n, 0.0003, 0.002)
    return (x - lp(x, 0.3)) * g

def pop(f=900, g=1.0):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 600 * np.exp(-tt * 40)) * tt) * env(n, 0.001, 0.04) * g

def ding(g=1.0):
    n = int(1.4 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318.5 * tt) + 0.5 * np.sin(2 * np.pi * 1975.5 * tt)) * env(n, 0.001, 0.4) * g

def paper(sec=0.35, g=1.0):
    n = int(sec * SR); x = noise(sec); x = x - lp(x, 0.2)
    gran = (rng.random(n) < 0.02).astype(float); gran = lp(gran, 0.05) * 20
    return x * np.clip(gran, 0, 1) * np.sin(np.pi * np.linspace(0, 1, n)) * g

def typing(t0, t1, g=0.25):
    t = t0
    while t < t1:
        add(click(g * (0.7 + 0.6 * rng.random())), t, pan=rng.uniform(-0.3, 0.3)); t += rng.uniform(0.06, 0.13)

add(click(0.5), 0.0); add(whoosh(0.5, 0.3, up=False), 0.0)   # opening bar wipe
typing(0.27, 1.0, 0.2)                          # headline types on
add(pop(700, 0.18), 1.13)                       # "tapi report masih"
for k in range(9): add(pop(900 + k * 60, 0.09), 1.4 + k * 0.1)  # tak siap? letters
add(pop(500, 0.15), 1.73); add(buzz(g=0.2), 1.75)                # calendar chip
add(click(0.55), 2.67)                          # cursor selects "tak siap?"
for c in (4.0, 5.667, 7.333):
    add(whoosh(0.3, 0.35), c - 0.15)
for t in (4.67, 5.0, 5.33): add(click(0.55), t)        # alt-tab files
add(click(0.55), 6.13)                                  # WhatsApp pill
for k in range(9): add(pop(600 + k * 70, 0.08), 5.87 + k * 0.1)  # photo tiles
for k in range(9): add(paper(0.2, 0.25), 7.45 + k * 0.07)       # chips scatter
add(whoosh(0.3, 0.3), 8.85)
add(whoosh(0.8, 0.5), 12.6)                     # into the reveal
add(whoosh(0.5, 0.3, up=False), 13.0)           # bar wipe opens
for k in range(5): add(pop(700 + k * 120, 0.16), 13.47 + k * 0.133)  # N A A I L
add(whoosh(1.2, 0.35), 14.3)                    # glass cubes fly past
add(click(0.55), 14.6)
add(pop(800, 0.18), 15.6)                       # Site / Control
add(whoosh(0.7, 0.12, up=False), 16.0)          # pen writes "Advanced,"
add(ding(0.14), 16.75)
add(whoosh(0.3, 0.3), 16.95)                    # orbit
add(whoosh(0.6, 0.35, up=True), 18.7)           # chips pulled in
add(ding(0.18), 19.33)                          # workbook window
for t in (20.67, 21.83, 22.4): add(click(0.6), t)       # toolbar clicks
typing(21.85, 22.35, 0.16)
for t in (22.43, 22.53, 22.63, 22.73): add(pop(1000, 0.1), t)
add(whoosh(0.3, 0.3), 22.85)
for t in (23.67, 24.33, 25.0, 25.67): add(click(0.4), t)  # word wheel
add(whoosh(0.7, 0.1, up=False), 24.67)          # pen writes "projek."
add(ding(0.22), 26.0)                           # Siap!
add(whoosh(0.3, 0.3), 26.85)
add(click(0.6), 27.73); add(pop(1200, 0.18), 28.1); add(click(0.3), 28.0)
add(whoosh(0.5, 0.35), 29.45)                   # closing bars

# fade out
fo = int(0.6 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
m = max(np.abs(L).max(), np.abs(R).max())
st = (np.stack([L, R], 1) / m * 0.89 * 32767).astype(np.int16)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print('wrote', sys.argv[1])
