# Use Electron + TypeScript + React for the Linux desktop GUI

KeyCraft is a Linux touch-typing tutor whose centerpiece is an animated, color-coded on-screen keyboard with live finger guidance. We chose **Electron + TypeScript + React (Vite)** over native Linux toolkits (GTK4/Libadwaita, Iced) and Tauri so we can build the interactive keyboard UI with standard HTML/CSS/SVG, avoid installing extra system toolchains (Node 22 is already available), and get consistent Wayland keyboard-event handling across distros.

## Considered Options

- **Tauri (Rust + Web UI)**: Produces a smaller binary, but requires adding a Rust toolchain and WebKitGTK dev headers, and WebKitGTK has occasional Wayland quirks.
- **Python + GTK4 / Libadwaita**: Native GNOME look and feel, but requires custom Cairo/GTK drawing for the interactive keyboard and animations.
- **Rust native GUI (GTK4-rs or Iced)**: Pure native binary with no webview, but higher UI implementation effort and requires installing Rust.

## Consequences

- Larger distributable size (AppImage bundles Chromium) and higher idle RAM than a native GTK4/Tauri app, accepted for MVP velocity and UI richness.
- Local persistence uses Electron's main-process IPC (`userData` directory) rather than browser `localStorage`, keeping progress safely on disk outside webview cache clears.
