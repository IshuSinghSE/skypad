# Make the Skypad phone a controller on this Mac

Worked on macOS 27.3.1, and still worked after turning SIP back on. While SIP is off, admin software can change protected parts of macOS,
so turn it back on as soon as you are done.

## Recommended: one command

Nothing to install first. The script uses only tools that come with macOS.

1. Shut down. Hold the power button until "Loading startup options". Options > Continue.
2. Menu Utilities > Terminal: `csrutil disable`, then `reboot`.
3. Open Terminal, paste this and enter your password:

```sh
curl -fsSL https://raw.githubusercontent.com/IshuSinghSE/skypad/12537529034471121faa45955c90cc98e0a635a5/mac/install.sh | sudo bash
```

4. Open Skypad on the phone, connect it, and check the buttons and both sticks in your game.
5. Shut down, return to Recovery, `csrutil enable`, restart. Check with `csrutil status`.

To remove Skypad again, with SIP off:

```sh
curl -fsSL https://raw.githubusercontent.com/IshuSinghSE/skypad/12537529034471121faa45955c90cc98e0a635a5/mac/install.sh | sudo bash -s -- --undo
```

This runs a script from the internet with administrator rights. To read it first, download it, look through it, then run it:

```sh
curl -fsSLO https://raw.githubusercontent.com/IshuSinghSE/skypad/12537529034471121faa45955c90cc98e0a635a5/mac/install.sh
less install.sh
sudo bash install.sh
```

A macOS update may replace the list; repeat the steps if the controller disappears.

<!-- The commands above are pinned to one commit. After changing install.sh, put the new commit hash in all three. -->

## Manual: from the repository

This needs Apple's command line tools (`xcode-select --install`), which include Git, Python and Swift.

```sh
git clone https://github.com/IshuSinghSE/skypad.git
cd skypad
```

With SIP off (steps 1 and 2 above):

1. `sudo /usr/bin/python3 mac/install.py`
2. Open Skypad on the phone, connect it, then `swift mac/check.swift` and press every button and move both sticks.
3. Not working and not worth fixing: `sudo /usr/bin/python3 mac/install.py --undo`
4. Turn SIP back on (step 5 above).

## Chat typing

macOS gives the phone to the game controller driver only, so Chat needs a small menu bar helper.

1. Download **Skypad-Typing-1.0.0-mac.dmg** from the [latest release](../../../releases/latest), open it and drag **Skypad Typing** onto Applications.
2. Open it. The app is not notarized by Apple, so macOS blocks it the first time: go to System Settings > Privacy & Security and choose **Open Anyway**.
3. In System Settings > Privacy & Security, allow **Skypad Typing** under Input Monitoring and Accessibility. On macOS 27.3, add it under **System & App Protection Override** instead of Accessibility.
4. Quit it from the Skypad icon in the menu bar and open it again.

To build it yourself instead, run `mac/build-typing.sh`.

Keep it running while you chat. It does not save or log what you type. No SIP change is needed.
