# Make the Skypad phone a controller on this Mac

Worked on macOS 27.3.1, and still worked after turning SIP back on. While SIP is off, admin software can change protected parts of macOS,
so turn it back on as soon as you are done.

1. Shut down. Hold the power button until "Loading startup options". Options > Continue.
2. Menu Utilities > Terminal: `csrutil disable`, confirm, then `reboot`.
3. `sudo /usr/bin/python3 ~/Code/devindays/skypad-android/mac/install.py`
4. Open Skypad on the phone, connect it, then `swift ~/Code/devindays/skypad-android/mac/check.swift`
   Press every button and move both sticks.
5. Not working and not worth fixing: `sudo /usr/bin/python3 ~/Code/devindays/skypad-android/mac/install.py --undo`
6. Shut down, return to Recovery, `csrutil enable`, restart. Check with `csrutil status`.

A macOS update may replace the list; repeat the steps if the controller disappears.
