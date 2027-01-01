#!/bin/sh
# Builds "mac/build/Skypad Typing.app". macOS may ask for its permissions again after a rebuild.
set -e
cd "$(dirname "$0")"
APP="build/Skypad Typing.app"
rm -rf "$APP" && mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp AppIcon.icns "$APP/Contents/Resources/"
# Apple silicon and Intel in one app, for macOS 13 and later.
for arch in arm64 x86_64; do swiftc -O -target $arch-apple-macos13.0 typing.swift -o build/typing-$arch; done
lipo -create build/typing-arm64 build/typing-x86_64 -o "$APP/Contents/MacOS/SkypadTyping"
rm build/typing-arm64 build/typing-x86_64
cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleIdentifier</key><string>com.skypad.typing</string>
  <key>CFBundleName</key><string>Skypad Typing</string>
  <key>CFBundleExecutable</key><string>SkypadTyping</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSUIElement</key><true/>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>CFBundleShortVersionString</key><string>1.0.0</string>
</dict></plist>
PLIST
codesign --force --sign - "$APP"
"$APP/Contents/MacOS/SkypadTyping" --selftest
echo "Built mac/$APP"

# The disk image for releases: the app next to a shortcut to Applications.
DMG=build/Skypad-Typing-1.0.0-mac.dmg
rm -rf build/dmg "$DMG" && mkdir -p build/dmg
cp -R "$APP" build/dmg/ && ln -s /Applications build/dmg/Applications
hdiutil create -quiet -volname "Skypad Typing" -srcfolder build/dmg -fs HFS+ -format UDZO "$DMG"
rm -rf build/dmg
echo "Built mac/$DMG"
