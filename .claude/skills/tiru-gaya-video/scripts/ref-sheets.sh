#!/usr/bin/env bash
# Break a reference video into what you need to describe its style:
#   ref.mp4        the (optionally cropped) reference
#   cuts.txt       scene-change timestamps in seconds
#   frames/        one JPEG per 1/FPS s, each stamped with its time
#   sheet_NN.jpg   8x4 contact sheets of those frames (read these, not every JPEG)
#
# usage: bash ref-sheets.sh <video> <outdir> [crop W:H:X:Y | -] [fps=3]
set -euo pipefail
IN="$1"; OUT="$2"; CROP="${3:--}"; FPS="${4:-3}"
mkdir -p "$OUT/frames"
VF="null"; [ "$CROP" != "-" ] && VF="crop=$CROP"
ffmpeg -loglevel error -y -i "$IN" -vf "$VF" -an -c:v libx264 -crf 18 -pix_fmt yuv420p "$OUT/ref.mp4"
ffmpeg -i "$OUT/ref.mp4" -vf "select='gt(scene,0.25)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$OUT/cuts.txt" || true
rm -f "$OUT"/frames/*.jpg "$OUT"/sheet_*.jpg
ffmpeg -loglevel error -y -i "$OUT/ref.mp4" -vf \
  "fps=$FPS,scale=360:-2,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6" \
  "$OUT/frames/f_%03d.jpg"
ffmpeg -loglevel error -y -i "$OUT/frames/f_%03d.jpg" -vf "tile=8x4:padding=4" "$OUT/sheet_%02d.jpg"
echo "frames: $(ls "$OUT/frames" | wc -l)  sheets: $(ls "$OUT"/sheet_*.jpg | wc -l)"
echo "scene cuts (s): $(tr '\n' ' ' < "$OUT/cuts.txt")"
