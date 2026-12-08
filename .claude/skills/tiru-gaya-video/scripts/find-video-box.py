#!/usr/bin/env python3
"""Find the moving video inside a screen recording (e.g. a Threads/IG/TikTok
post recorded on a phone) and print an ffmpeg crop string W:H:X:Y.

The app UI around the post stays still while the embedded video moves, so the
pixels with high variance over time mark the video's rectangle.

usage: python3 -I find-video-box.py <recording.mp4> [--samples 24] [--thresh 12]
"""
import argparse, json, subprocess, sys, tempfile, os
from PIL import Image, ImageChops, ImageStat
import numpy as np


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height:format=duration", "-of", "json", path],
        capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    s = j["streams"][0]
    return s["width"], s["height"], float(j["format"]["duration"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--samples", type=int, default=24)
    ap.add_argument("--thresh", type=float, default=12.0,
                    help="min per-pixel std-dev (0-255) to count as moving")
    a = ap.parse_args()

    w, h, dur = probe(a.video)
    scale = 4  # analyse at 1/4 size: fast and noise-tolerant
    sw, sh = w // scale, h // scale
    frames = []
    with tempfile.TemporaryDirectory() as td:
        for i in range(a.samples):
            t = dur * (i + 0.5) / a.samples
            p = os.path.join(td, f"{i}.png")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{t:.3f}",
                            "-i", a.video, "-frames:v", "1", "-vf", f"scale={sw}:{sh}",
                            p], check=True)
            frames.append(np.asarray(Image.open(p).convert("L"), dtype=np.float32))
    std = np.stack(frames).std(axis=0)
    mask = std > a.thresh
    # ignore thin moving strips (status-bar clock, scroll bars): need a row/col
    # to be at least 20% moving to count
    rows = np.where(mask.mean(axis=1) > 0.2)[0]
    cols = np.where(mask.mean(axis=0) > 0.2)[0]
    if len(rows) == 0 or len(cols) == 0:
        sys.exit("no moving region found - lower --thresh or crop by hand")
    x0, x1 = cols[0] * scale, (cols[-1] + 1) * scale
    y0, y1 = rows[0] * scale, (rows[-1] + 1) * scale
    cw, ch = (x1 - x0) // 2 * 2, (y1 - y0) // 2 * 2
    print(f"{cw}:{ch}:{x0}:{y0}")
    print(f"# source {w}x{h}, video box {cw}x{ch} at ({x0},{y0}), "
          f"aspect {cw/ch:.3f}", file=sys.stderr)


if __name__ == "__main__":
    main()
