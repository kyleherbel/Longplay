#!/usr/bin/env bash
# Downloads brand logos used by the components into editor/public/logos.
# Logos are trademarks of their owners and are NOT redistributed in this repo —
# they're fetched from Wikimedia Commons for editorial use in your videos.
set -euo pipefail
cd "$(dirname "$0")/../editor/public"
mkdir -p logos
# Python only url-quotes the names: prefer the project env (Windows has no real `python3`).
PY=../../.venv/bin/python; [ -x "$PY" ] || PY=../../.venv/Scripts/python.exe; [ -x "$PY" ] || PY=python3
fetch() { # <Commons file name> <local name>
  local url="https://commons.wikimedia.org/wiki/Special:FilePath/$("$PY" -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))' "$1")"
  if [ ! -s "logos/$2" ]; then curl -sfL --retry 4 --retry-delay 5 -A "longplay-asset-fetch/1.0" -o "logos/$2" "$url" && echo "  ✓ $2" || echo "  ✗ $2 (fetch failed)"; fi
}
fetch "Google Gemini icon 2025.svg"     gemini-icon.svg
fetch "Google Gemini logo 2025.svg"     gemini-wordmark.svg
fetch "Claude AI symbol.svg"            claude-icon.svg
fetch "Claude AI logo.svg"              claude-wordmark.svg
fetch "ChatGPT logo.svg"                chatgpt-icon.svg
fetch "OpenAI logo 2025 (symbol).svg"   openai-icon.svg
fetch "Google \"G\" logo.svg"           google-g.svg
fetch "Anthropic logo.svg"              anthropic-wordmark.svg
fetch "Airbnb Logo Bélo.svg"            airbnb-logo.svg
