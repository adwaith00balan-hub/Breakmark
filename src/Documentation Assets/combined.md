# Big Stretch Reminder

### 1. Overview & Architecture

- **Platform:** Native Windows Utility (runs from the System Tray).
- **Core Value:** Low-resource, straightforward interval reminder that respects system idle time.
- **Key Layout Pattern:** Five-tab configuration architecture (`Timer`, `Display`, `Message`, `Sound`, `Advanced`).

### 2. Tab-by-Tab UX Breakdown

#### Tab 1: Timer (Core Engine)

- **Direct Value First:** Opens directly into the timer setup; avoids burying primary functionality behind deep settings menus.
- **Input Formatting:** Uses explicit `HH:MM:SS` input masks, eliminating ambiguity between minutes and hours.
- **State Visibility:** Displays active countdown context (e.g., *"Next break in 18m"*), providing clear, real-time system feedback.
- **Global Action:** Houses a persistent **Preview Reminder** button to test the visual output immediately from any tab without waiting for a full timer cycle.

#### Tab 2: Display & Escalation

- **Visual Tiers:**
    - *Taskbar Flash:* Non-disruptive, ambient icon nudge for high-concentration flow states.
    - *Notification / Toast:* Standard OS-level passive notification.
    - *Pop-Up Window:* Centered modal card requiring manual acknowledgment (e.g., an `OK` button).
    - *Timed Break:* A strict countdown progress bar (0% to 100%) that runs for the full duration of the break (e.g., 5 minutes) with optional skip or postpone actions.
- **Escalation Engine:** Automatically ramps up visual prominence to an intrusive modal if consecutive breaks are dismissed, ignored, or not taken.

#### Tab 3: Message & Context

- **Structured Modes:** Radio selections between *Break Messages*, *Motivational Quotes*, or *Custom User Copy*.
- **Zero-Effort Presets:** Pre-loaded with default ergonomic prompts, removing mandatory writing effort for the user.
- **Content Management:** Inline options to edit, add, or delete custom text entries.

#### Tab 4: Sound & Auditory Cues

- **Feedback Loop:** Inline volume sliders paired with an instant **Test Play** action.
- **Dual-Boundary Chimes:** Plays independent audio cues at both the start and the conclusion of a timed break, supporting true eyes-off resting without having to watch the display.

#### Tab 5: Advanced (System Awareness & Rules)

- **Input Activity Tracking:** Uses OS-level idle hooks (`GetLastInputInfo`) tracking keyboard and mouse inactivity rather than hardware camera sensors.
- **Natural Break Detection:** Resets or pauses the active timer automatically if the user walks away for longer than the minimum break threshold.
- **Focus Guardrails:** Suppresses reminders when full-screen applications or presentations are actively running.

### 3. Key UX Strengths to Adopt

- **Global Preview Button:** Letting users preview the result of their settings changes right away saves significant setup and testing time.
- **Dual-Boundary Sound Chimes:** Audio alerts at both the beginning and conclusion of a break allow complete screen disengagement.
- **Natural Idle Reset:** Recognizing natural desk absences prevents the frustration of receiving a break prompt immediately after sitting down.
- **Clean Information Architecture:** The five-tab structure maps cleanly to core functional tasks without nested navigation friction.

### 4. UX Failures & Gaps (Personal Audit Insights)

- **Ambiguous System Terminology:** Phrases like *"while you are away"* create user uncertainty regarding tracking methods. Labeling must explicitly state input-idle conditions (e.g., *"When system is idle for X minutes"*).
- **Settings Overload (Advanced Tab):** A dense cluster of uncurated, negative-framed checkboxes (*"skip..."*, *"disable..."*, *"wait..."*) causes visual clutter and configuration fatigue.
- **Divergent Enforcement Needs:**
    - *The Minimalist (Core Need):* A simple, centered pop-up with an `OK` button is often sufficient to trigger mental awareness and break hyper-focus without forcing an intrusive countdown.
    - *The Structured User:* Requires an active progress bar with strict duration tracking and structured `Skip` / `Postpone` controls.
- **Missing Transitional Nudge:** Lacks a subtle 60-second ambient pre-warning before firing an interruption, causing abrupt pop-ups to cut into active typing or precision design work.

# BreakMark — Product Requirements Document (PRD v1.0)

*Last Synced: BreakMark v1.0 Release — aligned with production codebase and [QA.md](QA.md).*

# Competitive Audit

[Big Stretch Reminder](Big%20Stretch%20Reminder%203e84457121ca80c98c03e564614dec2f.md)

[Stretchly Audit ](Stretchly%20Audit%203e84457121ca80809198fe5c92b96387.md)

### Stretchly vs. Big Stretch: High-Level Comparison

| Dimension | Big Stretch Reminder | Stretchly |
| --- | --- | --- |
| **Tech & Footprint** | Native Win32/C# utility (~2 MB installer, virtually zero RAM/disk impact). | Electron web-wrapper (~100 MB installer, ~500 MB disk, heavy RAM). |
| **First-Run Experience** | Opens the main window immediately upon launch. | Silent background start into tray; zero visual confirmation. |
| **Navigation Hierarchy** | **Primary:** Opens straight into `Timer` settings. | **Flawed:** Opens into `Settings` (general toggles); timer intervals are hidden in Tab 2 (`Schedule`). |
| **Input Mechanism** | Precise manual text masks (`HH:MM:SS`). | Step-based sliders (sacrifices granular minute-by-minute control). |
| **Ergonomic Model** | Single unified break interval. | Dual-tempo split (Mini vs. Long breaks). |
| **Visual Aesthetics** | Outdated Windows 98/XP dialog design. | Clean, modern typography with themes and dark/light modes. |

# Competitive Audit: Key Takeaways & Decisions

| **Area** | **Big Stretch** | **Stretchly** | **Our Decision & Rationale** |
| --- | --- | --- | --- |
| **Performance**
    | Lean Win32 (~2 MB, 0% RAM).    | Bloated Electron (~100 MB, 200 MB RAM).    | **Use Tauri (<15 MB, <40 MB RAM):** Won't slow down heavy creative software.    |
| **First Run**
    | Opens straight into Timer.    | Silent start to tray (feels like crash).    | **Open Window on Launch:** Gives immediate feedback and setup access.    |
| **Inputs**
    | Precise text masks (`HH:MM:SS`).    | Stepped sliders (clunky to dial in).    | **Numeric Fields:** Fast, precise entry for custom durations.    |
| **Schedule**
    | Single interval loop.    | Dual clocks (Mini vs. Long breaks).    | **Single Interval:** Removes configuration fatigue and dual-timer clutter.    |
| **Testing**
    | Persistent "Preview Reminder" button.    | Must wait for real timer to test.    | **Global Preview Button:** Inspect modals and chimes on demand.    |
| **Copy & Idle**
    | Vague ("when away").    | Clear ("monitor system idle time").    | **Clear OS Copy:** Transparently explain idle hooks (`GetLastInputInfo`).    |
| **Enforcement**
    | Easy `OK` button (swiped in 0.2s).    | Hostile lock with hidden exit shortcut.    | **Protected Dismissals:** Debounced actions and clear escape hatches (Hold Esc).    |

### The 4 Non-Negotiable Rules

1. **Lightweight Runtime:** Sub-15 MB installer, under 40 MB idle RAM (Tauri/Win32).
2. **Timer-First Layout:** Opens directly into timer setup on launch, complete with a persistent Preview Break button
3. **Flexible Inputs (Precision + Presets):** Precise segmented numeric fields combined with instant one-click duration presets for zero typing effort..
4. **Straightforward Single-Loop Logic:** Maintain a straightforward, unified break schedule with clear idle detection status rather than having 2 break (long & short).

# Core User Flows

## Flow 1: Setup & First Launch (Onboarding)

How a user configures their focus rhythm on first run.

```
[ Launch App ]
      │
      ▼
[ Main Window Opens ] ──► (Fresh Install Defaults: Tier 2 Popup, 45m Work; Starts in "Ready to Focus" stopped state)
      │
      ├── Select Intervention Tier (Tiers 1 to 4)
      ├── Set Work Session [HH:MM]
      ├── Set Break Duration [MM:SS] (Tiers 3 & 4 only)
      ├── [ Start Session ] (User initiates focus loop)
      ├── [ Preview Break ] (Optional verification)
      │
      ▼
[ Close / Minimize to Tray ] ──► (Runs silently in background)
```

| **Step / Feature** | **System Behavior** | **Guardrail / Rule** |
| --- | --- | --- |
| **First Run Defaults** | Preloads **Tier 2 (Simple Popup)**, **45m Work** initialized in stopped state (*"Ready to Focus"*). Break length is hidden until a timed tier (Tier 3 or 4) is selected. | Clean, user-directed start; session only begins when user clicks *Start Session* or starts a break. |
| **Dynamic Inputs** | **Tiers 1 & 2:** Hides Break Duration.<br><br>**Tiers 3 & 4:** Shows Break Duration `[MM:SS]`. | Prevents irrelevant inputs for untimed tiers. |
| **Input Validation** | Setting `00:00` work reveals red inline alert: *"Work duration must be at least 1 minute."* | Disables *Start Session* while stopped so no invalid empty loop can start. |
| **Global Preview** | `[ Preview Break ]` fires active tier's alert and chimes. | Snapshot-safe test: restores exact prior running/paused/stopped state afterward; blocked during a real active break. |
| **Session Start / Tray Hide** | Minimizing or closing (when *Minimize to Tray on Close* is enabled) hides to OS tray/menu bar. | Background operation backed by native OS heartbeat so hidden timers never drift. |
|  |  |  |

