# Skypad to-do

## Other open items
- Windows: not tested.

## Native screen to save memory (decided on 2026-12-29: keep the WebView for now)
Skypad used about 200 MB, measured with `adb shell dumpsys meminfo com.skypad.app`.

- Preferred if revisited: plain native drawing (roughly 30–60 MB, a typical figure, not measured).
  No new downloads or Gradle. Jetpack Compose would be roughly 60–120 MB and needs both.
- Rebuild buttons, sticks, menus and help labels. The Bluetooth code and Mac setup stay the same.
- Worth doing if there is lag, or the phone keeps closing Skypad in the background.

## Vibration from the game (not built)
- Needs a HID output report in the app, and probably a new haptics entry on the Mac (SIP off again). Not checked whether Genshin sends rumble.

## To verify
- Chat keyboard: the Mac ignores the phone's keyboard part, so `mac/typing.swift` (see mac/README.md) types it. Works in Notes and Genshin chat (checked 2026-12-29).
- Splash, tour and Info were checked in Chrome only, not on the phone.
- Gyro aim (added 2026-12-30): direction confirmed right in Genshin.
