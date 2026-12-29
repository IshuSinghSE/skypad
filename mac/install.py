#!/usr/bin/env python3
"""Add the Skypad phone to Apple's game controller list, or undo it.

  sudo /usr/bin/python3 install.py             add (needs SIP off)
  sudo /usr/bin/python3 install.py --undo      put the original back (needs SIP off)
  /usr/bin/python3 install.py --bundle COPY    try it on a copy of the bundle
"""
import argparse, glob, os, plistlib, shutil, subprocess, sys

ASSETS = "/System/Library/AssetsV2"
NAME = "GameControllers-Custom.bundle"
TEMPLATE = "Personalities/Razer/KishiV2/Default.plist"   # a full gamepad Apple already ships
OURS = "Personalities/Skypad/Phone.plist"
IDENT = "com.skypad.phone"
VENDOR, PRODUCT = 0x038F, 0                               # what this Mac reports for the phone
HERE = os.path.dirname(os.path.abspath(__file__))

# Report layout of the Skypad app. Buttons: index = bit number. Axes are numbered in
# HID usage order: 0 X, 1 Y, 2 Z, 3 Rx (LT), 4 Ry (RT), 5 Rz.
BUTTONS = {"button.a": 0, "button.b": 1, "button.x": 3, "button.y": 4, "button.l1": 6,
           "button.r1": 7, "button.options": 10, "button.menu": 11,
           "thumbstick.left.button": 13, "thumbstick.right.button": 14}
AXES = {"thumbstick.left.x": 0, "thumbstick.left.y": 1, "thumbstick.right.x": 2,
        "thumbstick.right.y": 5, "button.l2": 3, "button.r2": 4}

def bundles():
    found = glob.glob(ASSETS + "/*/*/AssetData/" + NAME)
    found += glob.glob(ASSETS + "/PreinstalledAssetsV2/*/*/*/AssetData/" + NAME)
    return found

def personality(bundle):
    with open(os.path.join(bundle, TEMPLATE), "rb") as f:
        p = plistlib.load(f)
    model = p["Model"]
    model["ProductName"] = "Skypad"
    model["ProductCategory"] = "Xbox One"
    model.pop("FormFitting", None)
    for e in model["Driver"]["Elements"]:
        i = e["Identifier"]
        if i in BUTTONS:
            e["Predicate"] = "UsageType == 1 AND UsageTypeIndex == %d" % BUTTONS[i]
        elif i in AXES:
            e["Predicate"] = "UsageType == 2 AND UsageTypeIndex == %d" % AXES[i]
    return plistlib.dumps(p)

def write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path + ".new", "wb") as f:
        f.write(data)
    os.chmod(path + ".new", 0o644)
    os.replace(path + ".new", path)

def backup_of(bundle):
    return os.path.join(HERE, "backup", bundle.strip("/").replace("/", "_") + ".Info.plist")

def install(bundle):
    info = os.path.join(bundle, "Info.plist")
    with open(info, "rb") as f:
        raw = f.read()
    plist = plistlib.loads(raw)
    others = [d for d in plist["Devices"] if d.get("Identifier") != IDENT]
    if len(others) == len(plist["Devices"]):          # untouched original: keep it
        write(backup_of(bundle), raw)
    data = personality(bundle)
    others.append({"Identifier": IDENT, "CompatibilityVersion": "10.1.36",
                   "IOPropertyMatch": {"VendorID": VENDOR, "ProductID": PRODUCT, "VersionNumber": 0},
                   "Personalities": [OURS]})
    plist["Devices"] = others
    write(os.path.join(bundle, OURS), data)
    write(info, plistlib.dumps(plist))
    print("Added Skypad to", bundle)

def undo(bundle):
    saved = backup_of(bundle)
    if not os.path.exists(saved):
        print("No backup for", bundle, "- nothing changed"); return
    with open(saved, "rb") as f:
        write(os.path.join(bundle, "Info.plist"), f.read())
    shutil.rmtree(os.path.join(bundle, os.path.dirname(OURS)), ignore_errors=True)
    print("Restored the original in", bundle)

ap = argparse.ArgumentParser()
ap.add_argument("--undo", action="store_true")
ap.add_argument("--bundle", help="work on this copy instead of the system one")
a = ap.parse_args()
targets = [a.bundle] if a.bundle else bundles()
if not targets:
    sys.exit("Apple's controller list was not found.")
if not a.bundle:
    if os.geteuid() != 0:
        sys.exit("Run it with sudo.")
    if "disabled" not in subprocess.run(["csrutil", "status"], capture_output=True, text=True).stdout:
        sys.exit("System Integrity Protection is still on, so nothing was changed.")
for t in targets:
    (undo if a.undo else install)(t)
if not a.bundle:
    subprocess.run(["launchctl", "kickstart", "-k", "system/com.apple.GameController.gamecontrollerd"])