## Flow 2: The Break Loop (By Selected Tier)

What happens when the work session reaches `00:00`, split across the four tiers.

```
[ Work Session Active ] ──► (Tray tooltip shows remaining time; static warning dot <= 60s)
        │
        ▼ (Timer hits 00:00)
┌───────┴───────┬───────────────┬───────────────┐
▼               ▼               ▼               ▼
[ Tier 1 ]      [ Tier 2 ]      [ Tier 3 ]      [ Tier 4 ]
 Ambient         Popup           Timed           Strict
│               │               │               │
▼ (Glow/Chime)  ▼ (Got It)      ▼ (Countdown)   ▼ (Lockout)
└───────┬───────┴───────────────┴───────────────┘
        │
        ▼
[ Next Session Starts ]
```

| **Tier Mode** | **Trigger & Visual Behavior** | **Dismissal / Completion** | **Active Guardrail** |
| --- | --- | --- | --- |
| **Tier 1: Ambient** | Soft start chime; 1.8s 4-edge specular amber horizon bloom (click-through). | Auto-resets work session after 1.85s. | **Zero Takeover:** `ignoreCursor: true`, never steals window focus or blocks input. |
| **Tier 2: Popup** *(Default)* | Soft chime; centered modal (`520px`, `24px` radius) with ergonomic tip. | User clicks **[ Got It ]** (or auto-dismisses after 60s inactivity). | **Anti-Twitch & Burn-In Guard:** 300ms click/key block on appearance + 60s auto-close. |
| **Tier 3: Timed** | Start chime; centered modal displays countdown bar & **Skip Break (Esc)**. | Auto-closes after `600ms` settle on break-end chime. | **Gentle Eye-Rest Nudge:** Moving the mouse ($\ge 14\text{px}$) or typing after a `600ms` grace period temporarily swaps the prompt to a Lucide Eye icon + *"Rest your eyes"* and pulses the progress bar amber (`#feb635`), reverting after `1.5s` of calm. |
| **Tier 4: Strict** | Start chime; all displays dim (`#0D0D0D`/94 + `backdrop-blur-xl` frosted detachment); inputs blocked. | Auto-un-dims on break-end chime. | **Emergency Override & 1.5px Border:** 1.5px radiant card border; hold `Esc` for **10s** (turns red) to force unlock and pause **`10m`**. Optional auto-pause of media players. |

## Flow 3: Natural Break / Away From Desk (AFK)

How the app respects real-world departures (coffee runs, restroom, stepping away) using **native Windows OS notifications** (no disruptive in-app popups).

```
[ Working at Computer ]
        │
        ▼ (Configurable 1–15m Inactive; Default: 3m)
[ Session Pauses Automatically ] ──► Windows OS Notification: "Session auto-paused"
        │
        ├── (While Away: Idle ≥ Break Duration)
        │        └──► Timer Resets to Default + Windows OS Notification: "Focus timer has been reset"
        │
        ▼ (User Returns / Moves Mouse / Opens Laptop / Clicks Footer [ Resume ])
[ Return Check ]
        ├── Away < Break Duration ──► Resume Session + Windows OS Notification: "Focus session resumed"
        └── Away ≥ Break Duration ──► Start Fresh Session + Windows OS Notification: "Natural break credited — focus timer reset and started"
```

| **Inactivity Stage** | **System Outcome** | **Operational Rule** |
| --- | --- | --- |
| **1. Inactivity Trigger** | Work timer pauses after `3m` idle (configurable `1–15m`). | Monitored via OS idle hooks (`GetLastInputInfo` on Windows, `CGEventSourceSecondsSinceLastEventType` on macOS). Fires a native Windows OS notification only (`nativeOnly: true`). |
| **2. Natural Break Reached (While Away)** | Resets focus timer back to default work duration while idle. | Once away duration $\ge$ break length, resets `currentWorkRemaining` and fires a single native Windows OS notification (*"Natural break completed. Focus timer has been reset."*). |
| **3. User Returns (or Clicks Footer Resume)** | Auto-starts the focus session cleanly. | If a natural break occurred, starts a fresh work interval and sends a native Windows OS notification (*"Welcome back! Natural break credited — focus timer reset and started."*). If away $<$ break length, resumes remaining time with *"Welcome back! Focus session resumed."* |

## Flow 4: Hardware & System Protections

Automatic system-level safeguards preventing disruptions, screen burn-in, or state loss.

```
[ OS Trigger Event ] ──► [ Execute Silent Safeguard ]
```

| **Trigger Event** | **System Condition** | **Automatic Safeguard Action** |
| --- | --- | --- |
| **Abandoned Mid-Break** | Tier 2 popup triggers while user is away from desk. | Auto-closes card after 60s of zero input to prevent display burn-in. |
| **Display Disconnect / Change** | External monitor plugged/unplugged or overlay moved mid-break. | Native `sync_overlay_monitors` reconciles overlays & secondary scrims every 2s onto active displays. |
| **Sleep / Lid Close** | System wakes from suspended sleep state (`> 90s` clock jump). | Closes any active break overlay, avoids false AFK double-toasts, and resets a fresh focus session cleanly. |

# Final Updated Feature Specification

# Feature Specification & Scope

## 1. Scope Boundaries (Strictly Out of Scope)

| **Excluded Feature** | **Rational Grounding** |
| --- | --- |
| **No Delay / Postpone ("Snooze") Actions** | Closes the loophole where users repeatedly click "Delay 5m" and work through a 2-hour strain block. |
| **No Gamified Streaks or Scores** | Eliminates guilt-driven uninstalls caused by missing artificial daily goals during urgent deadlines. |
| **No Inescapable OS Lockouts** | Prevents system hijacking and broken workflows during precision drawing or rendering. |
| **No Dual-Clock (Micro vs. Macro) Timers** | Removes the configuration fatigue of managing two competing background clocks. |
| **No Full-Screen / Presentation Shield** | Deliberately removed from v1.0 to keep OS hooks minimal, predictable, and transparent; users control focus protection via quick Tray Pause (`30m` / `1h` / `Until Tomorrow`) or Tier 1 Ambient mode. |

## 2. Master Feature Inventory

| **Feature** | **Plain-English Summary** |
| --- | --- |
| **Asymmetric Segmented Inputs** | `[ hrs ] : [ min ]` (`1m`–`12h 59m`) for work sessions; `[ min ] : [ sec ]` (`1s`–`59m 59s`) for breaks, plus one-click preset chips. |
| **Unified Single Loop** | A single `Work -> Rest -> Repeat` cadence with no parallel background timers. |
| **Smart Idle Detection & Auto-Reset** | Pauses session after `3m` default zero input (configurable `1–15m`); resets timer when away $\ge$ break duration and auto-restarts on return via native Windows OS notifications. |
| **Tiered Break Overlays** | Four escalating modes (1.8s edge glow, popup card, timed countdown modal with eye-rest reminder, multi-display strict overlay) with rotating ergonomic or custom rest prompts. |
| **Protected Dismissal** | 300ms `[ Got It ]` cooldown on Tier 2; `Skip Break (Esc)` on Tier 3; **10s Hold `Esc`** emergency exit (with `Alt+F4`/`Cmd+W` block and 10-minute grace pause) on Tier 4 Strict. |
| **Dual-Boundary Audio Chimes** | Built-in Web Audio synthesis (`Zen Chime` default at `70%` volume) + optional `public/sounds/` drop-in; break-start alert + distinct break-end chime on timed modes. |
| **Snapshot-Safe Global Preview** | On-demand button to test any tier's visuals and chimes without disturbing the active session state. |
| **System Tray Residency & Custom Window** | Cross-platform tray integration with custom Penpot-styled frosted glass tray window (`tray-popup`, 384 × 260px), live countdown status pill, quick pause menu, and `1m` heads-up notification. |
| **Tauri Native Runtime** | Sub-15 MB installer footprint, under 40 MB idle RAM, offline-only strict CSP, native idle hooks, native Windows Action Center notifications (`tauri-plugin-notification`), and background timer heartbeat. |

## 3. Technical & Behavioral Mechanics

### Asymmetric Segmented Inputs

- **Input Masks:** Work sessions accept `[ hrs ] : [ min ]` (`0h 01m` to `12h 59m`, default `45m`). Breaks accept `[ min ] : [ sec ]` (`0m 01s` to `59m 59s`, default `3m`, Tiers 3 & 4 only).
- **Rationale:** Work intervals span coarse creative blocks (`45m`, `60m`, multi-hour), while focused breath & eye rests require dedicated minute/second increments (`1m`, `3m`).
- **Preset Chips & Guard:** Quick-select chips (`15m`, `30m`, `45m`, `60m` for work; `1m`, `3m`, `5m`, `10m` for breaks) populate inputs in one click. Setting work to `00:00` shows inline red validation and disables *Start Session* while stopped.

### Unified Single Loop

- **Cadence Flow:** Operates on a single alternating cycle: `Work Interval -> Break Duration -> Repeat` (starting cleanly in the *"Ready to focus"* stopped state until initiated by the user).
- **Zero Competing Clocks:** Eliminates parallel micro/macro counters so the user never has to figure out which timer is currently running.

