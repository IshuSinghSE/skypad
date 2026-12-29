#!/bin/sh
# Builds "mac/build/Skypad Typing.app". macOS may ask for its permissions again after a rebuild.
set -e
cd "$(dirname "$0")"
APP="build/Skypad Typing.app"
rm -rf "$APP" && mkdir -p "$APP/Contents/MacOS"
swiftc -O typing.swift -o "$APP/Contents/MacOS/SkypadTyping"
cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleIdentifier</key><string>com.skypad.typing</string>
  <key>CFBundleName</key><string>Skypad Typing</string>
  <key>CFBundleExecutable</key><string>SkypadTyping</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSUIElement</key><true/>
</dict></plist>
PLIST
codesign --force --sign - "$APP"
"$APP/Contents/MacOS/SkypadTyping" --selftest
echo "Built mac/$APP"
