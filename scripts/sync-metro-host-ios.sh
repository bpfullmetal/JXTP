#!/bin/bash
# Writes ios/jxtp/metro.host with this Mac's Wi‑Fi IP for physical-device Debug builds.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/ios/jxtp/metro.host"
IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"

if [ -z "$IP" ]; then
  echo "sync-metro-host-ios: no Wi‑Fi IP found; leaving metro.host unchanged."
  exit 0
fi

echo "$IP" > "$OUT"
echo "sync-metro-host-ios: wrote $IP to ios/jxtp/metro.host"