### Smart Idle Detection (`GetLastInputInfo` / `CGEventSource`) & Auto-Reset

- **Inactivity Pause:** Monitored via OS idle APIs (`GetLastInputInfo` on Windows, `CGEventSourceSecondsSinceLastEventType` on macOS). After `3m` (configurable `1–15m`) of zero mouse/keyboard input, the focus clock pauses (`Status: Away from keyboard`) and sends a native Windows OS notification.
- **Natural AFK Break Reset & Return:** While away, if idle time reaches or exceeds the configured break duration, the timer resets and notifies via native Windows OS toast. When the user returns (or clicks `[ Resume ]` in the footer), the session auto-starts with a native Windows OS welcome-back notification (suppressed when waking from OS sleep `> 90s` gap).

### Centered Break Modals & Rest Prompts

- **Intervention Layout:** Floating `520px` cards (`24px` radius) presenting a rotating curated ergonomic tip or user custom message (up to 8 custom phrases).
- **Zero-Snooze Discipline:** Built without snooze/postpone loops. Tier 2 features a single **`"Got It"`** button with 60s burn-in auto-close; Tier 3 & Tier 4 guide the rest interval automatically.

### Protected Dismissal Logic

- **Tier 2 Click Debounce:** The **`[ Got It ]`** CTA enforces a 300ms click/key block upon appearance to prevent accidental double-click dismissals while typing.
- **Tier 3 Gentle Exit & Eye-Rest Cheating Reminder:** Single `Esc` or clicking *Skip Break (Esc)* closes intentionally; pointer moves ($\ge 14\text{px}$ after `600ms` grace) or non-modifier keypresses swap the prompt to a **Lucide Eye icon + *"Rest your eyes"*** and pulse the progress bar amber (`#feb635`), reverting after `1.5s` of calm.
- **Tier 4 Esc Hold & Close Guard:** Window `CloseRequested` (`Alt+F4`/`Cmd+W`) is blocked during active breaks. Emergency unlock requires holding **`Esc` for 10 seconds** (including across secondary displays), which skips the break and pauses tracking for a **10-minute grace period** (`10m`).

### Dual-Boundary Audio Chimes

- **Boundary 1 (Break Start):** A soft tone (`Zen Chime` default, `70%` volume) signals break onset across all tiers.
- **Boundary 2 (Break Finish):** A completion chime (`Zen Chime` default, `70%` volume) sounds on timed modes (Tiers 3 & 4); dimmed/disabled (`inert`) on untimed Tiers 1 & 2. Muting End Sound to `0%` surfaces an inline amber visual-watch warning.
- **Screen Liberation:** Lets users close their eyes or step away without watching an on-screen countdown bar.

### Persistent Global Preview

- **Verification Pattern:** A persistent **"Preview Break"** action sits in the footer of the main setup window.
- **Snapshot Integrity:** Captures exact running, paused, timed-pause, AFK, or stopped state before launching the selected tier preview, then restores that exact state when the preview completes or is skipped.

### System Tray Residency, Native OS Notifications & Background Heartbeat

- **Cross-Platform Tray / Menu Bar:** On Windows, minimizes to the system tray; on macOS, runs with `ActivationPolicy::Accessory` using crisp monochrome template icons in the menu bar.
- **Custom Penpot Tray Window (`tray-popup`):** Dedicated frameless webview popup (`384 × 260px`, `12px` radius) positioned dynamically above the system tray on right-click, styled with obsidian frosted glass (`#0D0D0D`/90, `backdrop-blur-2xl`, `#282828` border). Displays live reactive status pill and routes actions (`Take Break Now`, `Pause Timer` for 30m/1h/Tomorrow, `Open BreakMark`, `Quit BreakMark`). Left-click toggles main window visibility.
- **Native Windows OS Notifications (`tauri-plugin-notification`):** All background lifecycle events (inactivity auto-pause, natural break timer reset while away, welcome-back auto-start/resume, and timed-pause auto-resume) dispatch strictly as **native Windows Action Center notifications** (`nativeOnly: true`) with zero distracting in-app overlay popups. Priority heads-up and break-completion alerts also deliver via Windows OS notifications, while minor direct UI confirmations (e.g., *"Custom reminder updated"*) use the lightweight click-through desktop toast (`toast-popup`).
- **Native Heartbeat & Close Toggle:** A background thread (`breakmark://bg-tick`) keeps hidden timers accurate even when OS WebView throttling occurs. Closing the window minimizes to tray by default, or cleanly quits (`exit_app`) when *Minimize to Tray on Close* is unchecked.

### Tauri Native Runtime

- **Resource Preservation & Offline Privacy:** Runs in the OS WebView with zero external network calls (strict self-only CSP), single-instance lock, native input idle detection, and 2-second multi-monitor overlay sync (`sync_overlay_monitors`), keeping idle memory under 40 MB RAM and installer size under 15 MB.
- **System Politeness:** Leaves memory and CPU threads open for heavy creative suites (Figma, Blender, DaVinci Resolve).

# Flows, Tiers, IA

[Core User Flows](Core%20User%20Flows%203e94457121ca80588e99fc23fff5cd96.md)

[Intervention Modes & Behavioral States](Intervention%20Modes%20&%20Behavioral%20States%203e94457121ca8088b6b6d3f45faa52cd.md)

[Information Architecture](Information%20Architecture%203e94457121ca800080d0ff0833899162.md)

# Information Architecture

## 1. System Ecosystem & Surface Topology

```
                     [ Desktop OS Environment ]
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
   [ Surface 1 ]              [ Surface 2 ]              [ Surface 3 ]
    SYSTEM TRAY              MAIN CONTROL HUB        INTERVENTION SURFACES
 (Always Resident)        (520 × 669 Desktop Shell)   (Contextual at 00:00)
         │                          │                          │
         ├── Hover: Live Tooltip    ├── Hero Live Countdown    ├── Tier 1: Ambient Nudge
         ├── Left-Click: Toggle     ├── 3-Tab Settings Body    ├── Tier 2: Simple Popup
         └── Right-Click: Context   └── Persistent Footer      ├── Tier 3: Timed Break
                                                               └── Tier 4: Strict Overlay
```

## 2. Complete Component & Navigation Tree

```
========================================================================================
                          COMPLETE COMPONENT & NAVIGATION TREE
========================================================================================

[ APP ROOT ]
  │
  ├── 1.0 SYSTEM TRAY / MENU BAR
  │     ├── 1.1 Hover: Dynamic Status Tooltip
  │     ├── 1.2 Left-Click: Toggle Main Window
  │     └── 1.3 Right-Click Menu
  │           ├── [ Status Pill ] (Read-only)
  │           ├── "Take Break Now"
  │           ├── "Pause Timer" ──► [ 30 minutes | 1 hour | Until Tomorrow ]
  │           ├── "Open BreakMark"
  │           └── "Quit BreakMark"
  │
  ├── 2.0 MAIN CONTROL HUB (520 × 669 px Fixed)
  │     ├── 2.1 Window Header Bar (TitleBar SVG + Window Controls)
  │     │     ├── BreakMark Title Bar SVG
  │     │     └── Window Controls [ Minimize | Close ] (Fixed utility geometry 520×669)
  │     │
  │     ├── 2.2 Segmented Tab Navigation
  │     │     ├── [ TAB 1: TIMER ]
  │     │     │     ├── Hero Live Countdown + Status Pill
  │     │     │     ├── Intervention Tier Selector [ Ambient | Popup | Timed | Strict ]
  │     │     │     ├── Work Duration Group [ hrs : min + Presets 15m/30m/45m/60m ]
  │     │     │     └── Break Duration Group [ min : sec + Presets 1m/3m/5m/10m ]*
  │     │     │
  │     │     ├── [ TAB 2: SOUNDS & ALERTS ]
  │     │     │     ├── Start Sound [ Custom Dropdown + Volume (70%) + Test ]
  │     │     │     ├── End Sound [ Custom Dropdown + Volume (70%) + Test ]*
  │     │     │     ├── Rest Prompts [ Curated Ergonomic Tips | Custom Messages ]
  │     │     │     └── Pre-Break Heads-up [ 1m Reminder Toast & Tray Indicator Toggle ]
  │     │     │
  │     │     └── [ TAB 3: ADVANCED ]
  │     │           ├── Auto-Pause on Away [ Toggle + 1–15m Stepper (3m default) ]
  │     │           ├── Auto-Pause Media Players [ Toggle ]
  │     │           ├── Minimize to Tray on Close [ Toggle ]
  │     │           ├── Launch at Startup [ Toggle ]
  │     │           ├── Reset to Defaults [ Compact Secondary Button + Confirm Modal ]
  │     │           └── Utility Row [ BreakMark v1.0 · By Adwaith · MIT License | Send Feedback ]
  │     │
  │     └── 2.3 Persistent Sticky Footer
  │           ├── [ Preview Break ]
  │           ├── [ ⏸ Pause / ▶ Resume ]
  │           └── [ Start Session / Stop Session ]
  │
  └── 3.0 INTERVENTION SURFACES (Contextual at 00:00)
        ├── 3.1 Tier 1: Ambient Nudge
        │     ├── 1.8s 4-Edge Specular Glow (Click-through / Non-focusing)
        │     └── Soft Start Chime
        │
        ├── 3.2 Tier 2: Simple Popup
        │     ├── Floating Card (520px width, 24px radius) over 50% Blur Scrim
        │     ├── Rest Prompt Text
        │     └── [ Got It ] Button (300ms guard + 60s inactivity auto-close)
        │
        ├── 3.3 Tier 3: Timed Break Modal
        │     ├── Floating Card (520px width, 24px radius) over 50% Blur Scrim
        │     ├── Rest Prompt Text
        │     ├── Countdown Timer [ MM : SS ] + Progress Bar (340 × 6px)
        │     └── [ Skip Break (Esc) ] + Cheating Pulse ("Rest your eyes")
        │
        └── 3.4 Tier 4: Strict Overlay
              ├── Fullscreen #0D0D0D/72 Blur Scrim (All Monitors via 2s Monitor Sync)
              ├── Floating Card (520px width, 24px radius)
              ├── Rest Prompt Text + 64px Hero Countdown [ MM : SS ]
              └── "Hold ESC for 10s to emergency exit" (10m Pause Override)
```

