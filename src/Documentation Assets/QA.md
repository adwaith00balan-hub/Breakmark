# BreakMark v1.0 — QA Test Report

> **Companion Docs:** Product spec & post-launch success metrics live in [combined.md](combined.md) · Visual tokens in [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md).

---

## Release Scoreboard

| App Version | Build / Commit | Test Date | Platform | Tester |
| :--- | :--- | :--- | :--- | :--- |
| `v1.0.0` | `c93e560` | `2026-11-18` | Windows 10 / 11 (`.exe`) | *(Add name on sign-off)* |

| Total Tests | ✅ PASS | ❌ FAIL | ⏳ PENDING (Manual `.exe`) | Release Verdict |
| :---: | :---: | :---: | :---: | :--- |
| **30** | **6** | **0** | **24** | **⏳ PENDING MANUAL SIGN-OFF** |

**Go / No-Go Ship Rule:**
* **GO (Ready to Ship):** All **P0 (Blocker)** tests are `✅ PASS` and `0` open P0/P1 bugs.
* **NO-GO (Block Release):** Any P0 test is `❌ FAIL` (e.g., broken timer, stuck screen lock, crash).

**Status Key:** `✅ PASS` (actually run & worked) · `❌ FAIL` (tested & broken) · `⏳ PENDING` (waiting for live Windows `.exe` check)
**Priority Key:** `P0` Blocker (must pass) · `P1` Critical daily feature · `P2` Polish & secondary controls

---

## Part 1 — Automated Checks (Already Run)

*Only tests that were actually executed via build tools and automated scripts are marked `✅ PASS`.*

| ID | What Was Tested | Measured Result | Status |
| :--- | :--- | :--- | :---: |
| **AUTO-01** | Production Build (`npm run build`) | Compiled `2,088` modules in `2.21s` with `0` errors | ✅ PASS |
| **AUTO-02** | Lean Local Frontend Bundle | `599.1 kB` total across `19` local files (HTML, CSS, JS, `15` fonts, `1` SVG) | ✅ PASS |
| **AUTO-03** | 100% Offline Privacy | `0` external scripts, fonts, or trackers; strict offline security policy enabled | ✅ PASS |
| **AUTO-04** | Screen Element Connections | All `148/148` interactive controls properly connected (`0` missing links) | ✅ PASS |
| **AUTO-05** | Timer Formatting & Clean Copy | Displays `45:00`, `01:01:01`, and clean `"45m"` / `"14m 20s"` (no `"left"` glitches) | ✅ PASS |
| **AUTO-06** | Corrupted Settings Safety | Broken or extreme saved values safely reset/clamp without crashing the app | ✅ PASS |

---

## Part 2 — Manual Windows `.exe` Test Checklist

> **⚡ Quick Testing Tip (Save 40 Minutes):** Temporarily set **Work = `2m`**, **Break = `20s`**, and **Auto-Pause = `1m`** so you can test the 1-minute heads-up, full break loop, and Coffee Break reset in under 3 minutes. Reset back to `45m / 3m / 3m` when finished.

### A. App Window, Install & Restart
| ID | Priority | What to Test | Expected Experience | Status |
| :--- | :---: | :--- | :--- | :---: |
| **MAN-01** | `P0` | First launch defaults | Opens centered (`520 × 669px`) on Timer tab showing `45:00`, *"Ready to focus"*, Tier 2 (`Popup`), break length hidden. Does not auto-start. | ⏳ PENDING |
| **MAN-02** | `P0` | Close (`✕`) to Tray vs. Quit | With *Minimize to Tray on Close* ON, `✕` hides to tray and keeps counting. With it OFF, `✕` fully exits. Re-launching brings up the existing window (no duplicates). | ⏳ PENDING |
| **MAN-03** | `P1` | Settings survive full restart | Change work time, tier, sound, and add a custom phrase → fully Quit → reopen. Every setting is still saved. | ⏳ PENDING |
| **MAN-04** | `P1` | Laptop display scaling (125% / 150%) | Check main window, tray popup, and break cards at Windows 125%/150% zoom. Nothing clips or looks cut off. | ⏳ PENDING |

