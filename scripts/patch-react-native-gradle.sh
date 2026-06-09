#!/usr/bin/env bash
# Gradle 9 removed JvmVendorSpec.IBM_SEMERU; RN's bundled gradle-plugin still
# pins foojay-resolver-convention 0.5.0 which references it. Bump to 1.0.0+.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$ROOT/node_modules/@react-native/gradle-plugin/settings.gradle.kts"

if [[ ! -f "$TARGET" ]]; then
  exit 0
fi

if grep -q 'foojay-resolver-convention").version("1.0.0")' "$TARGET"; then
  exit 0
fi

sed -i '' 's/foojay-resolver-convention").version("0.5.0")/foojay-resolver-convention").version("1.0.0")/g' "$TARGET"
echo "patched @react-native/gradle-plugin foojay-resolver-convention -> 1.0.0"