## 3. Surface Specifications & Behavioral Logic

### Surface 1: System Tray / Menu Bar Interface

```
[ Tray Icon ]  (4 States: Running with Green dot, Warning with static Crimson dot, Paused, Stopped)
     ├── Hover ────────► "Break in 14m (Tier 3: Timed)"
     ├── Left-Click ───► Toggle Main Control Hub (Show / Hide with 340ms/240ms fluid physics)
     └── Right-Click ──► Custom Penpot Frosted Glass Window (tray-popup: 384 × 260px)
           ├── [ ● Focusing: 45m ]  (Dynamic reactive status pill in #22C55E)
           ├── ☕ Take Break Now
           ├── ⏸️ Pause Timer ──► [ 30 Minutes | 1 Hour | Until Tomorrow ]
           ├── ⚙️ Open BreakMark
           └── ✕ Quit BreakMark
```

| **Interaction / Item** | **Element Type** | **System & Operational Logic** |
| --- | --- | --- |
| **Tray Icon States** | Dynamic Asset (16 × 16px Grid) | • **Running:** Amber glyph + Green dot (`#22C55E`) anchored top-left with open corner notch and clean air gap<br>• **Warning ($\le 60\text{s}$):** Amber glyph + static Red dot (`#EF4444`) with clean air gap<br>• **Paused:** Amber glyph + crisp pause pillars (`\|\|`) in brand amber (`#FEB635`), no circle badge<br>• **Stopped / Ready:** Pure, un-subtracted BreakMark "B" brand glyph in full gold gradient (`#FFCF4B` → `#FF7B00`) with zero cutouts, zero dots, and zero gray |
| **Hover Tooltip** | System Readout | • **Session Running:** `"Break in [time] (Tier [N]: [Name])"` (switches to `"Break soon in [time]..."` when $\le 60\text{s}$ and Pre-Break Heads-up is on)<br>• **Paused / Stopped:** `"BreakMark: Ready to focus"` or `"Paused: Idle"`<br>• **Idle / AFK:** `"Paused: Idle ([X]m AFK)"`<br>• **Active Break:** `"BreakMark: Break in progress"` |
| **Left-Click** | Gesture | Toggles Main Control Hub between visible focused window and hidden tray background with 340ms enter / 240ms exit animation (`show_menu_on_left_click: false`). |
| **Status Readout** | Navigation Item | Live reactive status pill (`#trayMenuStatusPill`) reflecting state in real time (`● Focusing`, `● About to End`, `● Paused`). |
| **Take Break Now** | Action CTA | Bypasses remaining focus time and immediately triggers the selected tier's break surface (`☕ Take Break Now`). |
| **Pause Timer** | Flyout Menu | Pauses work clock for `30 Minutes`, `1 Hour`, or `Until Tomorrow` (9:00 AM next day) with Title Case consistency. |
| **Open BreakMark** | Navigation | Reveals, unminimizes, and focuses the Main Control Hub on desktop (`⚙️ Open BreakMark`) playing the 340ms entrance animation. |
| **Quit BreakMark** | Destructive | Cleanly exits the application (`app.exit(0)` / `exit_app`), destroying tray listeners and any open overlays (`✕ Quit BreakMark`). |

### Surface 2: Main Control Hub (520 × 669 px Fixed)

#### A. Window Shell & Hero Countdown (Tab 1 Active)

```
┌─────────────────────────────────────────────────────────────┐ [520px]
│ BreakMark                                              — ✕  │  <-- TitleBar
├─────────────────────────────────────────────────────────────┤
│    [⏱ Timer]       [🔊 Sounds & Alerts]      [⚙ Advanced]    │  <-- Tabs
│   ═════════════ (Amber indicator underline)                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │                       45:00                         │   │
│   │                 [ Focus time left ]                 │   │  <-- Hero Timer
│   └─────────────────────────────────────────────────────┘   │     (472x132px)
│                                                             │
│   INTERVENTION TIER                                         │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ [ Ambient ]  [ Popup ]  [[ Timed ]]  [ Strict ]     │   │  <-- Tier Bar
│   └─────────────────────────────────────────────────────┘   │     (472x57px)
│                                                             │
│   WORK DURATION                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ [ 0 ] hrs : [ 45 ] min   | (15m) (30m) (45m)* (60m) │   │  <-- Work Row
│   └─────────────────────────────────────────────────────┘   │     (472x48px)
│                                                             │
│   BREAK DURATION  (Dynamically hidden on Ambient & Popup)   │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ [ 3 ] min : [ 0 ] sec    | (1m)  (3m)* (5m)  (10m)  │   │  <-- Break Row
│   └─────────────────────────────────────────────────────┘   │     (472x48px)
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ [ 👁 Preview Break ]    [ ⏸ Pause ]     [ ■ Stop Session ]   │  <-- Footer
└─────────────────────────────────────────────────────────────┘     (76px dock)
```

#### B. Component Logic: Tab 1 (Timer)

| **Component** | **Format / Mask** | **Rules & Dynamic Logic** |
| --- | --- | --- |
| **Hero Live Countdown** | Typographic Display (`54px` JetBrains Mono 500) | • Positioned at the top of Tab 1 inside the Hero Card (`472 × 132px`, radius `8px`).<br>• Shows live tabular numerals `[ MM : SS ]` (or `[ HH : MM : SS ]` when $\ge 1\text{h}$).<br>• Dynamic status pill reflects live state (*"Ready to focus"*, *"Focus time left"*, *"About to End"* at $\le 60\text{s}$, *"Paused"*, *"Away from keyboard"*, *"Break in progress"*). |
| **Intervention Tier** | 4-Option Segmented Control (`472 × 57px`) | • Single-select: `Ambient`, `Popup` *(default)*, `Timed`, `Strict`.<br>• Selecting `Ambient` or `Popup` dynamically hides the Break Duration field and dims/disables End Sound (`inert`).<br>• **Tooltip Architecture:** Windows 11 Fluent Standard `700ms` dwell delay. Edge alignment (`left: 0` on Tier 1 Ambient, `right: 0` on Tier 4 Strict) strictly prevents window clipping.<br>• Hardware-accelerated glider indicator. |
| **Work Duration Input** | Segmented Wells (`[ hrs ] : [ min ]`) + Preset Chips | • Range: `0h 01m` to `12h 59m` (`0–12` hrs, `0–59` min; default `45m`). Preset chips (`15m`, `30m`, `45m`, `60m`) populate values instantly.<br>• **Validation Guard:** Inputting `00:00` displays red inline alert (*"Work duration must be at least 1 minute."*) and disables *Start Session* while stopped. |
| **Break Duration Input** | Segmented Wells (`[ min ] : [ sec ]`) + Preset Chips | • Range: `0m 01s` to `59m 59s` (`0–59` min, `0–59` sec; default `3m`; normalizes `00:00` on blur/start to `1m`). Preset chips (`1m`, `3m`, `5m`, `10m`) populate values instantly.<br>• **Dynamic Visibility:** Automatically hidden when `Ambient` or `Popup` tier is active; revealed for `Timed` and `Strict`. |

#### C. Component Logic: Tab 2 (Sounds & Alerts)

```
┌─────────────────────────────────────────────────────────────┐ [520px]
│  START SOUND                                                │
│  [ Zen Chime                   ▼ ]   [ ▶ ] Play Test        │
│  ───────●─────────────────── [ 70% ] Volume                 │
│                                                             │
│  END SOUND                                                  │
│  [ Zen Chime                   ▼ ]   [ ▶ ] Play Test        │
│  ───────●─────────────────── [ 70% ] Volume                 │
│                                                             │
│  🔇 Sound muted: Watch the screen for break completion.     │
│  (Conditionally displayed when end volume == 0%)            │
│                                                             │
│  REST PROMPTS                                               │
│  [ Curated Ergonomic Tips ]  |  [ Custom Messages ]         │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Add custom reminder...                  0/60    [ + ] │  │  <-- Hybrid Capsule
│  └───────────────────────────────────────────────────────┘  │     (48px -> 78px)
│                                                             │
│  [ Drink cold water ✕ ]  [ Look 20 feet away ✕ ]            │  <-- Pill Cloud
│  (Chips max 220px with ellipsis; click to open Edit Modal)   │
│                                                             │
│  Pre-Break Heads-up                                         │
│  [X] Show a gentle notification 1 minute before break starts│
└─────────────────────────────────────────────────────────────┘
```

