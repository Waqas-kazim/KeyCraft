# KeyCraft

An offline-first Linux desktop touch-typing tutor teaching US QWERTY through a structured 11-Lesson **Curriculum**.

See [GLOSSARY.md](./GLOSSARY.md) for canonical domain terminology and [docs/adr/0001-electron-desktop-stack.md](./docs/adr/0001-electron-desktop-stack.md) for the desktop stack decision.

## Features (MVP v1)

- **11-Lesson US QWERTY Curriculum**: Home row → Top row → Bottom row → Lowercase review → Left/Right Capitals (opposite-hand Shift) → Basic punctuation → Real-world sentences (36 Drills total).
- **Stop-on-Error Typing Engine**: Blocking cursor on wrong keystrokes, bare modifiers ignored, opposite-hand Shift highlighting, continuous first-to-last keypress timer, standard 5-char WPM, keystroke accuracy, and **Weak Keys** tracking.
- **Sticky Mastery & Local Persistence**: Soft-gated progression (≥ 92% accuracy, ≥ 15 WPM) stored in a versioned JSON file with atomic writes in Electron `userData`.
- **Interactive On-Screen Keyboard**: Color-coded **Finger Zones**, live next-key & opposite-hand Shift highlights, and show/hide toggle.
- **Dark Theme & Web Audio Feedback**: High-contrast dark UI with toggleable synthesized key/error sounds.

## Scripts

```bash
npm install          # Install dependencies
npm run dev          # Launch KeyCraft in Electron dev mode
npm test             # Run Vitest unit tests
npm run build        # Type-check and build renderer + Electron main process
npm run dist:appimage # Build portable Linux AppImage in release/
```
