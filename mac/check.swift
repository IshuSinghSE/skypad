// swift check.swift  - shows whether macOS sees the phone as a controller, then prints what you press.
import Foundation
import GameController
GCController.shouldMonitorBackgroundEvents = true
var seen = Set<ObjectIdentifier>()
let end = Date(timeIntervalSinceNow: 40)
while Date() < end {
    RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.2))
    for c in GCController.controllers() where !seen.contains(ObjectIdentifier(c)) {
        seen.insert(ObjectIdentifier(c))
        print("Controller:", c.vendorName ?? "?", "/", c.productCategory)
        c.extendedGamepad?.valueChangedHandler = { pad, element in
            print(element.localizedName ?? "?", " L", pad.leftThumbstick.xAxis.value, pad.leftThumbstick.yAxis.value,
                  " R", pad.rightThumbstick.xAxis.value, pad.rightThumbstick.yAxis.value,
                  " LT", pad.leftTrigger.value, " RT", pad.rightTrigger.value)
        }
    }
}
if seen.isEmpty { print("macOS does not see a controller.") }