| **Component** | **Control Type** | **Logic & Behavioral Rules** |
| --- | --- | --- |
| **Start Sound** | Custom Dropdown + Slider (`0–100%`) + Play Test | • Procedural Web Audio API: 6 synthesizers (`Zen Chime` *(top option & default at `70%`)*, `Subtle Bell`, `Gentle Gong`, `Digital Pip`, `Double Ping`, `Resonance`).<br>• Optional Audio Drop-In: Supported via `public/sounds/` (`.mp3`/`.ogg`/`.wav`) with `README.md` guide.<br>• Clamped to 3.0s max duration. |
| **End Sound** | Custom Dropdown + Slider (`0–100%`) + Play Test | • Procedural Web Audio API: `Zen Chime` *(top option & default at `70%`)*.<br>• **State Guard:** Dimmed and non-interactive (`inert` + controls disabled) when `Ambient` or `Popup` tier is active.<br>• Clamped to 3.0s max duration. |
| **Volume Sliders & Mute Safeguard** | Range Track (`0–100%`) | • Real-time amber gradient fill matching slider thumb position.<br>• If End Volume is `0%`, reveals amber safeguard alert: *"Sound muted: Watch the screen for break completion."* |
| **Hybrid Auto-Expanding Input Box** | Responsive Capsule (`#phraseInputCapsule`) | • **Resting State (0–37 chars):** `48px` single row. Textarea is single-line (`22px` height, no resize).<br>• **Expanded State (38–60 chars):** Smoothly expands to `78px` 2-line column layout (`.is-expanded`, `160ms ease`). Textarea expands to `38px` across full width; counter and Add button move to bottom-right.<br>• **Reset:** Backspacing $< 34$ chars or pressing `Enter` submits phrase, resets to `0/60`, and collapses capsule back to `48px`.<br>• **WCAG 2.2 AA Contrast:** Counter and placeholder use `#a1a1aa` (`zinc-400`, **6.72:1 contrast** on `#1a1a1a`). Amber warning ($\ge 54$ chars) in `#feb635` (**10.5:1 contrast**). |
| **Custom Reminder Messages CRUD** | Pill Cloud (`.bm-phrases-cloud`) + Edit Modal (`#modalEditPhrase`) | • **Create:** Up to 8 phrases via hybrid input capsule.<br>• **Read:** Pill chips with `max-width: 220px` ellipsis. Hover tooltip displays full text.<br>• **Delete:** Dedicated `×` button on chip with red danger hover state.<br>• **Update / Edit:** Clicking chip opens full-screen dimmed Edit Modal (`fixed inset-0 z-50 bg-black/60 backdrop-blur-md`):<br>  - Card: `440px` width, strict `24px` radius (`var(--semantic-modal-radius)`), padding `24px 28px`.<br>  - Header: Section Header Token applied to title (`11px Roboto 400`, `0.44px` spacing, `rgba(255,255,255,0.5)`, uppercase).<br>  - Field: 2-line `<textarea>` (`maxlength="60"`, `13px Roboto`, `#ffffff`).<br>  - Counter: Tabular `XX/60` in `#a1a1aa` (6.72:1 contrast).<br>  - Actions: Cancel & Save Changes (Save disabled until input is modified and valid). `Enter` to save, `Escape` to cancel. |
| **Pre-Break Heads-up** | Toggle Switch (`36 × 20px`) | When remaining work time is $\le 60\text{s}$, displays a passive 4-second self-closing toast notification, switches the tray icon to the warning crimson dot, updates hero status pill to *"About to End"*, and switches tray tooltip to *"Break soon in ..."*. |

#### D. Component Logic: Tab 3 (Advanced)

| **Control** | **Type** | **Operational Logic** |
| --- | --- | --- |
| **Auto-Pause on Away** | Toggle Switch + Stepper (`1–15m`, default `3m`) | • Pauses focus countdown after `3 minutes` (default) of zero mouse/keyboard input via OS idle API (`GetLastInputInfo` / `CGEventSource`), sending a native Windows OS notification (*"Inactivity detected (3m). Session auto-paused."*).<br>• Turning off Auto-Pause while in `afk` immediately resumes the session.<br>• **Natural Reset Rule & Timing Use Cases:** Because `afkStartedAt` is backdated by the OS idle duration, total away time includes the initial threshold: (1) *Threshold < Break (e.g., 3m threshold / 5m break):* resets after **5m total** (3m + 2m); (2) *Threshold ≥ Break (e.g., 10m threshold / 5m break):* resets **immediately** upon hitting the threshold; (3) *Untimed Tiers (Tier 1 & 2):* still honor the stored `breakDurationSec` in memory.<br>• **Two-Stage Native OS Alerts:** While away, if idle time reaches or exceeds break duration, the timer resets and notifies via Windows OS toast (*"Natural break completed. Focus timer has been reset."*). On returning (or clicking Footer `[ Resume ]`), the session auto-starts with *"Welcome back! Natural break credited — focus timer reset and started."* (or *"Welcome back! Focus session resumed."* if away $<$ break duration). |
| **Auto-Pause Media Players** | Toggle Switch | Opt-in toggle (default `false`). When enabled, sends Win32 `VK_MEDIA_PLAY_PAUSE` keystroke emulation when Tier 4 Strict breaks begin, and resumes media playback on break completion or skip. |
| **Minimize to Tray on Close** | Toggle Switch | • Default: Active (`true`).<br>• **Enabled:** Clicking the window `✕` close button hides the window to the system tray while keeping timers and OS listeners running.<br>• **Disabled:** Clicking `✕` stops any active timer and exits cleanly (`exit_app`). |
| **Launch at Startup** | Toggle Switch | Syncs startup registration via `tauri-plugin-autostart` (Windows startup registry / macOS LaunchAgent). |
| **Reset to Defaults** | Compact Secondary Button (`.penpot-btn-secondary`, `height: 38px`) + Confirmation Modal | • **Standalone Utility Action:** Left-aligned compact button positioned below settings stack.<br>• **Confirmation Modal (`#modalResetConfirm`):** Minimal header-less dialog card (`16px` radius, `#0d0d0d` dark canvas background, subtle glass specular border at `0.35` opacity, no in-app black backdrop overlay) with `Roboto` 28px Light headline (*"Are you sure?"*), `Inter` 12px description (*"This will restore all settings to their original factory defaults."*), `Esc` cancel, secondary `[ Cancel ]` button, and red CTA `[ ↺ Reset ]` button (`.penpot-btn-cta-stop` with stroke-rendered `rotate-ccw` icon).<br>• **State Reset:** Restores `45m` work, `Tier 2 (Popup)` default, `3m` break, `Zen Chime` at `70%`, `3m` AFK, and saves to `localStorage`. Re-syncs all tabs instantly without page reload.<br>• **OS Notification Feedback:** Dispatches a native Windows OS notification (*"All settings have been restored to factory defaults."*) on desktop. |
| **Bottom Utility Dock** | Sticky Dock with Scrim (`sticky bottom-0 -mx-6 px-6 pt-14 pb-4`) | • **Backdrop Scrim:** 56px top padding feathering zone using `--bm-dock-scrim` (quintic ease transparency curve) dissolving smoothly over scrolling settings.<br>• **Click-Through Ergonomics:** `pointer-events-none` container allows clicks to pass through to underlying settings, while `pointer-events-auto` keeps links interactive.<br>• **Left Links (`BreakMark v1.0 · By Adwaith · MIT License`):** `BreakMark v1.0` opens the official GitHub repository (`openExternalUrl`), `By Adwaith` opens the creator's portfolio (`https://adwaith-ux.framer.website/`), and `MIT License` opens the offline `#modalMitLicense` dialog with smooth 340ms enter / 240ms exit transitions.<br>• **Right (`Send Feedback`):** Opens Google Form feedback dialog via `openExternalUrl`. |

#### E. Persistent Sticky Footer (Auto-Save Architecture)

```
├─────────────────────────────────────────────────────────────┤
│  [ Preview Break ]       [ ⏸ Pause ]       [ Start Session ]│
│  (Ghost / Outline)       (Ghost / Outline) (Filled Primary) │
└─────────────────────────────────────────────────────────────┘
```

- **No "Save Changes" Button:** All adjustments to inputs, tiers, sounds, and toggles auto-save immediately to `localStorage` (`breakmark_settings_v1`).
- **[ Preview Break ]:** Triggers a snapshot-safe test of the active tier's visual surface and chimes; restores exact prior running, paused, timed-pause, AFK, or stopped state afterward.
- **[ ⏸ Pause / ▶ Resume ]:** Secondary outline CTA. Freezes/resumes active clock; disabled when stopped or during an active break. Clicking `[ Resume ]` while in `afk` routes through `resumeFromAfk()` so Natural Break resets are always honored.
- **[ Start Session / Stop Session ]:** Primary CTA (disabled if stopped with invalid `00:00` work duration). Shifts styling to red-accented **[ Stop Session ]** while active, cancelling any running timer or break cleanly.

## 4. Intervention Surfaces & Prompt Integration (Contextual at 00:00)

