#!/usr/bin/env bash
# usage: render.sh <project-dir> draft|final|cover
#   draft: 0.4 scale, writes build/check_*.jpg (2 fps contact sheets) to Read before the real render
#   final: out/video.mp4 (1080x1920, music mixed, TikTok-safe colour) + build/check_*.jpg
#   cover: out/cover.png
set -euo pipefail
cd "$1"; mode="${2:-draft}"; mkdir -p build out
npx tsc --noEmit -p .
chrome=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)
opt=(--log=error); [ -n "$chrome" ] && opt+=(--browser-executable="$chrome")
npx remotion bundle src/index.tsx --out-dir=build/bundle --log=error
if [ "$mode" = cover ]; then npx remotion still build/bundle Cover out/cover.png "${opt[@]}"; ls -la out/cover.png; exit; fi
n=$(node -p "require('./src/edit.json').clips.reduce((a,c)=>a+Math.round((c.src[1]-c.src[0])*30),0)")
scale=1; [ "$mode" = draft ] && scale=0.4
opt+=(--offthreadvideo-cache-size-in-bytes=1500000000) # two renders share the memory; the default cache got killed at 50 s
half=$((n / 2)); rm -f build/p1.mp4 build/p2.mp4
npx remotion render build/bundle GiftLagu build/p1.mp4 --frames=0-$((half - 1)) --muted --crf=15 --scale=$scale --concurrency=2 "${opt[@]}" & a=$!
npx remotion render build/bundle GiftLagu build/p2.mp4 --frames=$half-$((n - 1)) --muted --crf=15 --scale=$scale --concurrency=2 "${opt[@]}" & b=$!
wait $a; wait $b
printf "file p1.mp4\nfile p2.mp4\n" > build/list.txt
dst=out/video.mp4; [ "$mode" = draft ] && dst=build/draft.mp4
# Chrome renders full-range colour; TikTok expects tv-range bt709
ffmpeg -v error -y -f concat -i build/list.txt -i public/media/mix.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset fast -crf 17 -af "alimiter=limit=0.7:level=0:attack=2:release=50" -c:a aac -b:a 256k -shortest -movflags +faststart "$dst"
rm -f build/check_*.jpg
ffmpeg -v error -y -i "$dst" -vf "fps=2,scale=225:-2,tile=9x4" build/check_%d.jpg
ls -la "$dst" build/check_*.jpg; echo "expected frames: $n"
ffprobe -v error -show_entries stream=width,height,pix_fmt,nb_frames,duration -of csv "$dst"
ffmpeg -hide_banner -i "$dst" -vf blackdetect=d=0.03 -af ebur128=peak=true -f null - 2>&1 | grep -E " I: .*LUFS$|Peak:|black_start" | grep -v TARGET || true
