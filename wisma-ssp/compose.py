"""Upscale the rendered frames to 1080p, add the titles and mux the score.
usage: python compose.py FRAMES_DIR SCORE.wav OUT.mp4 [--stills DIR t1 t2 ...]"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H, FPS, N = 1920, 1080, 24, 720; here = os.path.dirname(os.path.abspath(__file__))
F = lambda w, s: ImageFont.truetype(f'{here}/fonts/Barlow-{w}.ttf', s)
STAGES = [(3.3, 6.75, 'Cerucuk dan asas'), (6.95, 13.3, 'Struktur konkrit'), (13.5, 20.5, 'Fasad dan dinding kaca'), (20.7, 24.7, 'Landskap dan papan tanda')]
ease = lambda x: 1 - (1 - min(1, max(0, x))) ** 3
def text(lines, x, y, shade):
    """Pre-render a text block with a soft shade behind it: [(string, font, gap below)]"""
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); yy = y; box = [W, H, 0, 0]
    for s, f, gap in lines:
        d.text((x, yy), s, font=f, fill=(255, 255, 255, 255)); b = d.textbbox((x, yy), s, font=f)
        box = [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]; yy += gap
    sh = Image.new('L', (W, H)); ImageDraw.Draw(sh).rounded_rectangle((box[0]-90, box[1]-50, box[2]+90, box[3]+50), 80, fill=shade)
    sh = sh.filter(ImageFilter.GaussianBlur(70)); tight = im.getchannel('A').filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v*.55))
    a = np.asarray(im, np.float32)/255; s = np.maximum(np.asarray(sh, np.float32), np.asarray(tight, np.float32))/255
    return a[..., 3:], s[..., None]
def put(fr, blk, k, dx=0):
    if k <= 0: return fr
    a, s = blk
    if dx: a = np.roll(a, dx, 1)
    fr = fr*(1 - s*k) + np.array([.02, .035, .06], np.float32)*s*k
    return fr*(1 - a*k) + a*k
OPEN = text([('Wisma SSP', F('SemiBold', 104), 126), ('Seri Kembangan, Selangor', F('Medium', 42), 0)], 116, 836, 110)
CAPS = [text([(s, F('SemiBold', 62), 0)], 116, 900, 130) for _, _, s in STAGES]
END = text([('Wisma SSP', F('SemiBold', 128), 164), ('Sepakat Setia Perunding Sdn. Bhd.', F('Medium', 47), 66), ('Premis sendiri SSP sejak 1996', F('Medium', 38), 0)], 116, 300, 42)
def fade(t, a, b): return min(ease((t - a)/.5), 1 - ease((t - b)/.35) if t > b else 1) if t > a else 0
def bar(fr, t):                                  # one thin rule, four segments, filled as the stages pass
    k = fade(t, 3.3, 24.7)
    if k <= 0: return fr
    x = 120
    for a, b, _ in STAGES:
        w = 118; p = min(1, max(0, (t - a)/(b - a)))
        fr[996:1000, x:x+w] = fr[996:1000, x:x+w]*(1 - .35*k) + .35*k
        q = int(w*p); fr[996:1000, x:x+q] = fr[996:1000, x:x+q]*(1 - k) + k; x += w + 12
    return fr
def frame(d, n):
    im = Image.open(f'{d}/{n:04d}.png').convert('RGB').resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 55, 2))
    fr = np.asarray(im, np.float32)/255; t = n/FPS
    k = fade(t, .35, 2.7); fr = put(fr, OPEN, k, int(-40*(1 - ease((t - .35)/.7))))
    for (a, b, _), c in zip(STAGES, CAPS): fr = put(fr, c, fade(t, a, b), int(-30*(1 - ease((t - a)/.6))))
    fr = bar(fr.copy(), t); k = fade(t, 25.6, 99); fr = put(fr, END, k, int(-40*(1 - ease((t - 25.6)/.9))))
    fr *= min(1, .15 + t/.5) * min(1, (30 - t)/.45 + .0)
    return (np.clip(fr, 0, 1)*255 + .5).astype(np.uint8)
if __name__ == '__main__':
    d, wav, out = sys.argv[1:4]
    if '--stills' in sys.argv:
        i = sys.argv.index('--stills'); os.makedirs(sys.argv[i+1], exist_ok=True)
        for t in sys.argv[i+2:]: n = round(float(t)*FPS); Image.fromarray(frame(d, n)).save(f'{sys.argv[i+1]}/{n:04d}.png')
        sys.exit()
    # one linear gain to -14 LUFS plus a limiter, so the quiet opening stays quiet
    m = subprocess.run(['ffmpeg', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gain = -14 - float([l for l in m.splitlines() if l.strip().startswith('I:')][-1].split()[1])
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav,
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-af', f'volume={gain}dB,alimiter=limit=0.85:level=false', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-t', '30', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for n in range(N): p.stdin.write(frame(d, n).tobytes())
    p.stdin.close(); sys.exit(p.wait())
