#!/bin/bash
# Add the Skypad phone to Apple's game controller list, or undo it.
# Uses only tools that come with macOS. It does what install.py does.
#
#   sudo bash install.sh              add (needs SIP off)
#   sudo bash install.sh --undo       remove Skypad again (needs SIP off)
#   bash install.sh --bundle COPY     try it on a copy of the bundle
#
# Everything is inside main(), so a download that stops halfway runs nothing.
set -euo pipefail

main() {
  local assets=/System/Library/AssetsV2 name=GameControllers-Custom.bundle
  local undo=0 copy="" targets bundle

  while [ $# -gt 0 ]; do
    case "$1" in
      --undo) undo=1 ;;
      --bundle) copy="${2:?--bundle needs a folder}"; shift ;;
      *) fail "Unknown option: $1" ;;
    esac
    shift
  done

  if [ -n "$copy" ]; then
    targets="$copy"
  else
    if csrutil status | grep -q "status: enabled"; then
      fail "System Integrity Protection is still on, so nothing was changed.

  1. Shut down. Hold the power button until \"Loading startup options\". Choose Options, then Continue.
  2. In the menu bar choose Utilities > Terminal, type: csrutil disable
  3. Type: reboot
  4. Run this command again."
    fi
    [ "$(id -u)" -eq 0 ] || fail "Run it with sudo."
    targets=$(find "$assets" -maxdepth 7 -type d -name "$name" 2>/dev/null || true)
  fi
  [ -n "$targets" ] || fail "Apple's controller list was not found."

  while IFS= read -r bundle; do
    if [ "$undo" -eq 1 ]; then remove "$bundle"; else add "$bundle"; fi
  done <<< "$targets"

  if [ -z "$copy" ]; then
    launchctl kickstart -k system/com.apple.GameController.gamecontrollerd || echo "Restart your Mac to finish."
    echo
    echo "Done. Turn System Integrity Protection back on: in Recovery, run: csrutil enable"
  fi
}

fail() { echo "$1" >&2; exit 1; }
pb() { /usr/libexec/PlistBuddy -c "$1" "$2"; }

# Report layout of the Skypad app: "1 n" is button bit n, "2 n" is axis n (HID usage order).
usage_of() {
  case "$1" in
    button.a) echo "1 0" ;;  button.b) echo "1 1" ;;  button.x) echo "1 3" ;;  button.y) echo "1 4" ;;
    button.l1) echo "1 6" ;; button.r1) echo "1 7" ;; button.options) echo "1 10" ;; button.menu) echo "1 11" ;;
    thumbstick.left.button) echo "1 13" ;; thumbstick.right.button) echo "1 14" ;;
    thumbstick.left.x) echo "2 0" ;;  thumbstick.left.y) echo "2 1" ;;
    thumbstick.right.x) echo "2 2" ;; thumbstick.right.y) echo "2 5" ;;
    button.l2) echo "2 3" ;;          button.r2) echo "2 4" ;;
  esac
}

# Takes any earlier Skypad entry out of the device list in the file.
drop_entry() {
  local file="$1" i=0 id
  while pb "Print :Devices:$i" "$file" >/dev/null 2>&1; do
    id=$(pb "Print :Devices:$i:Identifier" "$file" 2>/dev/null || true)
    if [ "$id" = com.skypad.phone ]; then pb "Delete :Devices:$i" "$file"; else i=$((i + 1)); fi
  done
}

# Puts a finished file in place in one step.
replace() { plutil -lint -s "$1" && chmod 644 "$1" && mv -f "$1" "$2"; }

add() {
  local bundle="$1" info="$1/Info.plist" ours=Personalities/Skypad/Phone.plist
  # A full gamepad Apple already ships.
  local template="$1/Personalities/Razer/KishiV2/Default.plist"
  [ -f "$template" ] && [ -f "$info" ] || fail "This version of macOS is not supported: $bundle"

  # Our description of the phone: the template with Skypad's buttons and axes.
  mkdir -p "$bundle/Personalities/Skypad"
  local new="$bundle/$ours.new" i=0 id usage predicate
  cp "$template" "$new"
  pb "Set :Model:ProductName Skypad" "$new"
  pb "Set :Model:ProductCategory Xbox One" "$new"
  pb "Delete :Model:FormFitting" "$new" >/dev/null 2>&1 || true
  while pb "Print :Model:Driver:Elements:$i" "$new" >/dev/null 2>&1; do
    id=$(pb "Print :Model:Driver:Elements:$i:Identifier" "$new")
    usage=$(usage_of "$id")
    if [ -n "$usage" ]; then
      predicate="UsageType == ${usage% *} AND UsageTypeIndex == ${usage#* }"
      pb "Set :Model:Driver:Elements:$i:Predicate $predicate" "$new" 2>/dev/null ||
        pb "Add :Model:Driver:Elements:$i:Predicate string $predicate" "$new"
    fi
    i=$((i + 1))
  done
  replace "$new" "$bundle/$ours"

  # Add the phone to the device list.
  cp "$info" "$info.new"
  drop_entry "$info.new"
  local n=0
  while pb "Print :Devices:$n" "$info.new" >/dev/null 2>&1; do n=$((n + 1)); done
  local d=":Devices:$n"
  pb "Add $d dict" "$info.new"
  pb "Add $d:Identifier string com.skypad.phone" "$info.new"
  pb "Add $d:CompatibilityVersion string 10.1.36" "$info.new"
  pb "Add $d:IOPropertyMatch dict" "$info.new"
  pb "Add $d:IOPropertyMatch:VendorID integer 911" "$info.new"   # 0x038F, what a Mac reports for the phone
  pb "Add $d:IOPropertyMatch:ProductID integer 0" "$info.new"
  pb "Add $d:IOPropertyMatch:VersionNumber integer 0" "$info.new"
  pb "Add $d:Personalities array" "$info.new"
  pb "Add $d:Personalities:0 string $ours" "$info.new"
  replace "$info.new" "$info"
  echo "Added Skypad to $bundle"
}

remove() {
  local bundle="$1" info="$1/Info.plist"
  cp "$info" "$info.new"
  drop_entry "$info.new"
  replace "$info.new" "$info"
  rm -rf "$bundle/Personalities/Skypad"
  echo "Removed Skypad from $bundle"
}

main "$@"
