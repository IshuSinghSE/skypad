#!/bin/sh
# Builds Skypad.apk with the Android SDK tools only (no Gradle, no downloads).
# The screen is ui/index.html; bridge.js is added to it at build time.
set -e
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
BT="$SDK/build-tools/36.0.0"
JAR="$SDK/platforms/android-35/android.jar"
rm -rf build && mkdir -p build/classes build/dex build/assets
awk '/<\/body>/{while((getline l < "ui/extras.html")>0) print l; print "<script>"; while((getline l < "bridge.js")>0) print l; print "</script>"; print "<script>"; while((getline l < "ui/extras.js")>0) print l; print "</script>"; print "<script>"; while((getline l < "ui/themes.js")>0) print l; print "</script>"} {print}' ui/index.html > build/assets/index.html
cp fonts/*.ttf art/splash.jpg build/assets/
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link build/res.zip -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml -A build/assets
javac -nowarn --release 11 -classpath "$JAR" -d build/classes src/com/skypad/app/*.java
"$BT/d8" --min-api 28 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 build/base.apk build/aligned.apk
[ -f debug.keystore ] || keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias debug -keyalg RSA -validity 10000 -dname CN=Debug
"$BT/apksigner" sign --ks debug.keystore --ks-pass pass:android --out Skypad.apk build/aligned.apk
"$BT/apksigner" verify Skypad.apk && ls -lh Skypad.apk
