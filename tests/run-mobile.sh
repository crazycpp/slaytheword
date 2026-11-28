#!/usr/bin/env bash
set -euo pipefail

python3 -m http.server 64920 --bind 127.0.0.1 &
game_server=$!
python3 tests/boar-preview.py &
boar_server=$!
python3 tests/boar-preview.py 127.0.0.1 --crown &
crown_server=$!
trap 'kill "$game_server" "$boar_server" "$crown_server" 2>/dev/null || true' EXIT

export GAME_URL=http://127.0.0.1:64920/
export BOAR_PREVIEW_URL=http://127.0.0.1:64921/
export CROWN_PREVIEW_URL=http://127.0.0.1:64922/

for url in "$GAME_URL" "$BOAR_PREVIEW_URL" "$CROWN_PREVIEW_URL"; do
  curl --fail --silent --show-error --retry 15 --retry-connrefused --retry-delay 1 "$url" >/dev/null
done

for suite in tests/*-mobile.cjs; do
  node "$suite"
done
