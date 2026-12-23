#!/usr/bin/env bash
# Render all 720 frames with one process per core. Resumable: finished frames are skipped.
# usage: PY=/path/to/python-with-bpy ./render.sh FRAMES_DIR
set -eu
here=$(cd "$(dirname "$0")" && pwd); n=$(nproc)
for k in $(seq 0 $((n-1))); do
  "${PY:-python3}" "$here/scene.py" --frames 0:720 --out "$1" --res 1600x900 --spp 5 --threads 1 --shard "$k/$n" > "$1.$k.log" 2>&1 &
done
wait
ls "$1" | grep -c '^[0-9]*\.png$'
