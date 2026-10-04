# FocusUtility - Core Desktop Ergonomic Intervention Prototype

A production-grade, interactive exploratory prototype built with **Tailwind CSS**, **Lucide Icons**, and vanilla JavaScript conforming to the **shadcn/ui Zinc theme** and ergonomic intervention specifications.

## Status: Clean Restoration
The experimental Storyboard & Exporter module has been completely removed per user request:
- Removed Storyboard trigger button from the top simulation rig toolbar.
- Removed full-screen Storyboard modal and sidebar checklist DOM containers.
- Removed external JSZip CDN dependency.
- Removed state registry and multi-format export functions (`generateStandaloneSvg`, `exportMultiBoardSvg`, `exportZipBundle`, etc.).
- Restored clean application state, verified via `compile_applet` and `lint_applet`.

---

## 1. Core Ergonomic Architecture & Features

1. **shadcn/ui Zinc Design System:**
   - Palette: `bg-zinc-950` window canvas, `bg-zinc-900` elevated surfaces, `border-zinc-800` 1px borders, `text-zinc-100` primary text, `text-zinc-400` muted copy, and `text-zinc-500` micro-labels.
   - Typography: Inter system sans-serif paired with `font-mono tabular-nums` (JetBrains Mono) across all timers, segmented duration inputs, volume readouts, and countdown displays.

2. **Desktop Simulation Environment:**
   - Subtle dot-grid dark workspace canvas.
   - Mock Windows/OS Taskbar (`h-12 bg-zinc-900/80 border-t border-zinc-800 backdrop-blur-md`) with Start, active taskbar app pill, OS clock, and system icons.
   - Interactive System Tray Icon:
     - Hover tooltip showing live remaining time.
     - Left-Click: Toggles Main Control Hub visibility.
     - Right-Click: Custom contextual menu with live status, Take Break Now, Pause Timer, Open Settings, and Quit.
   - Simulation Rig (Top Floating Pill): Jump to `00:02`, Simulate `3m AFK`, Reset Timer, and Toggle Hub.

3. **Main Control Hub (Strictly 520 × 440 px):**
   - **Header Bar:** FocusUtility mark, live status pill, minimize/maximize/close actions.
   - **Tab 1: Timer Setup (Default):**
     - 4-Tier Intervention Selector: Ambient, Popup, Timed (Default), Strict.
     - Segmented Work Duration inputs (`[ HH ] : [ MM ]`) with presets and a `< 05m` validation guard.
     - Segmented Break Length inputs (`[ MM ] : [ SS ]`) with dynamic visibility.
   - **Tab 2: Sounds & Alerts:**
     - Start Alert Chime dropdown, volume slider, and instant Web Audio test player.
     - Break Over Chime with test player.
     - Mute Safeguard: Inline amber alert if volume is dragged to 0%.
     - Pre-break heads-up toggle.
   - **Tab 3: Advanced:**
     - Natural Desk Break (AFK awareness) with inactivity stepper.
     - Presentation Shield.
     - System Startup toggle.
   - **Sticky Global Footer:**
     - Preview Break UI, Pause / Resume, and Start Session / Save Changes.

4. **All 4 Intervention Surfaces Active:**
   - **Tier 1 (Ambient):** Tray icon blinks for 2s + 1-second edge breathing screen pulse + subtle chime without popup windows.
   - **Tier 2 (Popup Card - 380 × 220 px):** Centered prompt with rotating ergonomic tip and 300ms input debounce.
   - **Tier 3 (Timed Break - 420 × 280 px [Default]):** Monospace digital countdown, animated progress bar, rotating eye-rest tips, Skip Break (Esc), and cheating detection.
   - **Tier 4 (Strict Overlay):** Fullscreen 80% blackout with backdrop blur, centered countdown, and 3-second Esc hold emergency exit.