### B. Timer & Controls (Tab 1)
| ID | Priority | What to Test | Expected Experience | Status |
| :--- | :---: | :--- | :--- | :---: |
| **MAN-05** | `P0` | Start, Pause, Resume & Stop | Clock counts down smoothly; status pill updates cleanly (*Focus time left* → *Paused* → *Ready to focus*); Stop resets to full time. | ⏳ PENDING |
| **MAN-06** | `P1` | Presets & `00:00` error guard | Preset chips fill inputs immediately. Setting Work to `00:00` shows a red warning and disables *Start Session*. | ⏳ PENDING |
| **MAN-07** | `P1` | Dynamic controls by tier | Choosing *Ambient* or *Popup* hides Break Duration and dims End Sound; choosing *Timed* or *Strict* shows both again. | ⏳ PENDING |
| **MAN-08** | `P2` | Spacebar quick shortcut | Pressing Space toggles Start/Pause when idle on the window, but does nothing while typing in inputs or when a popup is open. | ⏳ PENDING |

### C. Sounds, Custom Phrases & Preview (Tab 2 & Footer)
| ID | Priority | What to Test | Expected Experience | Status |
| :--- | :---: | :--- | :--- | :---: |
| **MAN-09** | `P1` | Chimes, volume & mute alert | All 6 sounds play at slider volume (`70%` default). Dragging End Sound to `0%` shows the amber *"Sound muted"* warning. | ⏳ PENDING |
| **MAN-10** | `P1` | Custom phrases (add, edit, delete) | Input box expands from 1 line to 2 lines when typing a long tip, collapses on add, supports up to 8 phrases, opens Edit popup on click, deletes via `×`. | ⏳ PENDING |
| **MAN-11** | `P1` | 1-minute Pre-Break Heads-up | At `01:00` remaining, notification warns *"Break incoming in 1 minute"*, hero pill turns red (*"About to End"*), and tray icon shows red dot. | ⏳ PENDING |
| **MAN-12** | `P0` | Preview Break restores exact state | Click *Preview Break* while Stopped, Running, and Paused. Closing the preview always returns the timer to its exact prior state. | ⏳ PENDING |

### D. Break Modes (Tiers 1–4)
| ID | Priority | What to Test | Expected Experience | Status |
| :--- | :---: | :--- | :--- | :---: |
| **MAN-13** | `P0` | Tier 1 — Ambient Edge Glow | Plays chime + 1.8s amber glow around screen edges while you type in another app. Never steals focus or blocks clicks. | ⏳ PENDING |
| **MAN-14** | `P0` | Tier 2 — Simple Popup | *Got It* button stays locked for `0.3s` (prevents accidental dismissal while typing), then clicks cleanly; auto-closes after `60s` if ignored. | ⏳ PENDING |
| **MAN-15** | `P0` | Tier 3 — Timed Break & Eye-Rest Nudge | Wait `1s`, then wiggle mouse or type a letter: tip swaps to **white Eye icon + *"Rest your eyes"*** with **zero height jump**, and progress bar pulses **amber (`#feb635`)**. Stop for `1.5s` and it reverts cleanly. *Skip Break (Esc)* exits; `00:00` plays end chime and closes. | ⏳ PENDING |
| **MAN-16** | `P0` | Tier 4 — Strict Lockout, Eye-Rest Nudge & 10s Exit | All monitors dim, `Alt+F4` is blocked. Pressing/holding `Esc` swaps the title to **white Eye icon + *"Rest your eyes"*** with **zero height jump**, turns the card red, and at `10s` unlocks all screens and pauses timer for `10m`. | ⏳ PENDING |