| **Tier Mode** | **Form Factor** | **Rest Prompt Message Handling** | **Dismissal & Failsafe Rules** |
| --- | --- | --- | --- |
| **Tier 1: Ambient Nudge** | Full-screen click-through layer (`ignoreCursor: true`) | **No message displayed.** Soft start chime + 1.8s Realme UI Horizon Light edge lighting (4 specular rails + multi-stop amber bloom). | Auto-resets work session after 1.85s. Dispatches micro-break toast to native Windows Action Center. Zero focus theft or click interruption. |
| **Tier 2: Simple Popup** | Floating Card (`520px` width, radius `24px`) over `50%` blur scrim | Displays active rest prompt (Curated or Custom). | `[ Got It ]` enforces a **300ms click/keystroke guard** (before becoming enabled/focused) + **60s inactivity auto-close**. 340ms enter / 240ms exit motion lifecycle. |
| **Tier 3: Timed Break** | Centered Modal (`520px` width, radius `24px`) over `50%` blur scrim | Displays active rest prompt above `[MM:SS]` countdown and `340 × 6px` progress bar. | Closes after `600ms` settle on completion chime. `Skip Break (Esc)` exits early. Moving mouse ($\ge 14\text{px}$) or typing after `600ms` grace swaps the prompt to a Lucide Eye icon + *"Rest your eyes"* and pulses the progress bar amber (`#feb635`), reverting after `1.5s` of calm. |
| **Tier 4: Strict Overlay** | Fullscreen `#0D0D0D`/72 Scrim with `backdrop-blur-xl` + `520px` Card (`24px` radius, `1.5px` border) | Large centered rest prompt above prominent `64px` countdown clock. | Background clicks & `Alt+F4`/`Cmd+W` blocked across all monitors. Un-dims on completion chime. Zero-flicker reveal handshake via `reveal_overlay_window`. Emergency exit: **Hold `Esc` for 10 seconds** (danger red glow transition, skips break and pauses for a **10-minute grace period**). |

## 5. Master Conditional Matrix

| **Feature / Element** | **Tier 1: Ambient** | **Tier 2: Simple Popup (Default)** | **Tier 3: Timed Break** | **Tier 4: Strict Overlay** |
| --- | --- | --- | --- | --- |
| **Hero Live Countdown** | Active (`MM:SS` / `HH:MM:SS`) | Active (`MM:SS` / `HH:MM:SS`) | Active (`MM:SS` / `HH:MM:SS`) | Active (`MM:SS` / `HH:MM:SS`) |
| **Work Duration Input** | Visible (`[hrs] : [min]`) | Visible (`[hrs] : [min]`) | Visible (`[hrs] : [min]`) | Visible (`[hrs] : [min]`) |
| **Break Duration Input** | **Hidden** | **Hidden** | **Visible (`[min] : [sec]`)** | **Visible (`[min] : [sec]`)** |
| **Start Alert Audio** | Active (3s cap) | Active (3s cap) | Active (3s cap) | Active (3s cap) |
| **Break-End Audio** | **Disabled / Dimmed (`inert`)** | **Disabled / Dimmed (`inert`)** | Active (3s cap) | Active (3s cap) |
| **Rest Prompts / Messages** | **Not displayed** | **Visible (Static)** | **Visible (Countdown)** | **Visible (Fullscreen)** |
| **Tray Hover Tooltip** | Displays remaining | Displays remaining | Displays remaining | Displays remaining |
| **Dismissal Trigger** | Auto (1.85s) | Click `[ Got It ]` (or 60s auto-close) | Timer hits 100% (or Skip `Esc`) | Timer hits 100% (Hold `Esc` 10s) |

# Intervention Modes & Behavioral States

## 1. Master Mode Comparison

| **System Dimension** | **Tier 1: Ambient Nudge** | **Tier 2: Simple Popup (Default)** | **Tier 3: Timed Break** | **Tier 4: Strict Overlay** |
| --- | --- | --- | --- | --- |
| **Best For** | Deep artistic focus (drawing, 3D viewport, coding, gaming). | General reading, writing, and layout design. | Structured eye strain relief (20-20-20 rule) and posture resets. | People who habitually ignore alerts or work through RSI pain. |
| **What You See** | **Realme UI Horizon Light Edge Glow** (4 specular rails + amber bloom, 1.8s, click-through). | Centered tip card (`520px` wide, `24px` radius) over `50%` blur scrim. | Centered card (`520px` wide, `24px` radius) with countdown progress bar over `50%` blur scrim. | All connected monitors dim with `60%` backdrop scrim and background blur (`520px` card). |
| **Break Timer Field** | Hidden (untimed). | Hidden (untimed). | **Visible** (`[ min ] : [ sec ]` duration). | **Visible** (`[ min ] : [ sec ]` duration). |
| **Sounds** | Soft start sound (silent if muted). | Soft start sound. | **Start tone + Finish chime.** | **Start tone + Finish chime.** |
| **How It Clears** | Auto-closes after `1.85s`. | Click **[ Got It ]** (or `60s` auto-close). | Closes after `600ms` settle at zero (or *Skip Break (Esc)*). | Unlocks on its own when timer hits zero. |
| **Safety Guard** | `ignoreCursor: true`; edge glow still fires if audio is muted. | `300ms` button guard + `60s` burn-in auto-close. | Typing / $\ge 14\text{px}$ mouse move swaps to Lucide Eye icon + *"Rest your eyes"* & pulses bar amber (`#feb635`). | **Hold `Esc` for 10 seconds** across any display to unlock (`10m` pause). |

## 2. Mode Specifications

### Tier 1: Ambient Nudge (Edge Glow & Sound)

```
[ Timer: 00:00 ]
       │
       ├────────────────────────┐
       ▼                        ▼
[ 1.8s Screen-Edge Glow ] [ Soft Start Chime ]
       │                        │ (Silent if muted)
       ├────────────────────────┘
       ▼ (1.85s completion)
[ Work Session Resets ]
```

- **Core Mechanic:** A non-intrusive cue combining a 1.8-second peripheral screen-edge glow across all 4 edges with a calm chime. On desktop, the overlay runs click-through and non-focusable (`ignoreCursor: true`, `focusable: false`), so cursor focus is never stolen and active pen/brush strokes remain uninterrupted.
- **Break Timer Field:** Hidden on the main setup screen.
- **Muted Audio Handling:** If system audio is muted or headphones are unplugged, the screen-edge glow still fires silently so the visual cue is never missed.

### Tier 2: Simple Popup (Conscious Acknowledgment) — [Default]

```
[ Timer: 00:00 ]
       │
       ▼
[ Start Chime + 520px Centered Card ]
       │
       ├── Card: Rotating ergonomic/custom prompt
       └── Button: [ Got It ] (300ms guard active; 60s auto-close)
       │
       ▼
[ Click "Got It" or 60s Inactivity ]
       │
       ▼
[ Card Closes ──► Session Resets ]
```

- **Core Mechanic:** Plays a calm start chime and presents a `520px` centered card over a `50%` blur scrim with an ergonomic or custom rest prompt. Stays open until acknowledged or dismissed for screen safety.
- **Break Timer Field:** Hidden on the main setup screen.
- **Anti-Twitch Guard:** The **[ Got It ]** button remains disabled and ignores clicks/keystrokes for the first `300ms` before focusing cleanly, preventing rapid typing from accidentally closing the card.
- **Burn-In Prevention:** If the user walked away right as Tier 2 triggered, the card automatically dismisses after `60s` of inactivity.

### Tier 3: Timed Break (Paced Countdown)

```
[ Timer: 00:00 ]
       │
       ▼
[ Start Chime Rings ]
       │
       ▼
[ Centered 520px Card ] ──► Typing / >=14px Mouse ──► Eye Icon + "Rest your eyes" + Amber Pulse
       │                 └── Skip Break (Esc) ──► Early Reset
       ▼ (Timer reaches 100%)
[ End Chime Plays ──► 600ms Settle ]
       │
       ▼
[ Card Auto-Closes ──► Session Resets ]
```

- **Core Mechanic:** A calm start tone sounds as a `520px` centered card begins counting down (default `3m`, or `1m` / custom). When complete, an upbeat chime plays and the card settles for `600ms` before auto-closing.
- **Break Timer Field:** Visible on setup screen as `[ min ] : [ sec ]`.
- **Cheating Reminder:** Non-modifier keypresses or pointer movements $\ge 14\text{px}$ (after an initial `600ms` grace window) temporarily swap the prompt to a **Lucide Eye icon + *"Rest your eyes"*** and pulse the progress bar amber (`#feb635`), reverting back to the active tip after `1.5s` of calm while the timer continues running.

### Tier 4: Strict Overlay (Desktop Dim / Lockout)

```
[ Timer: 00:00 ]
       │
       ▼
[ Start Chime Rings ]
       │
       ▼
[ All Displays Dim 60% + Blur ] ──► Emergency: Hold Esc 10s ──► Force Unlock (10m Pause)
  (Background & Alt+F4 blocked)
       │
       ▼ (Timer reaches 100%)
[ End Chime Plays ]
       │
       ▼
[ Screens Un-dim ──► Controls Restored ]
```

- **Core Mechanic:** Dims all connected displays with a `60%` backdrop scrim + background blur, centers a `520px` break card (`64px` clock), and blocks clicks and OS close shortcuts (`Alt+F4`/`Cmd+W`). Automatically unlocks all displays when the end chime rings.
- **Break Timer Field:** Visible on setup screen as `[ min ] : [ sec ]`.
- **Multi-Display Coverage:** Covers the primary display plus secondary monitor `#backdropScrimOverlay` windows, dynamically syncing monitor connect/disconnect changes every `2s` via `sync_overlay_monitors`. Clicking a secondary display re-focuses the main overlay.
- **Emergency Exit:** Holding `Esc` for **10 seconds** (either directly or forwarded from any secondary monitor) transitions the card glow/border to danger red, fills the red SVG progress ring, unlocks all displays, skips the break, and pauses tracking for **10 minutes**.

