#!/bin/bash
# Copy splash assets from app/images into the iOS asset catalog used at launch.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/app/images"
DST="$ROOT/ios/templateReactNative/splash.xcassets/Splash.imageset"

for file in Splash.png Splash-568h@2x.png Splash@3x.png; do
  if [ ! -f "$SRC/$file" ]; then
    echo "Missing $SRC/$file"
    exit 1
  fi
  cp "$SRC/$file" "$DST/$file"
done

echo "Synced splash images to $DST"
