# Make the Skypad phone a controller on this Mac

Worked on macOS 27.3.1, and still worked after turning SIP back on. While SIP is off, admin software can change protected parts of macOS,
so turn it back on as soon as you are done.

Before you start, install the command line tools (`xcode-select --install`), download this repository, and in Terminal go to its folder:

```sh
git clone https://github.com/IshuSinghSE/skypad.git
cd skypad
```

1. Shut down. Hold the power button until "Loading startup options". Options > Continue.
2. Menu Utilities > Terminal: `csrutil disable`, confirm, then `reboot`.
3. `sudo /usr/bin/python3 mac/install.py`
4. Open Skypad on the phone, connect it, then `swift mac/check.swift`
   Press every button and move both sticks.
5. Not working and not worth fixing: `sudo /usr/bin/python3 mac/install.py --undo`
6. Shut down, return to Recovery, `csrutil enable`, restart. Check with `csrutil status`.

A macOS update may replace the list; repeat the steps if the controller disappears.

## Chat typing

macOS gives the phone to the game controller driver only, so Chat needs a small menu bar helper.

1. Download **Skypad-Typing-1.0.0-mac.dmg** from the [latest release](../../../releases/latest), open it and drag **Skypad Typing** onto Applications.
2. Open it. The app is not notarized by Apple, so macOS blocks it the first time: go to System Settings > Privacy & Security and choose **Open Anyway**.
3. In System Settings > Privacy & Security, allow **Skypad Typing** under Input Monitoring and Accessibility. On macOS 27.3, add it under **System & App Protection Override** instead of Accessibility.
4. Quit it from the Skypad icon in the menu bar and open it again.

To build it yourself instead, run `mac/build-typing.sh`.

Keep it running while you chat. It does not save or log what you type. No SIP change is needed.
