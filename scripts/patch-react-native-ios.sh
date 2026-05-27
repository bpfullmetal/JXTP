#!/bin/bash
# Patches React Native 0.63 for modern Xcode / Apple Silicon.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RN="$ROOT/node_modules/react-native"

if [ ! -d "$RN" ]; then
  exit 0
fi

GLOG_SCRIPT="$RN/scripts/ios-configure-glog.sh"
if [ -f "$GLOG_SCRIPT" ] && grep -q 'CURRENT_ARCH="armv7"' "$GLOG_SCRIPT"; then
  sed -i '' 's/CURRENT_ARCH="armv7"/CURRENT_ARCH="arm64"/' "$GLOG_SCRIPT"
  sed -i '' 's/CURRENT_ARCH="x86_64"/CURRENT_ARCH="arm64"/' "$GLOG_SCRIPT"
fi

YG_VALUE="$RN/ReactCommon/yoga/yoga/YGValue.h"
if [ -f "$YG_VALUE" ] && grep -q 'operator"" _pt' "$YG_VALUE"; then
  sed -i '' 's/operator"" _pt/operator""_pt/g' "$YG_VALUE"
  sed -i '' 's/operator"" _percent/operator""_percent/g' "$YG_VALUE"
fi

YOGA_CPP="$RN/ReactCommon/yoga/yoga/Yoga.cpp"
if [ -f "$YOGA_CPP" ]; then
  sed -i '' 's/hadOverflow() ||\+/hadOverflow() ||/g' "$YOGA_CPP"
  sed -i '' 's/hadOverflow() |$/hadOverflow() ||/g' "$YOGA_CPP"
fi

PACKAGER_SH="$RN/scripts/packager.sh"
if [ -f "$PACKAGER_SH" ] && ! grep -q 'openssl-legacy-provider' "$PACKAGER_SH"; then
  sed -i '' '/^cd "\$PROJECT_ROOT" || exit/i\
# Node 17+ / OpenSSL 3: Metro on RN 0.63 needs the legacy crypto provider.\
export NODE_OPTIONS="${NODE_OPTIONS:---openssl-legacy-provider}"\
' "$PACKAGER_SH"
fi

# Metro expects AccessibilityInfo.js; RN 0.63 only ships platform-specific files.
A11Y_JS="$RN/Libraries/Components/AccessibilityInfo/AccessibilityInfo.js"
if [ ! -f "$A11Y_JS" ]; then
  cat > "$A11Y_JS" << 'EOF'
'use strict';

const Platform = require('../../Utilities/Platform');

module.exports =
  Platform.OS === 'ios'
    ? require('./AccessibilityInfo.ios')
    : require('./AccessibilityInfo.android');
EOF
fi

# Metro inline-plugin crashes when platform is null (Node 18+/24 + RN 0.63).
INLINE_PLUGIN="$ROOT/node_modules/metro/src/JSTransformer/worker/inline-plugin.js"
if [ -f "$INLINE_PLUGIN" ] && ! grep -q "opts.platform ||" "$INLINE_PLUGIN"; then
  sed -i '' 's/path.replaceWith(t.stringLiteral(opts.platform));/path.replaceWith(t.stringLiteral(opts.platform || "ios"));/' "$INLINE_PLUGIN"
fi
