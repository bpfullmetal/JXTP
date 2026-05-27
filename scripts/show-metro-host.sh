#!/bin/bash
# Prints the Metro URL to use on a physical iPhone (simulator uses 127.0.0.1 automatically).
set -e
IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
PORT="${RCT_METRO_PORT:-8081}"

if [ -z "$IP" ]; then
  echo "Could not detect your Mac's Wi‑Fi IP. Connect to Wi‑Fi, then run this again."
  exit 1
fi

echo ""
echo "Metro is expected at port ${PORT}."
echo ""
echo "Simulator: keep using 127.0.0.1 (default after rebuild)."
echo ""
echo "Physical iPhone:"
echo "  1. Same Wi‑Fi as this Mac"
echo "  2. Shake device → Configure Bundler (or Dev Settings)"
echo "  3. Set bundler to: ${IP}:${PORT}"
echo ""
echo "Or in Xcode: Edit Scheme → Run → Arguments → Environment Variables:"
echo "  RCT_METRO_HOST = ${IP}"
echo ""
