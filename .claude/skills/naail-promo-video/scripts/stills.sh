#!/usr/bin/env bash
# Render one still per scene plus a contact sheet, for storyboard approval
# before the full render.
#
# Usage (from the Remotion project root):
#   stills.sh COMPOSITION_ID FRAME [FRAME ...]
# Pick each frame near the END of its scene (from + dur - ~10) so every
# animation in that scene has finished.
# Writes out/stills/scene1.png ... and out/stills/contact.png
set -euo pipefail
COMP=$1; shift
BROWSER=${BROWSER_EXECUTABLE:-/opt/pw-browsers/chromium}
mkdir -p out/stills
i=1
for f in "$@"; do
  npx remotion still src/index.ts "$COMP" "out/stills/scene$i.png" --frame="$f" --scale=0.5 \
    --browser-executable="$BROWSER" --log=error
  i=$((i+1))
done
python3 -I - "$((i-1))" <<'EOF'
import sys
from PIL import Image
n = int(sys.argv[1])
ims = [Image.open(f"out/stills/scene{i}.png") for i in range(1, n + 1)]
cols = min(4, n); rows = (n + cols - 1) // cols
w, h = ims[0].size; tw, th = w // 2, h // 2
sheet = Image.new("RGB", (cols * (tw + 10) + 10, rows * (th + 10) + 10), "white")
for k, im in enumerate(ims):
    sheet.paste(im.resize((tw, th)), (10 + (k % cols) * (tw + 10), 10 + (k // cols) * (th + 10)))
sheet.save("out/stills/contact.png")
print("out/stills/contact.png", sheet.size)
EOF
