#!/usr/bin/env bash
# usage: setup.sh <new-project-dir>   Copies the template, installs Remotion + a numpy venv. One project per video.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; proj="$1"
[ -e "$proj" ] && { echo "$proj already exists: use a new folder per video" >&2; exit 1; }
mkdir -p "$(dirname "$proj")"; cp -r "$here/assets/template" "$proj"; chmod -R u+w "$proj"
(cd "$proj" && npm install --no-audit --no-fund --silent) &
(python3 -m venv "$proj/build/venv" && "$proj/build/venv/bin/pip" -q install numpy 2>&1 | grep -v notice || true) &
wait
[ -d "$proj/node_modules/remotion" ] && "$proj/build/venv/bin/python" -c 'import numpy' && echo "ready: $proj"
