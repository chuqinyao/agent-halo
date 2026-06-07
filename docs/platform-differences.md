# Platform Differences

## macOS

The app runs as an accessory app, skips the Dock, uses a transparent always-on-top window, and
positions at the current display's top center. Hardware-notch detection is intentionally
conservative: the current release does not claim a notch when the operating system does not expose
a reliable safe-area signal.

## Windows

The same positioning abstraction centers the capsule at the active window display's top edge. The
visual design is a generic top capsule and never simulates a hardware notch. The window skips the
taskbar and uses physical pixels supplied by Tauri for DPI-aware placement.

Windows code and CI configuration exist, but Windows has not been run on the macOS development
host. Work-area avoidance and mixed-DPI behavior require Windows CI and real-device verification.
