<div align="center">

<img src="docs/images/logo-rounded.png" alt="Skypad logo" width="128">

# Skypad

### Your phone. Your controller.

Turn an Android phone into a Bluetooth game controller for your computer.<br>
No dongle, no cable, no Wi-Fi.

[![Download](https://img.shields.io/badge/Download-APK-0a84ff?style=for-the-badge&logo=android&logoColor=white)](../../releases/latest)
&nbsp;
[![License](https://img.shields.io/badge/License-GPL--3.0-5a3fd6?style=for-the-badge)](LICENSE)

<img src="docs/images/controller.png" alt="The Skypad controller screen" width="820">

</div>

## What is Skypad?

Skypad makes your phone show up on your computer as a Bluetooth gamepad. Open the app, pick your computer and play with on-screen thumbsticks, buttons and triggers.

## Make it look the way you like

| | |
|:---:|:---:|
| <img src="docs/images/theme-neon.png" alt="Neon Grid theme with neon buttons" width="400"> | <img src="docs/images/theme-playstation.png" alt="Nebula theme with PlayStation style buttons" width="400"> |
| Neon Grid with Neon buttons | Nebula with PlayStation buttons |
| <img src="docs/images/themes.png" alt="Theme picker in Settings" width="400"> | <img src="docs/images/about.png" alt="About page" width="400"> |
| Pick a gamepad and button style | Quick tips and a guided tour |

## Features

- **A full gamepad:** two thumbsticks with click, D-pad, A B X Y, bumpers, triggers, View and Menu.
- **Easy connecting:** turn Bluetooth on, pair and connect from inside the app.
- **Gyro aim:** tilt the phone to move the camera, while holding LT or all the time.
- **Themes:** many gamepad and button styles, or design your own.
- **Your layout:** move and resize buttons, keep three layouts, and back them up to a file.
- **Camera control:** separate left/right and up/down speed, and inverted up/down.
- **Comfort:** haptics, floating thumbsticks, Auto-Dim, screen lock and a button guide.
- **Chat typing:** type on your phone and the text appears on your Mac.

## What you need

| | |
|---|---|
| **Phone** | Android 9 or later that supports the Bluetooth HID Device profile. Finding new computers from inside the app needs Android 12 or later. |
| **Mac** | Tested on macOS 27.3.1. Needs a [one-time setup](mac/README.md). |
| **Windows** | Not tested yet. Reports are welcome. |

## Install

1. On your phone, open the [latest release](../../releases/latest) and download the APK.
2. Open the file. If Android asks, allow your browser to install apps.
3. Open Skypad and allow the Bluetooth permissions it asks for.

### On a Mac, set it up once

macOS does not list the phone as a game controller by itself. The [Mac setup guide](mac/README.md) adds it.

> [!WARNING]
> The setup needs System Integrity Protection (a macOS security feature) turned off for a short time. Read the whole guide first, and turn it back on when you finish.

## How to use

1. **Connect.** Tap the status pill at the top and choose your computer. If it is not listed, wait for it under **Nearby**, or pair from the computer's Bluetooth settings.
2. **Play.** Drag a thumbstick to move. Skypad reconnects to your last computer when it can.

| To do this | Do this |
|---|---|
| Click a thumbstick (L3 / R3) | Tap the stick, then touch it again quickly |
| Move or resize buttons | Settings → Controls → Edit Layout |
| Put LT and RT above LB and RB | Settings → Controls → Triggers Above Bumpers |
| Aim by tilting | Settings → Camera → Gyro Aim |
| Change the look | Settings → Themes |
| See what each button does | Settings → Show Guide |
| Replay the tour | Settings → About → Take the tour |

## If something goes wrong

- **Your computer does not show up:** make sure its Bluetooth is on and its Bluetooth settings are open, then tap **Refresh**.
- **Connected, but the game ignores it (Mac):** finish the [Mac setup](mac/README.md). A macOS update can undo it, so run it again.
- **B and X are swapped:** turn on Settings → Controls → Swap B and X.
- **Chat does not type:** start the [typing helper](mac/README.md#chat-typing) on the Mac. It supports US English only.

## Build it yourself

You need a JDK and the Android SDK (build-tools `36.0.0`, platform `android-35`). There is no Gradle, and nothing is downloaded during the build.

```sh
./build.sh          # build/Skypad.apk, signed with a local debug key
sh android/test/run.sh   # tests
adb install -r build/Skypad.apk
```

For a release build, put your keystore and a `key.properties` file in `signing/`, which Git ignores, then run `./build.sh release`.

```properties
storeFile=your-release.keystore
storePassword=...
keyAlias=...
keyPassword=...
```

<details>
<summary>Project layout</summary>

```
android/    the Android app: manifest, resources, Java code and tests
ui/         the controller screen: HTML, CSS, JavaScript, fonts and images
mac/        Mac setup and the chat typing helper
docs/       notes and README images
signing/    your signing keys (ignored by Git)
build.sh    builds and signs the APK
```

The screen is a WebView. `build.sh` joins the files in `ui/` into one page, and `ui/bridge.js` connects it to the Android code.

</details>

## License

Skypad is licensed under the [GNU General Public License v3.0](LICENSE). Third-party parts keep their own licenses, listed in [THIRD_PARTY_LICENSE.txt](THIRD_PARTY_LICENSE.txt).

Xbox, PlayStation, Nintendo and other names and marks belong to their respective owners. Skypad is not affiliated with or endorsed by them.