# Problem Discovery & Definition

### 1. The Core Issue: The Cost of Hyper-Focus

Entering a flow state is essential for deep work (Figma, DaVinci Resolve, Blender), but this hyper-focus causes "time blindness" and physical burnout:

| **Issue** | **Direct Impact** |
| --- | --- |
| **Digital Eye Strain**
    | Headaches, blurred vision, and dry eyes from fixed-distance screen staring.    |
| **Postural Fatigue**
    | Stiff necks, lower back aches, and locked shoulders from hours of leaning in.    |
| **Mental Brain Fog**
    | Drained cognitive energy disrupting daily routines and sleep cycles.    |

### 2. The Target Audience (User Persona)

| **Category** | **Description** |
| --- | --- |
| **Primary Persona**
    | Digital Creatives & Deep-Focus Knowledge Workers (UI/UX Designers, Video Editors, Developers, 3D Artists).    |
| **Behavioral Traits**
    | Wear headphones, run full-screen apps, rely on hotkeys, and stare at screens for 2 to 4 hours straight.    |
| **Key Motivation**
    | Want to stay healthy, but protect their flow state above all else; will delete apps that threaten productivity.    |

### 3. Domain & Platform

| **Platform Choice** | **Justification** |
| --- | --- |
| **Native Desktop App**
    | Windows first, macOS compatible.    |
| **Why Desktop?**
    | Mobile and smartwatch reminders require picking up a second device; browser tabs get silenced or lost. It must run at the OS level (Tauri or Electron) to monitor mouse/keyboard idle time and cleanly overlay creative tools.    |

### 4. Current Workarounds & Why They Fail

| **Existing Habit** | **Practical Reality** | **Failure Mode** |
| --- | --- | --- |
| **Mental Estimation** | Relying on personal internal awareness to know when to rest. | Fails completely because flow-state time blindness makes hours feel like minutes.    |
| **Phone / Smartwatch Alarms** | Setting periodic timers on a secondary handheld or wearable device. | Forces users to pick up another device, breaking context; alerts are quickly muted, dismissed, or ignored across the room.    |
| **Pain-Triggered Resting** | Only stepping away once neck stiffness, headaches, or burning eyes become unbearable.    | Purely reactive; physical fatigue and strain have already occurred by the time the user stops. |

### 5. Problem Statement

> Digital creatives suffer from severe eye strain, posture fatigue, and time blindness during deep-work sessions. Existing desktop break utilities fail because they lack contextual awareness—they are either too passive and effortlessly ignored, or too aggressive and disrupt critical workflows, forcing users to abandon them.
> 

### 6. Revised Success Metrics (BreakMark v1.0)

*Updated for v1.0 offline desktop architecture (replaces early draft metrics that referenced removed "Snooze" buttons and removed Presentation Shield). Pre-release QA verification is tracked in [QA.md](QA.md).*

#### A. Pre-Release Product & Quality Benchmarks
| **Pillar** | **Metric (Plain English)** | **Target Outcome** |
| --- | --- | --- |
| **Performance & Politeness** | Lightweight Installer & Low Idle Memory | Installer `< 15 MB`, idle RAM `< 40 MB`, idle CPU `< 0.5%`, and `0` external network requests (100% offline). |
| **Core Reliability** | Background Clock Accuracy & Break Fidelity | `< 1s` drift over a 45m minimized session; 100% pass across Tiers 1–4, snapshot-safe Preview, and two-stage Coffee Break resets via Windows OS notifications (`nativeOnly: true`). |
| **UX & Ergonomic Craft** | Fast Setup & Zero Accidental Dismissals | `< 15s` from first launch to starting a session; `0%` twitch dismissals (`300ms` Tier 2 lock, gentle Tier 3 eye-rest pulse, `10s` Tier 4 Escape hold); WCAG 2.2 AA contrast & keyboard navigation. |

#### B. Post-Launch Product Success Metrics (Real-World User Validation)
*Because BreakMark is 100% offline with zero telemetry or tracking servers, post-launch success is measured through beta check-ins, the in-app **Send Feedback** Google Form, and GitHub/download feedback.*

| **Post-Launch Metric** | **What Success Looks Like (Plain English)** | **How to Measure** | **Target** |
| --- | --- | --- | --- |
| **1. Perceived Ergonomic Relief** *(Core Mission)* | After 1–2 weeks of daily use, creatives feel noticeably **less eye strain, fewer headaches, and less neck stiffness**. | 1–5 comfort rating in *Send Feedback* / 2-week beta check-in | $\ge 4.0 / 5.0$ average |
| **2. "Coffee Break" Idle Trust Score** | Auto-pause feels smart and invisible — never firing a break alert 30s after sitting back down, and avoiding annoying false pauses. | Beta feedback & user reports on idle accuracy | `< 5%` reports of annoying false pauses/resets |
| **3. First-Time Install Smoothness** | Non-technical designers can download, pass Windows SmartScreen, install, and start their first session without getting stuck. | 5-user first-run observation + support reports | $\ge 90\%$ complete setup without help |
| **4. 7-Day Active Retention** | Users still keep BreakMark running at startup after their first week (proving it helps without annoying them into uninstalling). | Beta cohort 7-day follow-up | $\ge 60\%$ still active at Day 7 |
| **5. Break Tier Adoption Balance** | Users find a comfortable tier among Ambient, Popup, Timed, and Strict; the default (`45m Work / Tier 2 Popup`) feels right for most users. | Optional question in *Send Feedback* form | Majority stick with default or intentional tier |
| **6. Break Completion Sentiment** | Users actually rest during breaks instead of routinely hitting *Skip Break* or closing the app. | Beta survey / feedback form | Users report completing most scheduled breaks |
| **7. Zero "Trapped Screen" / Crash Rate** | Zero reports of a frozen screen dim, stuck Tier 4 overlay, or app crash. | GitHub Issues / feedback reports per 100 downloads | `0` stuck-screen or critical crash bugs |
| **8. Organic Recommendations (Word of Mouth)** | Creatives genuinely share BreakMark with teammates or communities. | GitHub stars, community shares, feedback quotes | Positive organic recommendations |

# Roadmap

| **Step** | **Phase Name** | **Primary Deliverable** | **Tools Used** |
| --- | --- | --- | --- |
| **1** | **Problem Discovery & Definition** | Core Problem Statement & The "Anti-Patterns" we refuse to build. | Chat / Notion |
| **2** | **Research & Scope Boundaries** | Competitor Breakdown, Constraints, and Scope Cap (Must-Haves vs. Exclusions). | Search & Chat |
| **3** | **Feature Ideation (HMW)** | How-Might-We statements translated into a strict 3-feature core spec. | Penpot / Chat |
| **4** | **MVP Logic Prototyping** | Functional state machine (timer, timed pause, triggers, alerts). | Google AI Studio |
| **5** | **Production Refinement & Packaging** | Modular code, polished desktop shell, and downloadable build. | Antigravity / Git |
| **6** | **Quality Assurance & Release Sign-Off** | Comprehensive Verification Report & Revised Success Metrics Scorecard (`QA.md`). | Antigravity / QA |

# Secondary Research & Insights

### Secondary Research Findings

| **Domain** | **Key Finding** | **Source** |
| --- | --- | --- |
| **Optometry** | 20-20-20 rule; screen focus drops blink rates by ~50%, drying eyes and locking muscles. | *PMC / NIH (Computer Vision Syndrome studies)* |
| **Cognitive Science** | Abrupt task interruptions cause severe attention residue, taking up to ~23m to recover focus. | *Dr. Gloria Mark (UC Irvine) & Dr. Sophie Leroy (2009)* |
| **Behavioral Psychology** | Missing artificial streaks triggers guilt and app abandonment (Abstinence Violation Effect). | *Marlatt & Gordon (Relapse / AVE behavioral model)* |
| **Work Rhythms (Telemetry)** | Top 10% most productive knowledge workers average 52m focused work followed by 17m rest (52/17 rule). | *Draugiem Group / DeskTime Telemetry Study (2014)* |
| **Cognitive Vigilance** | Attention suffers a sharp vigilance decrement at 40–50m; brief goal deactivation restores peak baseline. | *Dr. Alejandro Lleras (University of Illinois, Cognition 2011)* |
| **Ergonomics & Posture** | A 5–10m break is recommended after every 45–60m continuous monitor use to prevent Asthenopia and spinal compression. | *OSHA & NIOSH Computer Workstation Standards* |
| **Ultradian Cycles** | Mental alertness and deliberate practice peak within 45–60m focused blocks before fatigue sets in. | *Dr. K. Anders Ericsson & Dr. Nathaniel Kleitman* |
| **Community Feedback** | Apps firing alerts immediately after someone returns from an organic break get deleted. | *r/productivity & desk-worker forum sentiment* |
| **System Benchmarks** | Electron reminder utilities consume 150–300 MB idle RAM, lagging workstation software. | *Stretchly vs. Tauri runtime memory benchmarks* |

### Product & Design Insights

