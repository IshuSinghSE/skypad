#!/bin/sh
# Builds Skypad.apk with the Android SDK tools only (no Gradle, no downloads).
# The screen is ui/index.html; the other files in ui/ are added to it at build time.
#   ./build.sh          build/Skypad.apk, signed with a local debug key
#   ./build.sh release  build/Skypad.apk, signed with the key named in signing/key.properties
set -e
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
BT="$SDK/build-tools/36.0.0"
JAR="$SDK/platforms/android-35/android.jar"
rm -rf build && mkdir -p build/classes build/dex build/assets
awk '/<\/body>/{while((getline l < "ui/extras.html")>0) print l; print "<script>"; while((getline l < "ui/bridge.js")>0) print l; print "</script>"; print "<script>"; while((getline l < "ui/extras.js")>0) print l; print "</script>"; print "<script>"; while((getline l < "ui/themes.js")>0) print l; print "</script>"} {print}' ui/index.html > build/assets/index.html
cp ui/fonts/*.ttf ui/images/* THIRD_PARTY_LICENSE.txt build/assets/   # the notices must ship in the APK
"$BT/aapt2" compile --dir android/res -o build/res.zip
"$BT/aapt2" link build/res.zip -o build/base.apk -I "$JAR" --manifest android/AndroidManifest.xml -A build/assets
javac -nowarn --release 11 -classpath "$JAR" -d build/classes android/src/com/skypad/app/*.java
"$BT/d8" --min-api 28 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 build/base.apk build/aligned.apk
if [ "$1" = release ]; then
  prop() { sed -n "s/^$1=//p" signing/key.properties | tr -d '\r'; }
  [ -f signing/key.properties ] || { echo "signing/key.properties is missing; see README.md" >&2; exit 1; }
  STORE_PASS="$(prop storePassword)" KEY_PASS="$(prop keyPassword)" "$BT/apksigner" sign \
    --ks "signing/$(prop storeFile)" --ks-key-alias "$(prop keyAlias)" \
    --ks-pass env:STORE_PASS --key-pass env:KEY_PASS --out build/Skypad.apk build/aligned.apk
else
  mkdir -p signing
  [ -f signing/debug.keystore ] || keytool -genkeypair -keystore signing/debug.keystore -storepass android -keypass android -alias debug -keyalg RSA -validity 10000 -dname CN=Debug
  "$BT/apksigner" sign --ks signing/debug.keystore --ks-pass pass:android --out build/Skypad.apk build/aligned.apk
fi
"$BT/apksigner" verify build/Skypad.apk && ls -lh build/Skypad.apk
