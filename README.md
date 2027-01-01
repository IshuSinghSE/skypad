<div align="center">

<img src="assets/logo.png" alt="Skypad logo" width="120">

# Skypad

**Turn your Android phone into a Bluetooth game controller for your computer.**

No dongle, no Wi-Fi. The phone appears to the computer as a Bluetooth gamepad.

<img src="docs/images/controller.png" alt="The Skypad controller screen" width="800">

</div>

## Features

- **Full gamepad:** two thumbsticks with click, D-pad, A B X Y, both bumpers and triggers, View and Menu.
- **Pair from the app:** turn Bluetooth on, find nearby computers and connect. Skypad reconnects to the last one.
- **Gyro aim:** turn the phone to move the camera.
- **Themes:** gamepad and button styles, including one you design yourself.
- **Your layout:** move and resize buttons, save layouts, and export or import them as a file.
- **Camera control:** separate left/right and up/down speed, and inverted up/down.
- **Comfort:** haptics, Auto-Dim, screen lock and an on-screen button guide.
- **Chat typing:** type on the phone and it appears on the Mac.

## Requirements

| | |
|---|---|
| Phone | Android 9 or later, with Bluetooth HID Device support. Finding nearby computers in the app needs Android 12. |
| Mac | Tested on macOS 27.3.1. Needs a one-time setup. |
| Windows | Not tested. |

## Get started

1. Download the APK from the [latest release](../../releases/latest) and install it on your phone.
2. On a Mac, do the [one-time setup](mac/README.md). It asks you to turn System Integrity Protection off for a short time, so read the steps first.
3. Open Skypad, tap the status pill at the top and choose your computer.

## Build

You need a JDK and the Android SDK with build-tools `36.0.0` and platform `android-35`. There is no Gradle and nothing is downloaded during the build.

```sh
./build.sh          # build/Skypad.apk, signed with a local debug key
sh test/run.sh      # gyro aim tests
adb install -r build/Skypad.apk
```

### Release builds

Put the keystore and a `key.properties` file in `signing/` (ignored by Git):

```properties
storeFile=your-release.keystore
storePassword=...
keyAlias=...
keyPassword=...
```

Then run `./build.sh release`.

A phone that has a debug build installed must uninstall it before installing a release build, which clears its settings. Export your layouts first.

## Project layout

```
assets/    fonts, logo and splash image
docs/      notes and screenshots
mac/       macOS setup and the chat typing helper
res/       Android icons and styles
src/       Android code: Bluetooth HID, pairing, gyro
test/      tests
ui/        the controller screen (HTML, CSS and JavaScript)
build.sh   builds and signs the APK
```

The screen is a WebView. `build.sh` combines the files in `ui/` into one page, and `ui/bridge.js` connects it to the Android code.

## Licenses

Third-party notices are in [THIRD_PARTY_LICENSE.txt](THIRD_PARTY_LICENSE.txt).
