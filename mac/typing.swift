// Skypad Typing: a menu bar helper that types what the phone's Chat box sends.
// macOS gives the phone to its game controller driver only, so the keyboard half of
// Skypad is read here and re-sent as normal key presses. Typed text is never logged.
import AppKit
import IOKit.hid

let keyboardReport: UInt32 = 2
// HID usage -> macOS key code (US layout), the keys the app can send.
let keyCodes: [UInt8: CGKeyCode] = {
    var map: [UInt8: CGKeyCode] = [:]
    let run: [CGKeyCode] = [0,11,8,2,14,3,5,4,34,38,40,37,46,45,31,35,12,15,1,17,32,9,13,7,16,6, // a-z from 0x04
                            18,19,20,21,23,22,26,28,25,29,                                     // 1-0
                            36,53,51,48,49,27,24,33,30,42,42,41,39,50,43,47,44]                // Return ... /
    for (i, code) in run.enumerated() { map[UInt8(4 + i)] = code }
    return map
}()

struct Stroke: Equatable { let code: CGKeyCode; let shift: Bool; let down: Bool }

/// Turns successive reports [id, modifiers, reserved, six keys] into key presses and releases.
struct Keyboard {
    private var held: [UInt8: Bool] = [:] // usage -> was Shift down when it was pressed
    mutating func read(_ report: [UInt8]) -> [Stroke] {
        guard report.count == 9, report[0] == UInt8(keyboardReport) else { return [] }
        let shift = report[1] & 0x22 != 0, now = Set(report[3...].filter { keyCodes[$0] != nil })
        var strokes: [Stroke] = []
        for (usage, was) in held where !now.contains(usage) {
            strokes.append(Stroke(code: keyCodes[usage]!, shift: was, down: false)); held[usage] = nil
        }
        for usage in now.sorted() where held[usage] == nil {
            strokes.append(Stroke(code: keyCodes[usage]!, shift: shift, down: true)); held[usage] = shift
        }
        return strokes
    }
    mutating func release() -> [Stroke] { read([UInt8(keyboardReport), 0, 0, 0, 0, 0, 0, 0, 0]) }
}

func selfTest() {
    var k = Keyboard()
    func expect(_ got: [Stroke], _ want: [Stroke], _ name: String) {
        if got != want { print("FAIL", name, got); exit(1) }
    }
    expect(k.read([2,0,0,0x04,0,0,0,0,0]), [Stroke(code: 0, shift: false, down: true)], "press a")
    expect(k.read([2,0,0,0x04,0,0,0,0,0]), [], "held a does not repeat")
    expect(k.read([2,0,0,0,0,0,0,0,0]), [Stroke(code: 0, shift: false, down: false)], "release a")
    expect(k.read([2,2,0,0x1E,0,0,0,0,0]), [Stroke(code: 18, shift: true, down: true)], "shift 1 is !")
    expect(k.release(), [Stroke(code: 18, shift: true, down: false)], "release on disconnect")
    expect(k.read([2,0,0,0x28,0,0,0,0,0]), [Stroke(code: 36, shift: false, down: true)], "Return")
    expect(k.read([1,0,0,0x04,0,0,0,0,0]), [], "gamepad report ignored")
    expect(k.read([2,0,0]), [], "short report ignored")
    print("self-test passed")
}
if CommandLine.arguments.contains("--selftest") { selfTest(); exit(0) }

final class Helper: NSObject, NSApplicationDelegate {
    private var keyboard = Keyboard()
    private let manager = IOHIDManagerCreate(kCFAllocatorDefault, IOOptionBits(kIOHIDOptionsTypeNone))
    private var item: NSStatusItem!
    private let state = NSMenuItem(title: "Starting…", action: nil, keyEquivalent: "")
    private var received = 0

    func applicationDidFinishLaunching(_ note: Notification) {
        item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        // The app's own icon, in colour; the symbol is only for a build that has no icon.
        if let icon = Bundle.main.image(forResource: "AppIcon") {
            icon.size = NSSize(width: 20, height: 20)
            item.button?.image = icon
            item.button?.setAccessibilityLabel("Skypad Typing")
        } else { item.button?.title = "⌨︎" }
        let menu = NSMenu()
        menu.addItem(state)
        menu.addItem(NSMenuItem(title: "Quit Skypad Typing", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        item.menu = menu

        // Both prompts are answered by the person, in System Settings.
        let listen = IOHIDRequestAccess(kIOHIDRequestTypeListenEvent)
        let post = CGRequestPostEventAccess()
        log("input monitoring: \(listen), accessibility: \(post)")

        // The phone: the Bluetooth device with the maker ID Android reports that also has a keyboard.
        IOHIDManagerSetDeviceMatching(manager, [kIOHIDVendorIDKey: 0x038F, kIOHIDTransportKey: "Bluetooth",
                                                kIOHIDDeviceUsagePageKey: 1, kIOHIDDeviceUsageKey: 6] as CFDictionary)
        let me = Unmanaged.passUnretained(self).toOpaque()
        IOHIDManagerRegisterInputReportCallback(manager, { context, _, _, _, id, bytes, length in
            guard id == keyboardReport else { return }
            Unmanaged<Helper>.fromOpaque(context!).takeUnretainedValue().handle(Array(UnsafeBufferPointer(start: bytes, count: length)))
        }, me)
        IOHIDManagerRegisterDeviceRemovalCallback(manager, { context, _, _, _ in
            let helper = Unmanaged<Helper>.fromOpaque(context!).takeUnretainedValue()
            helper.send(helper.keyboard.release())
        }, me)
        IOHIDManagerScheduleWithRunLoop(manager, CFRunLoopGetMain(), CFRunLoopMode.commonModes.rawValue)
        let opened = IOHIDManagerOpen(manager, IOOptionBits(kIOHIDOptionsTypeNone))
        let found = (IOHIDManagerCopyDevices(manager) as? Set<IOHIDDevice>)?.count ?? 0
        log("open: \(String(format: "0x%08x", opened)), phones found: \(found)")
        state.title = !listen ? "Allow Input Monitoring, then reopen" : !post ? "Allow Accessibility, then reopen" : "Ready for Chat"
    }

    private func handle(_ report: [UInt8]) {
        received += 1
        if received == 1 { log("first keyboard report arrived") }
        send(keyboard.read(report))
    }

    private func send(_ strokes: [Stroke]) {
        for s in strokes {
            let event = CGEvent(keyboardEventSource: nil, virtualKey: s.code, keyDown: s.down)
            event?.flags = s.shift ? .maskShift : []
            event?.post(tap: .cghidEventTap)
        }
    }

    private func log(_ text: String) { FileHandle.standardError.write(Data("\(text)\n".utf8)) }
}

let app = NSApplication.shared
let helper = Helper()
app.delegate = helper
app.setActivationPolicy(.accessory)
app.run()
