#!/usr/bin/env bash
# usage: inspect.sh <source.mp4> <outdir>   Everything needed to plan the cut, as text + contact sheets to Read.
set -euo pipefail
src="$1"; out="$2"; mkdir -p "$out"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration -of default=nw=1 "$src"
echo "--- picture strip inside the black bars (w:h:x:y)"
band=$(ffmpeg -hide_banner -i "$src" -vf cropdetect=limit=24:round=2:reset=1 -an -f null - 2>&1 | grep -o 'crop=[0-9:]*' | sort | uniq -c | sort -rn | awk 'NR==1{print $2}'); echo "$band"  # most common, so transitions don't skew it
echo "--- near-silent stretches (pauses between songs)"
ffmpeg -hide_banner -i "$src" -vn -af silencedetect=-32dB:d=0.4 -f null - 2>&1 | grep -oE 'silence_(start|end): [0-9.]+' || true
label="drawtext=text='%{pts}':x=4:y=4:fontsize=22:fontcolor=yellow:box=1:boxcolor=black"
ffmpeg -v error -y -i "$src" -vf "$band,fps=4,scale=300:-2,$label,tile=6x7" "$out/sheet_%02d.jpg" &
# left panel only, larger: read the gift's lyric card here
ffmpeg -v error -y -i "$src" -vf "$band,crop=iw/2:ih:0:0,fps=1,scale=420:-2,$label,tile=5x3" "$out/left_%02d.jpg" &
wait; ls "$out"
