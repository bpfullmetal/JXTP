#!/bin/bash
# Prints the Metro URL to use on a physical iPhone (simulator uses 127.0.0.1 automatically).
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
bash "$ROOT/scripts/sync-metro-host-ios.sh"
IP="$(cat "$ROOT/ios/JXTP/metro.host" 2>/dev/null | tr -d '[:space:]' || true)"
PORT="${RCT_METRO_PORT:-8081}"

if [ -z "$IP" ] || [ "$IP" = "127.0.0.1" ]; then
  echo "Could not detect your Mac's Wi‑Fi IP. Connect to Wi‑Fi, then run this again."
  exit 1
fi

echo ""
echo "Metro is expected at port ${PORT}."
echo "Wrote ios/JXTP/metro.host → ${IP} (picked up on next Xcode build)."
echo ""
echo "Simulator: uses 127.0.0.1 automatically."
echo ""
echo "Physical iPhone:"
echo "  1. Same Wi‑Fi as this Mac"
echo "  2. Rebuild from Xcode (syncs metro.host before each build)"
echo "  3. Or shake device → Configure Bundler → ${IP}:${PORT}"
echo ""