### E. Coffee Break (AFK) & Windows OS Notifications
*All notifications below must appear as **standard Windows bottom-right notifications only** — zero floating in-app popups. They are **intentionally silent by default** in code (overriding Windows' default "Sound: ON" setting) to keep BreakMark calm and non-intrusive alongside its custom break chimes.*

| ID | Priority | What to Test | Expected Experience | Status |
| :--- | :---: | :--- | :--- | :---: |
| **MAN-17** | `P0` | Step away → auto-pause | Stay idle past the Auto-Pause time (`1m`). Session pauses and Windows shows *"Inactivity detected... Session auto-paused."* | ⏳ PENDING |
| **MAN-18** | `P0` | Stay away $\ge$ break length | Remain away longer than your Break Duration. Timer resets to full focus time and Windows shows *"Natural break completed. Focus timer has been reset."* | ⏳ PENDING |
| **MAN-19** | `P0` | Return to PC (or click Footer Resume) | Move mouse, press a key, or click `[ Resume ]`. Timer auto-starts fresh and Windows shows *"Welcome back! Natural break credited — focus timer reset and started."* (Short absence resumes where paused.) | ⏳ PENDING |
| **MAN-20** | `P1` | Timed pause auto-resume | Pause from tray (`30m` / `1h` / `Until Tomorrow`). When time is up, session resumes automatically with a Windows notification only. | ⏳ PENDING |

### F. Tray, Hardware Resilience & Footprint
| ID | Priority | What to Test | Expected Experience | Status |
| :--- | :---: | :--- | :--- | :---: |
| **MAN-21** | `P1` | Tray icons, copy & popup placement | All 4 tray icons look sharp; tooltip & menu read cleanly (`"Break in 45m"`, `"Ready (45m)"`); right-click menu sits cleanly above taskbar and closes on outside click. | ⏳ PENDING |
| **MAN-22** | `P0` | Sleep/wake & 2nd monitor hot-plug | Closing laptop lid (`> 2m`) wakes into a clean fresh session with no frozen overlay. Plugging/unplugging a 2nd monitor mid-break updates screen dimming automatically. | ⏳ PENDING |
| **MAN-23** | `P1` | Size, RAM, CPU & Windows notifications | Installer `< 15 MB`; minimized RAM `< 40 MB`, CPU `< 0.5%` in Task Manager; Windows allows BreakMark notifications cleanly. | ⏳ PENDING |
| **MAN-24** | `P2` | Optional controls & clean links | Media auto-pause works on Tier 4; Launch at Startup registers in Windows; GitHub repo, Adwaith portfolio, MIT License & Send Feedback open cleanly in browser/modal. | ⏳ PENDING |

---

## Part 3 — Pre-Release Audit Fixes (Already Applied)

| Fix | What Was Fixed | Status |
| :--- | :--- | :---: |
| **FIX-01** | Added Windows OS notification when a timed tray pause ends and auto-resumes. | ✅ Fixed |
| **FIX-02** | Stopped in-app floating toast from showing on Windows-only background notifications. | ✅ Fixed |
| **FIX-03** | Clicking Footer `[ Resume ]` while away now honors the Coffee Break reset + two-stage Windows notifications. | ✅ Fixed |
| **FIX-04** | Removed duplicate tray status text overwrite so the Lucide icon pill never flickers. | ✅ Fixed |
| **FIX-05** | Completed Tier 3 Eye-Rest Cheating Reminder (Lucide Eye icon + *"Rest your eyes"* + `#feb635` amber pulse). | ✅ Fixed |
| **FIX-06** | Deleted dead developer simulation files and unused timer speed multipliers. | ✅ Fixed |
| **FIX-07** | Fixed duplicate `"left"` wording in tooltips and tray menus (`"Break in 45m"`, `"Ready (45m)"`). | ✅ Fixed |
| **FIX-08** | Cleaned up duplicates and outdated specs in [combined.md](combined.md). | ✅ Fixed |
| **FIX-09** | Restored 3.6s red `< 60s` pulse (`edgeGlowWarningPulse`, `borderDangerPulse`, `.about-to-end::after`) when visible, paused under `body.is-window-hidden`. | ✅ Fixed |
| **FIX-10** | Silenced low-priority in-app floating toasts in `src/core/toast.js`; only `nativeOnly` / `osNotify` fire Windows OS notifications. | ✅ Fixed |
| **FIX-11** | Moved `#resetStatusFeedback` onto `<body>` (`z-index: 9999`, `bottom-[104px]`) as a fixed, unscrollable dark pill above the footer. | ✅ Fixed |
| **FIX-12** | Added `preload_tray_popup` on tray hover (`TrayIconEvent::Enter`) with `tray_reveal_requested` guard, 30s auto-destroy buffer, and `is-tray-popup` early-hide in `index.html`. | ✅ Fixed |
| **FIX-13** | Configured `tauri-plugin-updater` + `tauri-plugin-process`, signing keys (GitHub Secrets + `tauri.conf.json` pubkey), `release.yml`, **Check for updates** checkbox (`#toggleCheckUpdates`, ON by default), and `#modalUpdateAvailable` JS `check()` / `downloadAndInstall()` / `relaunch()` flow in `src/core/updater.js`. | ✅ Fixed |

---

## Part 4 — New Issues Found During Manual Testing

*Log any `❌ FAIL` rows discovered while running Part 2 here:*

| Bug # | Related Test ID | What Went Wrong | Severity (`P0`–`P2`) | Status |
| :--- | :--- | :--- | :---: | :--- |
| — | — | *None logged yet* | — | — |
