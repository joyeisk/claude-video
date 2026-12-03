"""Synthesise a royalty-free 120 BPM background beat for the NAAIL promo.

Every scene cut in the video lands on a beat (one beat = 0.5 s = 15 frames),
so the track lines up with the edit without extra syncing.

Usage: python3 make-beat.py OUT.wav [--length 31] [--drop 8] [--outro 29]
                                    [--intro-kick 3] [--extra-crash 26.67]
"""
import argparse
import wave

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("out")
ap.add_argument("--length", type=float, default=31.0, help="video length in seconds")
ap.add_argument("--drop", type=float, default=8.0, help="second where the full beat starts (logo reveal)")
ap.add_argument("--outro", type=float, default=29.0, help="second of the final hit")
ap.add_argument("--intro-kick", type=float, default=3.0, help="second where the soft kick enters")
ap.add_argument("--extra-crash", type=float, nargs="*", default=[26.67], help="extra crash hits (e.g. CTA cut)")
ap.add_argument("--seed", type=int, default=7)
args = ap.parse_args()

SR = 44100
BPM = 120  # keep 120: one beat = 0.5 s = 15 frames at 30 fps, so cuts on whole/half seconds land on beats
BEAT = 60 / BPM
LENGTH = args.length
DROP = args.drop
OUTRO = args.outro

rng = np.random.default_rng(args.seed)
N = int(SR * LENGTH)
mix_l = np.zeros(N)
mix_r = np.zeros(N)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    mix_l[i : i + len(sig)] += sig * (1 - max(pan, 0))
    mix_r[i : i + len(sig)] += sig * (1 + min(pan, 0))


def env(n, attack=0.005, decay=0.2):
    t = np.arange(n) / SR
    a = np.clip(t / attack, 0, 1)
    return a * np.exp(-t / decay)


def lowpass(x, k):
    """Cheap moving-average low-pass (k samples)."""
    if k <= 1:
        return x
    return np.convolve(x, np.ones(k) / k, mode="same")


def note_hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# ---------- drum voices ----------
def kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.001, 0.12) * 1.1


def clap():
    n = int(0.25 * SR)
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 6)  # remove lows
    e = env(n, 0.001, 0.06)
    for d in (0.01, 0.02):  # the classic multi-hit clap
        k = int(d * SR)
        e[k:] += env(n - k, 0.001, 0.05) * 0.6
    return noise * e * 0.45


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 3)
    return noise * env(n, 0.001, 0.06 if open_ else 0.015) * 0.22


def crash():
    n = int(1.8 * SR)
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 4)
    return noise * env(n, 0.002, 0.6) * 0.25


def riser(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 8)
    return noise * (t / dur) ** 2 * 0.18


# ---------- tonal voices ----------
def saw(hz, n):
    t = np.arange(n) / SR
    return 2 * ((t * hz) % 1) - 1


def bass(midi, dur):
    n = int(dur * SR)
    hz = note_hz(midi)
    t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * hz * t) + 0.35 * lowpass(saw(hz, n), 20)
    return sig * env(n, 0.005, dur * 0.6) * 0.75


def pad(chord, dur):
    n = int(dur * SR)
    sig = np.zeros(n)
    for m in chord:
        for det in (-0.12, 0.12):
            sig += saw(note_hz(m + det), n)
    sig = lowpass(sig, 28)
    t = np.arange(n) / SR
    shape = np.clip(t / 0.3, 0, 1) * np.clip((dur - t) / 0.4, 0, 1)
    return sig * shape * 0.045


def pluck(midi, dur=0.22):
    n = int(dur * SR)
    hz = note_hz(midi)
    t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * hz * t) + 0.3 * np.sin(4 * np.pi * hz * t)
    return sig * env(n, 0.002, 0.09) * 0.22


# Progression: Am - F - C - G, one bar (4 beats = 2 s) each.
CHORDS = [
    (57, [57, 60, 64, 69]),  # Am
    (53, [53, 57, 60, 65]),  # F
    (60, [55, 60, 64, 67]),  # C
    (55, [55, 59, 62, 67]),  # G
]
BAR = 4 * BEAT

# ---------- arrangement ----------
t = 0.0
bar_i = 0
while t < LENGTH - 0.01:
    root, chord = CHORDS[bar_i % 4]
    dur = min(BAR, LENGTH - t)
    add(pad(chord, dur + 0.2), t, 1.0)

    for b in range(4):
        bt = t + b * BEAT
        if bt >= LENGTH:
            break
        main = DROP <= bt < OUTRO
        if bt >= args.intro_kick and bt < OUTRO:  # kick enters with the WhatsApp scene
            add(kick(), bt, 1.0 if main else 0.4)
        if main and b in (1, 3):
            add(clap(), bt, 1.0, pan=0.05)
        if bt >= args.intro_kick and bt < OUTRO:
            add(hat(), bt + BEAT / 2, 1.0 if main else 0.4, pan=0.3)
            if main:
                add(hat(), bt + BEAT / 4, 0.5, pan=-0.3)
                add(hat(), bt + 3 * BEAT / 4, 0.5, pan=-0.3)
        if main:
            # off-beat bass for drive
            add(bass(root - 12, BEAT * 0.45), bt + BEAT / 2, 1.0)
            # arpeggio over the chord, 8th notes
            for k in range(2):
                m = chord[(b * 2 + k) % 4] + 12
                add(pluck(m), bt + k * BEAT / 2, 1.0, pan=0.25 if k else -0.25)
    t += BAR
    bar_i += 1

# Build-up into the logo reveal, crash on the drop.
add(riser(2.0), DROP - 2.0, 1.0)
add(crash(), DROP, 1.0)
for t_c in args.extra_crash:
    add(crash(), t_c, 0.6)
# Final hit for the outro.
add(kick(), OUTRO, 1.0)
add(crash(), OUTRO, 0.9)

# ---------- master ----------
stereo = np.stack([mix_l, mix_r], axis=1)
fade_in = int(0.3 * SR)
fade_out = int(1.5 * SR)
stereo[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
stereo[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
stereo = np.tanh(stereo * 1.2)  # gentle saturation / limiting
stereo /= np.max(np.abs(stereo)) + 1e-9
stereo *= 0.9

out = args.out
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())
print("wrote", out)
