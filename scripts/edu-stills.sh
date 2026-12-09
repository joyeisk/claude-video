#!/usr/bin/env bash
# Render one still per scene (frame near the end of each scene) for review.
# Usage: scripts/edu-stills.sh COMPOSITION OUTDIR FRAME [FRAME ...]
set -euo pipefail
COMP=$1; OUT=$2; shift 2
mkdir -p "$OUT"
[ -d out/bundle ] || npx remotion bundle src/index.ts --out-dir out/bundle --log=error >/dev/null
i=1
for f in "$@"; do
  npx remotion still out/bundle "$COMP" "$OUT/scene$(printf %02d $i).png" --frame="$f" --scale=0.5 \
    --browser-executable=/opt/pw-browsers/chromium --log=error &
  i=$((i+1))
  if (( i % 4 == 1 )); then wait; fi
done
wait
