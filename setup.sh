#!/usr/bin/env bash
# Longplay one-time setup (macOS, Apple Silicon).
set -euo pipefail
cd "$(dirname "$0")"

say() { printf "\n\033[1m▸ %s\033[0m\n" "$1"; }

if ! command -v brew >/dev/null 2>&1 && [ ! -x /opt/homebrew/bin/brew ]; then
  echo "Homebrew is required. Install it from https://brew.sh, then re-run ./setup.sh"; exit 1
fi
export PATH="/opt/homebrew/bin:$PATH"

say "Installing ffmpeg + Node (Homebrew)"
brew list ffmpeg >/dev/null 2>&1 || brew install ffmpeg
brew list node   >/dev/null 2>&1 || brew install node

say "Creating Python environment (.venv)"
python3 -m venv .venv
.venv/bin/pip install -q --upgrade pip
.venv/bin/pip install -q -r requirements.txt

say "Installing the Remotion editor"
(cd editor && npm ci --no-audit --no-fund)

say "Fetching brand logos (Wikimedia Commons)"
./tools/fetch_logos.sh

chmod +x longplay
say "Done. Start with:  ./longplay new my-video ~/Movies/my-raw-recording.mov"
