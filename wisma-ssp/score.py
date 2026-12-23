"""Synthesise the royalty-free score and site sounds for the Wisma SSP film. usage: python score.py OUT.wav
75 BPM, so one bar is 3.2 s: digging starts on bar 2 and the finished tower on bar 9."""
import sys, wave
import numpy as np
SR, L = 44100, 30.0; N = int(SR * L); mix = np.zeros((N, 2)); wet = np.zeros((N, 2)); rng = np.random.default_rng(5)
B = .8; BAR = 3.2
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def add(x, t, g=1., pan=0., send=.3):
    i = int(t * SR); x = x[:max(0, N - i)] * g; s = np.stack([x * min(1, 1 - pan), x * min(1, 1 + pan)], 1)
    mix[i:i+len(x)] += s; wet[i:i+len(x)] += s * send
def filt(x, lo=None, hi=None):
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def strings(m, d, bright=1200):
    t = T(d); x = sum(2 * ((t * hz(m + c) + rng.random()) % 1) - 1 for c in (-.09, -.03, .04, .1))
    return filt(x, hi=bright) * np.clip(t / .7, 0, 1) * np.clip((d - t) / .9, 0, 1) * .05
def piano(m, d=1.8):
    t = T(d); f = hz(m)
    return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t) * np.exp(-t*(1.6+k*1.3)) / k**1.5 for k in range(1, 7)) * np.clip(t/.004, 0, 1) * np.clip((d-t)/.1, 0, 1) * .16
def bass(m, d):
    t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * np.clip(t/.02, 0, 1) * np.clip((d-t)/.12, 0, 1) * .2
def drum(f0=52, d=.9, a=1.):
    t = T(d); return (np.sin(2*np.pi*np.cumsum(f0 + 70*np.exp(-t*28))/SR) * np.exp(-t*5.5) + filt(rng.standard_normal(len(t)), hi=700) * np.exp(-t*30) * .5) * .55 * a
def tick(d=.07): t = T(d); return filt(rng.standard_normal(len(t)), lo=5000) * np.exp(-t*70) * .16
def noise(d, lo, hi, up=True):
    t = T(d); k = t / d; return filt(rng.standard_normal(len(t)), lo, hi) * (k**2.2 * np.clip((1-k)/.06, 0, 1) if up else (1-k)**2 * np.clip(k/.02, 0, 1)) * .3
CH = [(38, (62, 66, 69)), (35, (62, 66, 71)), (43, (62, 67, 71)), (45, (61, 64, 69)), (35, (62, 66, 71)), (43, (62, 67, 71)), (38, (62, 66, 69)), (45, (61, 64, 69)), (38, (62, 66, 69)), (38, (62, 66, 69))]
for b, (r, c) in enumerate(CH):
    t0 = b * BAR; d = min(BAR + .7, L - t0); lvl = [.55, .7, .85, .95, 1, 1.05, 1.1, 1.1, .95, .7][b]
    if d <= 0: break
    for i, m in enumerate(c): add(strings(m - 12, d, 700 + 160*b), t0, lvl, (i - 1)*.4, .5)
    if b >= 4:
        for i, m in enumerate(c): add(strings(m, d, 1500), t0, .55*lvl, (1 - i)*.5, .6)
    if b == 9: break
    seq = [c[0], c[1], c[2], c[0]+12, c[2], c[1]+12, c[0]+12, c[2]]
    for k, m in enumerate(seq):
        if b == 0 and k % 2: continue
        add(piano(m), t0 + k*B/2, (.6 if k % 4 else .9)*lvl, .3 if k % 2 else -.3, .55)
    if b >= 1: add(bass(r, BAR*.98), t0, .8*lvl, 0, .05)
    if 2 <= b <= 7:                            # drive while the tower climbs
        for q in range(4): add(drum(a=.75 if q % 2 else 1.), t0 + q*B, .5 + .05*b, 0, .25)
        for q in range(8 if b < 4 else 16): add(tick(), t0 + q*(B/2 if b < 4 else B/4), .8 if q % 2 else .45, .35 if q % 2 else -.35, .1)
        if b >= 4: add(bass(r + 12, B*.4), t0 + 1.5*B, .5, 0, .05); add(bass(r + 12, B*.4), t0 + 3.5*B, .5, 0, .05)
for t in (3.2, 6.4, 12.8, 19.2, 25.6): add(drum(40, 1.8), t, 1.25, 0, .6)
for t in (6.4, 25.6): add(noise(1.5, 300, 7000), t - 1.5, .55, 0, .4)
add(noise(2.6, 2500, 12000, False), 25.6, .30, 0, .6)
for i, m in enumerate((74, 78, 81, 86)): add(piano(m, 3.), 25.6 + i*.2, .7, (i - 1.5)*.3, .8)
for i, m in enumerate((50, 62, 66, 69, 74)): add(piano(m, 1.9), 28.8 - .8, .4, 0, .8)
# site sounds, matched to the animation
for i in range(6): add(drum(70, .35, .7) + np.pad(filt(rng.standard_normal(int(.12*SR)), 800, 4000)*np.exp(-T(.12)*45)*.25, (0, int(.35*SR)-int(.12*SR))), 4.35 + i*.28, .38, -.4 + i*.16, .4)
for i in range(11): add(noise(.42, 200, 1500, False), 7.62 + i*.47, .22, (-1)**i*.3, .3)
for i in range(11): add(filt(rng.standard_normal(int(.05*SR)), 1800, 6000)*np.exp(-T(.05)*90)*.5, 14.0 + i*.40, .42, (-1)**i*.45, .5)
add(noise(.7, 400, 5000), 21.6, .5, -.4, .3); add(piano(81, 2.), 22.35, .55, -.4, .8)
# reverb: exponentially decaying noise
ir = np.stack([filt(rng.standard_normal(int(2.4*SR)), 200, 5000)*np.exp(-T(2.4)*2.6) for _ in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0)); n = N + len(ir)
rv = np.fft.irfft(np.fft.rfft(wet, n, axis=0)*np.fft.rfft(ir, n, axis=0), n, axis=0)[:N]
x = mix + rv*.8; k = np.linspace(0, 1, int(.25*SR)); x[:len(k)] *= k[:, None]; k = np.linspace(1, 0, int(1.3*SR))**1.5; x[-len(k):] *= k[:, None]
x = np.tanh(x*1.1/np.percentile(np.abs(x), 99.7)*.8); x *= .89/np.abs(x).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