| **Focus Area** | **Core Insight** |
| --- | --- |
| **Screen Liberation** | True eye rest requires looking away from the monitor, not watching an on-screen countdown bar. |
| **Respect for Flow** | An interruption without warning feels like a crash; transitions into a break must be signaled early. |
| **The 45-Minute Sweet Spot** | 25m Pomodoro cuts flow too early; 1.5–2h grinds cause unnoticed eye/postural strain. 45m protects both deep focus and health. |
| **Dual Break Cadence** | Users alternate between quick hydration/eye resets (2–5m) and full recovery breaks (10–15m). |
| **Guilt-Free Utility** | Creative deadlines are unpredictable; failing an artificial daily streak punishes necessary reality. |
| **Contextual Awareness** | A timer that runs blindly while a user is away from their desk insults their intelligence. |
| **Workstation Politeness** | A background utility must never compete for the RAM needed by heavy creative software. |

# Primary User Research & Survey Findings

**Source:** Quick Work & Screen Break Survey (Google Forms - https://docs.google.com/forms/d/11wTExhXmNhryXainqWiBIXLklJTP3kTITb-19cgszzw/edit#responses , `r/SampleSize`)  
**Sample Size:** 10 responses

### 1. Quantitative Breakdown (n = 10)

| Category | Breakdown | Key Signal |
| :--- | :--- | :--- |
| **Desk Setup** | • **50%** (5/10): Laptop screen only<br>• **50%** (5/10): External / Multi-monitor setup (2 Laptop + External, 2 Dual Desktop, 1 Ultrawide) | Half of users work on constrained single screens; half need multi-display awareness so subtle cues aren't missed. |
| **Focus Session Length** | • **40%** (4/10): 1.5 to 2 hours<br>• **20%** (2/10): ~1 hour<br>• **20%** (2/10): 2+ hours (loses track of time)<br>• **10%** (1/10): 30–45 minutes<br>• **10%** (1/10): 20–25 minutes | **80%** work for 1+ hour before pausing. Classic 25-minute Pomodoro defaults are too frequent for natural desktop workflows. |
| **Break Duration** | • **50%** (5/10): 10–15 minutes (coffee/tea/proper reset)<br>• **30%** (3/10): 2–5 minutes (water/quick stretch)<br>• **10%** (1/10): Under 1 minute<br>• **10%** (1/10): ~1 hour (meal/reading break) | Users alternate between quick hydration/stretch breathers and longer 10–15 minute recovery breaks. |
| **Preferred Reminder Style** | • **40%** (4/10): Subtle cue (sound, screen glow, or taskbar blink)<br>• **40%** (4/10): Small dismissible popup card<br>• **30%** (3/10): Small skippable countdown timer<br>• **0%** (0/10): Bigger countdown timer (harder to skip) | **100%** of responses favored gentle, low-friction reminders over strict/aggressive timers. |
| **Prior App Experience** | • **90%** (9/10): Never used a break reminder app before<br>• **10%** (1/10): Found previous alerts/sounds startling or annoying | Most users are greenfield adopters building a new habit rather than switching from a competitor. |

---

### 2. Qualitative Insights

* **Zero Appetite for Aggressive Interruptions:** Even when given the option for a stricter, harder-to-skip timer, **0%** of respondents selected it. Users overwhelmingly prefer cues that respect their agency—split evenly between ambient peripheral cues (glow/sound) and lightweight, easily dismissible cards.
* **Greenfield Onboarding Opportunity:** With **90%** of respondents having never used a break reminder utility before, BreakMark does not need to over-index on complex power-user settings out of the box. First-run onboarding must feel effortless, calm, and self-explanatory.
* **Two Distinct Break Rhythms:** Open-ended responses (*"90-second quick break"* vs. *"1-hour meal/reading break"*) alongside the quantitative split confirm that users take two types of pauses: short **micro-breaks** (2–5 min) and **recovery breaks** (10–15 min).

---

### 3. Product Decisions & Direct Rationale (Fresh Install Defaults)

1. **Default Focus Interval: 45 Minutes**
   * **Decision:** Set default work session to **45 minutes** on fresh installations, supported by instant preset chips (`15m`, `30m`, `45m`, `60m`).
   * **Rationale:** 80% of surveyed users work for 1+ hours (rejecting 25m Pomodoro). Cognitive science (Dr. Lleras, 2011) and ergonomic standards (OSHA/NIOSH) identify 40–50 minutes as the critical threshold where vigilance drops and blink rates plunge by 66%. 45m respects deep flow while preventing strain *before* fatigue sets in. Preset chips provide instant flexibility for users who prefer shorter or longer blocks.

2. **Default Intervention Mode: Tier 2 (Simple Popup Card)**
   * **Decision:** Set **Tier 2 (Simple Popup Card)** as the default intervention on fresh installations.
   * **Rationale:** 80% of respondents favored low-friction reminders (40% subtle ambient, 40% dismissible popup card; 0% wanted strict lockouts). Because Tier 2 is untimed (`[ Got It ]` button with rotating tips and no countdown clock), the break duration input is hidden on first launch. This completely removes configuration friction for the 90% first-time adopters, allowing them to start immediately without configuring a break timer.

3. **Dual Break Presets: Quick Breather (3m) & Proper Reset (10m)**
   * **Decision:** Provide **3m** and **10m** presets that dynamically reveal when selecting Timed Tiers (Tier 3 or 4).
   * **Rationale:** Directly mirrors survey data where 30% take quick breathers (2–5m) and 50% take full recovery resets (10–15m). 10 minutes gives ample time to step away and hydrate without losing task context.

4. **Multi-Monitor Support**
   * **Decision:** Prompts appear on the active cursor display; secondary screens dim via `sync_overlay_monitors` during Tier 4.
   * **Rationale:** Directly supports the 50% of users working on multi-monitor/ultrawide setups.

5. **Persistence (Learned Preferences)**
   * **Decision:** Defaults (`45m Work / Tier 2 Popup`) apply only on initial install. All user adjustments immediately auto-save to `localStorage` (`breakmark_settings_v1`) and persist across all subsequent cycles.

# Stretchly Audit

---

### 1. Overview & Technical Footprint

- **Platform:** Cross-platform (Windows, macOS, Linux) built on Electron.
- **Resource Cost:** Disproportionately heavy for a background utility (~100 MB installer, ~500 MB disk footprint).
- **Core Philosophy:** Enforces both optometric eye micro-breaks and physical posture long breaks.

---

### 2. Tab-by-Tab UX Breakdown

#### Tab 1: Settings (System & Behavior Defaults)

- **First-Run Misalignment:** Defaults to general system options (*Start on login*, *Languages*) rather than the primary utility: setting break intervals.
- **Display Control:** Lets users choose between windowed prompts or complete fullscreen dimming.
- **Multi-Display Support:** Extends prompts across all active monitors, preventing blind spots in multi-display workstations.
- **Clear Idle Terminology:** Accurately labels idle behavior (*"Breaks are paused if system is idle"*), resolving the ambiguity found in Big Stretch.
- **Safety Mechanism:** Includes a **Restore Defaults** action to recover from misconfigured settings.

#### Tab 2: Schedule (Dual Engine & Strictness)

- **Dual-Tier Model:** Splits scheduling into **Mini Breaks** (seconds) and **Long Breaks** (minutes).
- **Input Friction:** Uses stepped sliders rather than direct numeric inputs, making specific custom durations awkward to set.
- **Strict Mode:** Completely strips the visible **Skip** button to prevent bypassing breaks.
- **Trap State:** Lacks an on-screen exit explanation if a user accidentally triggers an extended strict break (hiding the emergency `Ctrl + X` shortcut).

#### Tab 3: Themes & Audio

- **Visual Polish:** Modern typography with curated color palettes (*Snow White*, *Coffee White*) and dark mode.
- **Audio Limitations:** Provides sound selection, but omits an inline volume slider (forcing users to adjust global system volume or JSON config files).

#### Tab 4: About

- General open-source attribution, contributor credits, and JSON config file links.

---

### 3. Key UX Strengths to Adopt

- **Transparent System Copy:** Clearly communicates *"monitor system idle time"* without vague terms like "away."
- **Multi-Screen Presence:** Ensuring prompts display across all active screens is essential for desktop multi-monitor workflows.
- **Visual Theming:** Clean typography, generous whitespace, and purposeful dark/light themes make notifications feel like modern software rather than system errors.

---

### 4. Critical UX Failures to Avoid

- **The "Ghost Launch" (Zero Feedback):** Opening from desktop without a window or toast leaves the user wondering if the app launched at all.
- **Electron Bloat:** A 500 MB footprint for a basic timer is a non-starter for performance-conscious creators.
- **Misplaced Primary Utility:** The timer schedule must never be secondary to generic system settings.
- **Slider Inflexibility:** Sliders add visual novelty but remove the speed and precision of manual text entry.
- **The Strict Mode Prison:** Never remove escape controls without displaying an emergency bypass key.

---

### 5. Architectural Takeaways for Our App

1. **Lightweight Core:** Target a native or lean framework (like Tauri) to avoid the 500 MB Electron memory penalty.
2. **Direct First-Run Experience:** Launch immediately into the primary timer dashboard on first run, with a clear confirmation toast when running minimized.
3. **Precise Input Controls:** Default to clean numeric entry (`HH:MM:SS` or direct minute fields) instead of loose sliders.
4. **Unified Break Model:** Provide a single, direct session-to-break rhythm (e.g., 30m work $\rightarrow$ 5m break) rather than forcing users to juggle two competing timer loops.