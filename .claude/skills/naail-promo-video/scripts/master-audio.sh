#!/usr/bin/env bash
# Master a raw beat to -14 LUFS for Reels/TikTok and report loudness per section.
#
# Uses a single linear gain + limiter on purpose: ffmpeg's loudnorm filter in
# one-pass mode compresses dynamics and flattens the quiet intro into the drop,
# which kills the build-up.
#
# Usage: master-audio.sh RAW.wav OUT.mp3 [section boundaries in seconds...]
#   e.g. master-audio.sh out/music-raw.wav public/music.mp3 0 3 8 16 28 31
set -euo pipefail
RAW=$1; OUT=$2; shift 2
lufs() { ffmpeg -v info "$@" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}'; }

I=$(lufs -i "$RAW")
G=$(python3 -c "print(-14 - ($I))")
ffmpeg -v error -y -i "$RAW" -af "volume=${G}dB,alimiter=limit=0.84:level=false" -ar 44100 -b:a 192k "$OUT"
echo "whole track: $(lufs -i "$OUT") LUFS (target -14)"

# Per-section report: the intro should be clearly quieter than the drop.
prev=""
for b in "$@"; do
  if [ -n "$prev" ]; then echo "  ${prev}-${b}s: $(lufs -ss "$prev" -to "$b" -i "$OUT") LUFS"; fi
  prev=$b
done
