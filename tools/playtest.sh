#!/usr/bin/env bash
# One command: unit tests, then the full day in the browser.
# Screenshots go to docs/screenshots/playtest/.
set -euo pipefail
cd "$(dirname "$0")/.."

npm test

PORT="${PORT:-8765}"
URL="http://127.0.0.1:${PORT}/index.html?fast=1"
if ! curl -sf "http://127.0.0.1:${PORT}/index.html" >/dev/null; then
  python3 -m http.server "$PORT" >/tmp/collins-playtest-server.log 2>&1 &
  echo $! > /tmp/collins-playtest-server.pid
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
    curl -sf "http://127.0.0.1:${PORT}/index.html" >/dev/null && break
    sleep 0.25
  done
fi

mkdir -p docs/screenshots/playtest
SHOT_DIR=docs/screenshots/playtest node tests/play.mjs "$URL"
echo "Play-through screenshots are in docs/screenshots/playtest/"
