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
- **Missing Transitional Nudge:** Lacks a subtle 60-second ambient pre-warning before firing an interruption, causing abrupt pop-ups to cut into active typing or precision design work.# Break Remainder App - PRD

[Roadmap](Roadmap%203e64457121ca805d9febc23fa19d8bf5.md)

[Problem Discovery & Definition](Problem%20Discovery%20&%20Definition%203e64457121ca807fa8eef7355cb92e13.md)

[Competitive Audit](Competitive%20Audit%203e84457121ca80ddbcd0ea992aaf492e.md)

[Secondary Research & Insights](Secondary%20Research%20&%20Insights%203e84457121ca805e9d25dc9284555aa1.md)

[Final Updated Feature Specification](Final%20Updated%20Feature%20Specification%203e94457121ca809583afe962dbd8b443.md)

[Flows, Tiers, IA](Flows,%20Tiers,%20IA%203e94457121ca80e2b17ade940a9a2a0b.md)# Big Stretch Reminder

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
- **Missing Transitional Nudge:** Lacks a subtle 60-second ambient pre-warning before firing an interruption, causing abrupt pop-ups to cut into active typing or precision design work.# Break Remainder App - PRD

[Roadmap](Roadmap%203e64457121ca805d9febc23fa19d8bf5.md)

[Problem Discovery & Definition](Problem%20Discovery%20&%20Definition%203e64457121ca807fa8eef7355cb92e13.md)

[Competitive Audit](Competitive%20Audit%203e84457121ca80ddbcd0ea992aaf492e.md)

[Secondary Research & Insights](Secondary%20Research%20&%20Insights%203e84457121ca805e9d25dc9284555aa1.md)

[Final Updated Feature Specification](Final%20Updated%20Feature%20Specification%203e94457121ca809583afe962dbd8b443.md)

[Flows, Tiers, IA](Flows,%20Tiers,%20IA%203e94457121ca80e2b17ade940a9a2a0b.md)# Big Stretch Reminder

### 1. Overview & Architecture

- **Platform:** Native Windows Utility (runs from the System Tray).
- **Core Value:** Low-resource, straightforward interval reminder that respects system idle time.
- **Key Layout Pattern:# Competitive Audit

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
4. **Straightforward Single-Loop Logic:** Maintain a straightforward, unified break schedule with clear idle detection status rather than having 2 break (long & short).# Core User Flows

## Flow 1: Setup & First Launch (Onboarding)

How a user configures their focus rhythm on first run.

```
[ Launch App ]
      │
      ▼
[ Main Window Opens ] ──► (Defaults: Tier 3 Timed, 30m Work, 05m Break)
      │
      ├── Select Intervention Tier (Tiers 1 to 4)
      ├── Set Work Session [HH:MM]
      ├── Set Break Duration [MM:SS] (Tiers 3 & 4 only)
      ├── [ Preview Break ] (Optional verification)
      │
      ▼
[ Click "Start Session" ]
      │
      ▼
[ Window Closes to Tray ] ──► (Runs silently in background)
```

| **Step / Feature** | **System Behavior** | **Guardrail / Rule** |
| --- | --- | --- |
| **First Run Defaults** | Preloads **Tier 3 (Timed)**, **30m Work**, **05m Break**. | Instant one-click start without mandatory setup friction. |
| **Dynamic Inputs** | **Tiers 1 & 2:** Hides Break Duration.

**Tiers 3 & 4:** Shows Break Duration `[MM:SS]`. | Prevents irrelevant inputs for untimed tiers. |
| **Input Validation** | Entering `00:00` highlights field in amber. | Disables *Start Session*; displays: *"Minimum session is 1m."* |
| **Global Preview** | `[ Preview Break ]` fires active tier's alert and chimes. | Immediate on-demand visual and audio test. |
| **Session Start** | Closes main window cleanly to OS system tray. | Background operation; tooltip tracks active timer. |
|  |  |  |

## Flow 2: The Break Loop (By Selected Tier)

What happens when the work session reaches `00:00`, split across the four tiers.

```
[ Work Session Active ] ──► (Tray tooltip shows remaining time)
        │
        ▼ (Timer hits 00:00)
┌───────┴───────┬───────────────┬───────────────┐
▼               ▼               ▼               ▼
[ Tier 1 ]      [ Tier 2 ]      [ Tier 3 ]      [ Tier 4 ]
 Ambient         Popup           Timed           Strict
│               │               │               │
▼ (Chime)       ▼ (Click)       ▼ (Countdown)   ▼ (Lockout)
└───────┬───────┴───────────────┴───────────────┘
        │
        ▼
[ Next Session Starts ]
```

| **Tier Mode** | **Trigger & Visual Behavior** | **Dismissal / Completion** | **Active Guardrail** |
| --- | --- | --- | --- |
| **Tier 1: Ambient** | Soft chime sounds; tray icon pulses for 2s. | Auto-resets work session immediately. | **Zero Takeover:** Never steals window focus or shows popups. |
| **Tier 2: Popup** | Soft chime; centered modal with ergonomic tip. | User clicks **[ Got It ]**. | **Anti-Twitch Guard:** 300ms click/key block on appearance. |
| **Tier 3: Timed** *(Default)* | Start chime; modal displays 5m countdown bar. | Auto-closes on break-end chime. | **Cheating Pulse:** Inputs pulse bar amber (*"Rest your eyes"*). |
| **Tier 4: Strict** | Start chime; all displays dim 80%; inputs blocked. | Auto-un-dims on break-end chime. | **Emergency Override:** Hold `Esc` for 3s to force unlock. |

## Flow 3: Natural Break / Away From Desk (AFK)

How the app respects real-world departures (coffee runs, restroom, stepping away).

```
[ Working at Computer ]
        │
        ▼ (3 Minutes Inactive)
[ Session Pauses Automatically ]
        │
        ▼ (User Returns / Input Detected)
[ Away Time Check ]
        ├── Away < Break Duration ──► Resume Session (Keep remaining time)
        └── Away ≥ Break Duration ──► Reset Session (Fresh 30m interval)
```

| **Inactivity Check** | **System Outcome** | **Operational Rule** |
| --- | --- | --- |
| **Inactivity Trigger** | Work timer pauses after 3 minutes idle. | Monitored via OS hook (`GetLastInputInfo`); tray tooltip updates. |
| **Away < Break Length** | Resumes active session where paused. | Keeps elapsed focus time intact; no break credit awarded. |
| **Away** $\ge$ **Break Length** | Resets session to fresh interval. | Triggered if away $\ge$ 5m (Tiers 1–2) or $\ge$ break length (Tiers 3–4); shows quiet toast. |

## Flow 4: Hardware & System Protections

Automatic system-level safeguards preventing disruptions, screen burn-in, or state loss.

```
[ OS Trigger Event ] ──► [ Execute Silent Safeguard ]
```

| **Trigger Event** | **System Condition** | **Automatic Safeguard Action** |
| --- | --- | --- |
| **Fullscreen Shield** | Active presentation, screen-share, or game. | Downgrades break intervention to an ambient tray pulse. |
| **Abandoned Mid-Break** | Modal triggers while user is away from desk. | Auto-closes card after 60s of zero input to prevent display burn-in. |
| **Display Disconnect** | External monitor unplugged mid-break. | Re-centers active modal onto primary display immediately. |
| **Sleep / Lid Close** | Laptop wakes from suspended sleep state. | Resets session timer cleanly without firing stacked or queued alarms. |# Final Updated Feature Specification

# Feature Specification & Scope

## 1. Scope Boundaries (Strictly Out of Scope)

| **Excluded Feature** | **Rational Grounding** |
| --- | --- |
| **No Delay / Postpone Actions** | Closes the loophole where users repeatedly click "Delay 5m" and work through a 2-hour strain block. |
| **No Gamified Streaks or Scores** | Eliminates guilt-driven uninstalls caused by missing artificial daily goals during urgent deadlines. |
| **No Inescapable OS Lockouts** | Prevents system hijacking and broken workflows during precision drawing or rendering. |
| **No Dual-Clock (Micro vs. Macro) Timers** | Removes the configuration fatigue of managing two competing background clocks. |

## 2. Master Feature Inventory

| **Feature** | **Plain-English Summary** |
| --- | --- |
| **Asymmetric Segmented Inputs** | `[HH:MM]` for work sessions; `[MM:SS]` for breaks, plus one-click preset chips. |
| **Unified Single Loop** | A single `Work -> Rest -> Repeat` cadence with no parallel background timers. |
| **Smart Idle Detection & Auto-Reset** | Pauses session after 3m of zero input; auto-resets if away $\ge$ break duration. |
| **Centered Bottleneck Modal** | Clean, non-snoozeable reminder card featuring rotating physical tips. |
| **Protected Dismissal** | 300ms button cooldown on popup; instant `Esc` tap disabled (2s hold required to exit). |
| **Dual-Boundary Audio Chimes** | Calm prompt sound when break starts; distinct chime when break time finishes. |
| **Persistent Global Preview** | On-demand button to test alert visuals and chimes without waiting for a timer to elapse. |
| **System Tray Residency** | Lives in the OS tray with live tooltip status and a right-click pause toggle. |
| **Tauri Native Runtime** | Sub-15 MB installer footprint and under 40 MB idle RAM consumption. |

## 3. Technical & Behavioral Mechanics

### Asymmetric Segmented Inputs

- **Input Masks:** Work sessions accept only `[ HH ] : [ MM ]`. Breaks accept `[ MM ] : [ SS ]`.
- **Rationale:** Work intervals are coarse blocks (e.g., 30m, 50m), while clinical eye rests (20-20-20 rule) require short, precise second increments (20s, 30s).
- **Preset Chips:** Quick-select chips (`20m`, `30m`, `45m` for work; `20s`, `5m` for breaks) fill inputs with a single click.

### Unified Single Loop

- **Cadence Flow:** Operates on a single alternating cycle: `Work Interval -> Break Duration -> Repeat`.
- **Zero Competing Clocks:** Eliminates parallel micro/macro counters so the user never has to figure out which timer is currently running.

### Smart Idle Detection (`GetLastInputInfo`) & Auto-Reset

- **Inactivity Pause:** If no mouse or keyboard activity is detected for 3 consecutive minutes, the session clock pauses and the UI updates to: `Status: Paused (Idle for 3m)`.
- **Natural AFK Break Reset:** If total inactivity reaches or exceeds the configured break duration, the app marks the break as complete and resets the work session to zero when the user returns.

### Centered Bottleneck Modal

- **Intervention Layout:** A focused desktop overlay with a rotating physical reminder (e.g., *"Focus on an object 20 feet away,"* *"Roll your shoulders"*).
- **Single Clear Action:** Contains only one primary button: **"Take Break"** (or **"Got It"**). No delay or snooze options exist.

### Protected Dismissal Logic

- **Click Debounce:** The primary action button includes a mandatory 300ms click-block upon appearance to prevent accidental double-click dismissals.
- **Esc Key Guardrail:** A single tap of the `Esc` key is ignored. Emergency bypass requires an intentional 2-second hold on `Esc`.

### Dual-Boundary Audio Chimes

- **Boundary 1 (Break Start):** A soft, low-frequency tone signals the onset of the rest period.
- **Boundary 2 (Break Finish):** An uplifting, distinct completion chime sounds when the timer finishes.
- **Screen Liberation:** Allows users to close their eyes or step away from the desk without needing to watch an on-screen timer.

### Persistent Global Preview

- **Verification Pattern:** A dedicated **"Preview Break"** action sits on the main setup view.
- **Direct Inspection:** Clicking triggers the modal and audio sequence immediately, removing guesswork about how alerts look or sound.

### System Tray Residency & Background State

- **Tray Minimization:** Closing the setup window minimizes the app to the system tray rather than quitting the process.
- **Status Tooltip:** Hovering over the tray icon displays the active state (e.g., *"Focus: 18m remaining"* or *"Paused: Idle"*).
- **Context Menu:** Native right-click menu provides quick access to `Open`, `Pause / Resume`, and `Quit`.

### Tauri Native Runtime

- **Resource Preservation:** Built via Tauri to run inside a native webview, keeping idle memory under 40 MB RAM and installer size under 15 MB.
- **System Politeness:** Leaves memory and CPU threads entirely open for heavy creative suites (Figma, Blender, DaVinci Resolve).# Flows, Tiers, IA

[Core User Flows](Core%20User%20Flows%203e94457121ca80588e99fc23fff5cd96.md)

[Intervention Modes & Behavioral States](Intervention%20Modes%20&%20Behavioral%20States%203e94457121ca8088b6b6d3f45faa52cd.md)

[Information Architecture](Information%20Architecture%203e94457121ca800080d0ff0833899162.md)# Information Architecture

## 1. System Ecosystem & Surface Topology

```
                     [ Desktop OS Environment ]
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
   [ Surface 1 ]              [ Surface 2 ]              [ Surface 3 ]
    SYSTEM TRAY              MAIN CONTROL HUB        INTERVENTION SURFACES
 (Always Resident)        (520 × 440 Desktop Shell)   (Contextual at 00:00)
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
  ├── 1.0 SYSTEM TRAY
  │     ├── 1.1 Hover: Dynamic Status Tooltip
  │     ├── 1.2 Left-Click: Toggle Main Window
  │     └── 1.3 Right-Click Menu
  │           ├── [ Status Pill ] (Read-only)
  │           ├── "Take Break Now"
  │           ├── "Pause Timer" ──► [ 30m | 1h | Tomorrow ]
  │           ├── "Open Settings"
  │           └── "Quit"
  │
  ├── 2.0 MAIN CONTROL HUB (520 × 440 px)
  │     ├── 2.1 Window Header Bar
  │     │     ├── Brand Mark & App Name
  │     │     ├── Live Status Indicator
  │     │     └── Window Controls [ Minimize | Close ]
  │     │
  │     ├── 2.2 Segmented Tab Navigation
  │     │     ├── [ TAB 1: TIMER SETUP ]
  │     │     │     ├── Hero Live Countdown
  │     │     │     ├── Intervention Tier Selector [ Ambient | Popup | Timed | Strict ]
  │     │     │     ├── Work Duration Group [ HH:MM Input + Presets ]
  │     │     │     └── Break Duration Group [ MM:SS Input + Presets ]*
  │     │     │
  │     │     ├── [ TAB 2: SOUNDS & PROMPTS ]
  │     │     │     ├── Start Alert Chime [ Dropdown / Upload + Volume + Test ]
  │     │     │     ├── Break-End Chime [ Dropdown / Upload + Volume + Test ]*
  │     │     │     ├── Rest Prompts [ Curated Tips vs. Custom Messages ]
  │     │     │     └── Pre-Break Alert [ 1m Tray Pulse Toggle ]
  │     │     │
  │     │     └── [ TAB 3: ADVANCED ]
  │     │           ├── Auto-Pause on Away [ Toggle + 3m Stepper ]
  │     │           ├── Presentation Shield [ Toggle ]
  │     │           └── Launch at Startup [ Toggle ]
  │     │
  │     └── 2.3 Persistent Sticky Footer
  │           ├── [ Preview Break ]
  │           ├── [ ⏸ Pause / ▶ Resume ]
  │           └── [ Start Session / Stop Session ]
  │
  └── 3.0 INTERVENTION SURFACES (Contextual at 00:00)
        ├── 3.1 Tier 1: Ambient Nudge
        │     ├── Screen-Edge Border Glow
        │     ├── 2s Tray Pulse
        │     └── Soft Chime
        │
        ├── 3.2 Tier 2: Simple Popup
        │     ├── Floating Card (380 × 220 px)
        │     ├── Rest Prompt Text
        │     └── [ Got It ] Button
        │
        ├── 3.3 Tier 3: Timed Break Modal
        │     ├── Floating Modal (420 × 280 px)
        │     ├── Rest Prompt Text
        │     ├── Countdown Timer [ MM : SS ]
        │     ├── Progress Bar
        │     └── [ Skip Break ]
        │
        └── 3.4 Tier 4: Strict Overlay
              ├── Fullscreen 80% Scrim (All Monitors)
              ├── Rest Prompt Text
              ├── Centered Countdown Timer [ MM : SS ]
              └── "Hold ESC for 3s to exit"
```

## 3. Surface Specifications & Behavioral Logic

### Surface 1: System Tray Interface

```
[ Tray Icon ]
     ├── Hover ────────► "Break in 14 mins (Tier 3: Timed)"
     ├── Left-Click ───► Toggle Main Control Hub (Open / Minimize)
     └── Right-Click ──► Context Menu
           ├── [ Status: Focusing (14m left) ]
           ├── Take Break Now
           ├── Pause Timer ──► [ 30 min | 1 hour | Until Tomorrow ]
           ├── Open Settings
           └── Quit FocusUtility
```

| **Interaction / Item** | **Element Type** | **System & Operational Logic** |
| --- | --- | --- |
| **Hover Tooltip** | System Readout | • **Session Active:** `"Break in [X] mins ([Tier Name])"`

• **Session Paused:** `"Paused (Idle for [X]m)"`

• **Session Inactive:** `"No active session — Click to configure"` |
| **Left-Click** | Gesture | Toggles Main Control Hub between foreground active and minimized to tray. |
| **Take Break Now** | Action CTA | Bypasses remaining focus time, immediately triggers the active tier's rest surface, and resets the work interval. |
| **Pause Timer** | Flyout Menu | Pauses work clock and suspends the OS idle-detection loop for selected duration (`30 min`, `1 hour`, `Until Tomorrow`). |
| **Open Settings** | Navigation | Opens and centers the Main Control Hub on the primary monitor. |
| **Quit** | Destructive | Exits the app, kills daemon, and unhooks OS background listeners. |

### Surface 2: Main Control Hub (520 × 669 px Fixed)

#### A. Window Shell & Hero Countdown (Tab 1 Active)

```
┌─────────────────────────────────────────────────────────────┐ [520px]
│ [●] BreakMark Hub                     [● Active]       — □ ✕│  <-- TitleBar
├─────────────────────────────────────────────────────────────┤
│    [⏱ Timer]       [🔊 Sounds & Alerts]      [⚙ Advanced]    │  <-- Tabs
│   ═════════════ (Amber indicator underline)                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  FOCUS SESSION                      ● ACTIVE        │   │
│   │                                                     │   │
│   │                      25:00                          │   │  <-- Hero Timer
│   │                    [min : sec]                      │   │     (472x132px)
│   └─────────────────────────────────────────────────────┘   │
│                                                             │
│   INTERVENTION TIER                                         │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ [ Ambient ]  [ Popup ]  [[ Timed ]]  [ Strict ]     │   │  <-- Tier Bar
│   └─────────────────────────────────────────────────────┘   │     (472x57px)
│                                                             │
│   WORK DURATION                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ [ - ]  [ 25 ] mins  [ + ]    | (20m) (30m)* (45m) (60m) │   │  <-- Work Row
│   └─────────────────────────────────────────────────────┘   │     (472x48px)
│                                                             │
│   BREAK DURATION  (Dynamically hidden on Ambient & Popup)   │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ [ - ]  [ 05 ] mins  [ + ]    | (20s) (02m)  (05m)* (10m)│   │  <-- Break Row
│   └─────────────────────────────────────────────────────┘   │     (472x48px)
│                                                             │
├─────────────────────────────────────────────────────────────┤
│   [ 👁 Preview ]         [ ⏸ Pause ]      [ ▶ Start Focus ]  │  <-- Footer
└─────────────────────────────────────────────────────────────┘     (472x44px)
```

#### B. Component Logic: Tab 1 (Timer Setup)

| **Component** | **Format / Mask** | **Rules & Dynamic Logic** |
| --- | --- | --- |
| **Hero Live Countdown** | Typographic Display (`54px` JetBrains Mono 500) | • Positioned at the top of Tab 1 inside the Hero Card (`472 × 132px`, radius `8px`).<br>• Shows live tabular numerals `[ MM : SS ]`. When stopped, displays target.<br>• Dynamic status pill indicates active state (*"FOCUS SESSION"*, *"BREAK IN PROGRESS"*, *"SESSION PAUSED"*). |
| **Intervention Tier** | 4-Option Segmented Control (`472 × 57px`) | • Single-select: `Ambient`, `Popup`, `Timed` *(default)*, `Strict`.<br>• Selecting `Ambient` or `Popup` dynamically unmounts/hides the Break Duration field.<br>• **Tooltip Architecture:** Windows 11 Fluent Standard `700ms` dwell delay. Edge alignment (`left: 0` on Tier 1 Ambient, `right: 0` on Tier 4 Strict) strictly prevents window clipping.<br>• Hardware-accelerated glider indicator. |
| **Work Duration Input** | Stepper Well (`[ - ] [ MM ] [ + ]`) + Preset Chips | • Range: `15m` to `90m` in 5m steps. Preset chips (`20m`, `30m`, `45m`, `60m`) populate values instantly.<br>• **Validation Guard:** Values `< 1m` or `> 90m` are clamped; updates state and persists automatically. |
| **Break Duration Input** | Stepper Well (`[ - ] [ MM / SS ] [ + ]`) + Preset Chips | • Range: `20s` to `15m`. Preset chips (`20s`, `2m`, `5m`, `10m`) populate values instantly.<br>• **Dynamic Visibility:** Automatically hidden when `Ambient` or `Popup` tier is active; revealed for `Timed` and `Strict`. |

#### C. Component Logic: Tab 2 (Sounds & Prompts)

```
┌─────────────────────────────────────────────────────────────┐ [520px]
│  START SOUND                                                │
│  [ Zen Chime (Default)         ▼ ]   [ ▶ ] Play Test        │
│  ───●─────────────────────── [ 70% ] Volume                 │
│                                                             │
│  END SOUND (EYES-OFF SIGNAL)                 [EYES-OFF]     │
│  [ Zen Chime (Default)         ▼ ]   [ ▶ ] Play Test        │
│  ────────●────────────────── [ 80% ] Volume                 │
│                                                             │
│  ⚠ MUTE SAFEGUARD ACTIVE: Sound muted (0%).                 │
│  Please watch your screen for break completion.             │
│  (Conditionally displayed when end volume == 0%)            │
│                                                             │
│  REST PROMPTS                                               │
│  [ Built-in Library ]  |  [ Custom Phrases ]                │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Add custom reminder...                  0/60    [ + ] │  │  <-- Hybrid Capsule
│  └───────────────────────────────────────────────────────┘  │     (48px -> 78px)
│                                                             │
│  [ Take 3 deep breaths... ✕ ]  [ Roll shoulders ✕ ]         │  <-- Pill Cloud
│  (Chips max 220px with ellipsis; click to open Edit Modal)   │
│                                                             │
│  PRE-BREAK HEADS-UP NOTIFICATION                            │
│  [X] Dispatches gentle OS toast 30s before break triggers   │
└─────────────────────────────────────────────────────────────┘
```

| **Component** | **Control Type** | **Logic & Behavioral Rules** |
| --- | --- | --- |
| **Start Alert Audio** | Custom Dropdown + Slider (`0–100%`) + Play Test | • Procedural Web Audio API: 6 synthesizers (`Zen Chime` *(top option & default)*, `Subtle Bell`, `Gentle Gong`, `Digital Pip`, `Double Ping`, `Resonance`).<br>• External Asset Drop-In: Supported via `public/sounds/` with `README.md` guide.<br>• Clamped to 3.0s max duration. |
| **Break-End Audio** | Custom Dropdown + Slider (`0–100%`) + Play Test | • Procedural Web Audio API: `Zen Chime` *(top option & default)*.<br>• **State Guard:** Disabled and dimmed when `Ambient` or `Popup` tier is active.<br>• Clamped to 3.0s max duration. |
| **Volume Sliders & Mute Safeguard** | Range Track (`0–100%`) | • Real-time gradient fill matching slider thumb position.<br>• If End Volume is `0%`, surfaces dynamic amber warning: *"Sound muted: Watch the screen for break completion."* |
| **Hybrid Auto-Expanding Input Box** | Responsive Capsule (`#phraseInputCapsule`) | • **Resting State (0–37 chars):** `48px` single row. Textarea is single-line (`22px` height, no resize).<br>• **Expanded State (38–60 chars):** Smoothly expands to `78px` 2-line column layout (`.is-expanded`, `160ms ease`). Textarea expands to `38px` across full width; counter and Add button move to bottom-right.<br>• **Reset:** Backspacing $< 34$ chars or pressing `Enter` submits phrase, resets to `0/60`, and collapses capsule back to `48px`.<br>• **WCAG 2.2 AA Contrast:** Counter and placeholder use `#a1a1aa` (`zinc-400`, **6.72:1 contrast** on `#1a1a1a`). Amber warning ($\ge 54$ chars) in `#feb635` (**10.5:1 contrast**). |
| **Custom Reminder Messages CRUD** | Pill Cloud (`.bm-phrases-cloud`) + Edit Modal (`#modalEditPhrase`) | • **Create:** Up to 8 phrases via hybrid input capsule.<br>• **Read:** Pill chips with `max-width: 220px` ellipsis. Hover tooltip displays full text.<br>• **Delete:** Dedicated `×` button on chip with red danger hover state.<br>• **Update / Edit:** Clicking chip opens full-screen dimmed Edit Modal (`fixed inset-0 z-50 bg-black/60 backdrop-blur-md`):<br>  - Card: `440px` width, strict `24px` radius (`var(--semantic-modal-radius)`), padding `24px 28px`.<br>  - Header: Section Header Token applied to title (`11px Roboto 400`, `0.44px` spacing, `rgba(255,255,255,0.5)`, uppercase).<br>  - Field: 2-line `<textarea>` (`maxlength="60"`, `13px Roboto`, `#ffffff`).<br>  - Counter: Tabular `XX/60` in `#a1a1aa` (6.72:1 contrast).<br>  - Actions: Cancel & Save Changes (Save disabled until input is modified and valid). `Enter` to save, `Escape` to cancel. |
| **Pre-Break Heads-Up** | Toggle Switch (`36 × 20px`) | Dispatches gentle OS notification toast 30s before break triggers. |

#### D. Component Logic: Tab 3 (System Harmony)

| **Control** | **Type** | **Operational Logic** |
| --- | --- | --- |
| **AFK Auto-Pause** | Checkbox Toggle + Stepper (`[ 3 ]` mins) | • Default: Active at `3 minutes`.

• Pauses focus countdown after 3 minutes of zero mouse/keyboard input via OS idle hook.

• **Natural Reset Rule:** If user is away for $\ge$ break duration, returning to the desk resets session to zero with toast: *"Welcome back. Session refreshed."* |
| **Presentation Shield** | Checkbox Toggle | Suppresses modals/lockouts during full-screen apps, screen sharing, or presentations, converting them to silent tray pulses. |
| **Minimize to Tray on Close** | Checkbox Toggle | • Default: Active (`true`).<br>• **Enabled:** Clicking the window `✕` close button minimizes the window to the system tray while keeping the focus clock/break daemon actively running in the background.<br>• **Disabled:** Clicking `✕` stops any active timer and terminates session cleanly. |
| **Startup Launch** | Checkbox Toggle | Automatically adds app to system startup registry. |
| **Send Feedback Action** | Label Button (Footer Right) | Temporarily hidden (`hidden` class) for initial launch release to prevent visual bloat, keeping the markup and handlers intact for subsequent releases. |

#### E. Persistent Sticky Footer (Auto-Save Architecture)

```
├─────────────────────────────────────────────────────────────┤
│  [ Preview Break ]       [ ⏸ Pause ]       [ Start Session ]│
│  (Ghost / Outline)       (Ghost / Outline) (Filled Primary) │
└─────────────────────────────────────────────────────────────┘
```

- **No "Save Changes" Button:** All adjustments to inputs, tiers, sounds, and toggles auto-save instantly to local configuration storage.
- **[ Preview Break ]:** Immediately triggers the active tier's visual surface and audio chime for verification.
- **[ ⏸ Pause / ▶ Resume ]:** Secondary outline CTA. Freezes/resumes the running clock. Disabled before a session has ever started.
- **[ Start Session / Stop Session ]:** Primary filled CTA. Toggles active session loop. When running, button shifts styling to indicate active state (`[ Stop Session ]`).

## 4. Intervention Surfaces & Prompt Integration (Contextual at 00:00)

| **Tier Mode** | **Form Factor** | **Rest Prompt Message Handling** | **Dismissal & Failsafe Rules** |
| --- | --- | --- | --- |
| **Tier 1: Ambient Nudge** | Zero window footprint | **No message displayed.** Strictly audio chime + 1.8s Realme UI Horizon Light edge lighting (4 specular rails + multi-stop amber bloom). | Automatic instant reset. Zero clicks or interactions required. |
| **Tier 2: Simple Popup** | Floating Card (440 × 304 px, radius `24px`) | Displays active rest prompt (Curated or Custom). | `[ Got It ↵ ]` button enforces a **300ms click/keystroke debounce** so fast typing doesn't accidentally dismiss it. |
| **Tier 3: Timed Break** | Centered Modal (440 × 367 px, radius `24px`) | Displays active rest prompt above the active `[MM:SS]` countdown progress bar (`340 × 6px`). | Auto-closes on completion chime. Mouse/keyboard movement turns bar amber (`progress-cheating-pulse`). `Skip Break (Esc)` natural text button (`#999999` -> `#FFFFFF`, zero background fill). |
| **Tier 4: Strict Overlay** | Fullscreen Scrim (All Monitors) | Large centered rest prompt above prominent countdown clock (`64px` digits). | All background clicks blocked. Un-dims on completion chime. Emergency exit: **Hold `Esc` for 10 seconds** (10s Penpot Spec) with dynamic danger red border transition. |

## 5. Master Conditional Matrix

| **Feature / Element** | **Tier 1: Ambient** | **Tier 2: Simple Popup** | **Tier 3: Timed Break (Default)** | **Tier 4: Strict Overlay** |
| --- | --- | --- | --- | --- |
| **Hero Live Countdown** | Active `[MM:SS]` | Active `[MM:SS]` | Active `[MM:SS]` | Active `[MM:SS]` |
| **Work Duration Input** | Visible `[MM]` | Visible `[MM]` | Visible `[MM]` | Visible `[MM]` |
| **Break Duration Input** | **Hidden** | **Hidden** | **Visible `[MM:SS]`** | **Visible `[MM:SS]`** |
| **Start Alert Audio** | Active (3s cap) | Active (3s cap) | Active (3s cap) | Active (3s cap) |
| **Break-End Audio** | **Disabled / Dimmed** | **Disabled / Dimmed** | Active (3s cap) | Active (3s cap) |
| **Rest Prompts / Messages** | **Disabled** | **Visible (Static)** | **Visible (Countdown)** | **Visible (Fullscreen)** |
| **Tray Hover Tooltip** | Displays remaining | Displays remaining | Displays remaining | Displays remaining |
| **Dismissal Trigger** | Automatic instant | Click `[ Got It ]` | Timer hits 100% | Timer hits 100% (`Esc` 10s) |

# Intervention Modes & Behavioral States

## 1. Master Mode Comparison

| **System Dimension** | **Tier 1: Ambient Nudge** | **Tier 2: Simple Popup** | **Tier 3: Timed Break (Default)** | **Tier 4: Strict Overlay** |
| --- | --- | --- | --- | --- |
| **Best For** | Deep artistic focus (drawing, 3D viewport, coding, gaming). | General reading, writing, and layout design. | Structured eye strain relief (20-20-20 rule) and posture resets. | People who habitually ignore alerts or work through RSI pain. |
| **What You See** | **Realme UI Horizon Light Edge Glow** (4 specular rails + amber bloom) + tray icon pulse (zero popups). | Small centered tip card (440px, 24px radius). | Centered card with countdown progress bar (440px, 24px radius). | All screens dim to 92% with background blur. |
| **Break Timer Field** | Hidden (untimed). | Hidden (untimed). | **Visible** (`MM:SS` duration). | **Visible** (`MM:SS` duration). |
| **Sounds** | Soft start sound (silent if system is muted). | Soft start sound. | **Start tone + Finish chime.** | **Start tone + Finish chime.** |
| **How It Clears** | Clears right away on its own. | You click **[ Got It ]**. | Closes on its own when timer hits zero (or Skip Break). | Unlocks on its own when timer hits zero. |
| **Safety Guard** | Edge glow fires even if audio is muted. | 0.3s delay so fast typing doesn't close it accidentally. | Typing pulses bar amber (*"Rest your eyes"*). | **Hold `Esc` for 10 seconds** to exit in an emergency. |

## 2. Mode Specifications

### Tier 1: Ambient Nudge (Edge Glow & Sound)

```
[ Timer: 00:00 ]
       │
       ├────────────────────────┐
       ▼                        ▼
[ Screen-Edge Glow ]    [ Soft Chime Sounds ]
       │                        │ (Silent if muted)
       ├────────────────────────┘
       ▼
[ Tray Icon Pulses 2s ]
       │
       ▼
[ Resets Immediately ]
```

- **Core Mechanic:** A non-intrusive cue combining a 1-second peripheral screen-edge glow with a calm chime. Zero windows open, cursor focus is never stolen, and active brush/pen strokes remain completely uninterrupted.
- **Break Timer Field:** Hidden on the main setup screen.
- **Muted Audio Handling:** If system audio is muted or headphones are unplugged, the screen-edge glow still fires silently so the visual cue is never missed.

### Tier 2: Simple Popup (Conscious Acknowledgment)

```
[ Timer: 00:00 ]
       │
       ▼
[ Start Chime + Centered Card ]
       │
       ├── Card: Rotating ergonomic tip
       └── Button: [ Got It ] (0.3s click-guard active)
       │
       ▼
[ Click "Got It" ]
       │
       ▼
[ Card Closes ──► Session Resets ]
```

- **Core Mechanic:** Plays a calm start chime and presents a small, centered card with an ergonomic tip. Stays open until consciously acknowledged.
- **Break Timer Field:** Hidden on the main setup screen.
- **Anti-Twitch Guard:** The **[ Got It ]** button ignores clicks and keystrokes for the first 0.3 seconds so rapid typing does not accidentally dismiss the card before reading.
- **Cursor Shield:** Renders above active windows without stealing text-cursor focus from open documents.

### Tier 3: Timed Break (Paced Countdown) — [Default]

```
[ Timer: 00:00 ]
       │
       ▼
[ Start Chime Rings ]
       │
       ▼
[ Centered Countdown Card ] ──► Typing/Mouse ──► Pulse Amber ("Rest your eyes")
       │
       ▼ (Timer reaches 100%)
[ End Chime Plays ]
       │
       ▼
[ Card Auto-Closes ──► Session Resets ]
```

- **Core Mechanic:** A calm start tone sounds as a centered card begins counting down (e.g., 5 minutes or 20 seconds). When complete, an upbeat chime plays and the card closes automatically.
- **Break Timer Field:** Visible on setup screen as `[ MM : SS ]`.
- **Cheating Reminder:** Typing or moving the mouse during countdown gently pulses the progress bar amber with *"Rest your eyes"*, while the timer continues running.

### Tier 4: Strict Overlay (Desktop Dim / Lockout)

```
[ Timer: 00:00 ]
       │
       ▼
[ Start Chime Rings ]
       │
       ▼
[ All Displays Dim 80% ] ──► Emergency: Hold Esc 3s ──► Force Unlock (15m Pause)
  (Clicks blocked)
       │
       ▼ (Timer reaches 100%)
[ End Chime Plays ]
       │
       ▼
[ Screens Un-dim ──► Controls Restored ]
```

- **Core Mechanic:** Dims all connected screens to 80% black with blur and blocks clicks to background apps during the break. Automatically restores desktop control when the end chime rings.
- **Break Timer Field:** Visible on setup screen as `[ MM : SS ]`.
- **Multi-Display Coverage:** Spans all connected monitors to prevent moving work to a secondary display.
- **Emergency Exit:** Holding `Esc` for 3 seconds fills an emergency progress ring, immediately clears the blackout, and pauses tracking for 15 minutes.# Problem Discovery & Definition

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

### 6. Success Metrics

| **Metric** | **Target Outcome** |
| --- | --- |
| **Higher Engagement Rate**
    | Users actively click "Take Break" or "Snooze" instead of blindly hitting "Close" or "X".    |
| **Zero Disruption Penalty**
    | The app never interrupts a full-screen presentation, rendering engine, or active typing session. |# Roadmap

| **Step** | **Phase Name** | **Primary Deliverable** | **Tools Used** |
| --- | --- | --- | --- |
| **1** | **Problem Discovery & Definition** | Core Problem Statement & The "Anti-Patterns" we refuse to build. | Chat / Notion |
| **2** | **Research & Scope Boundaries** | Competitor Breakdown, Constraints, and Scope Cap (Must-Haves vs. Exclusions). | Search & Chat |
| **3** | **Feature Ideation (HMW)** | How-Might-We statements translated into a strict 3-feature core spec. | Penpot / Chat |
| **4** | **MVP Logic Prototyping** | Functional state machine (timer, snooze, triggers, alerts). | Google AI Studio |
| **5** | **Production Refinement & Packaging** | Modular code, polished desktop shell, and downloadable build. | Antigravity / Git |# Secondary Research & Insights

### Secondary Research Findings

| **Domain** | **Key Finding** | **Source** |
| --- | --- | --- |
| **Optometry** | 20-20-20 rule; screen focus drops blink rates by ~50%, drying eyes and locking muscles. | *PMC / NIH (Computer Vision Syndrome studies)* |
| **Cognitive Science** | Abrupt task interruptions cause severe attention residue, taking up to ~23m to recover focus. | *Dr. Gloria Mark (UC Irvine) & Dr. Sophie Leroy (2009)* |
| **Behavioral Psychology** | Missing artificial streaks triggers guilt and app abandonment (Abstinence Violation Effect). | *Marlatt & Gordon (Relapse / AVE behavioral model)* |
| **Community Feedback** | Apps firing alerts immediately after someone returns from an organic break get deleted. | *r/productivity & desk-worker forum sentiment* |
| **System Benchmarks** | Electron reminder utilities consume 150–300 MB idle RAM, lagging workstation software. | *Stretchly vs. Tauri runtime memory benchmarks* |

### Product & Design Insights

| **Focus Area** | **Core Insight** |
| --- | --- |
| **Screen Liberation** | True eye rest requires looking away from the monitor, not watching an on-screen countdown bar. |
| **Respect for Flow** | An interruption without warning feels like a crash; transitions into a break must be signaled early. |
| **Guilt-Free Utility** | Creative deadlines are unpredictable; failing an artificial daily streak punishes necessary reality. |
| **Contextual Awareness** | A timer that runs blindly while a user is away from their desk insults their intelligence. |
| **Workstation Politeness** | A background utility must never compete for the RAM needed by heavy creative software. |# Stretchly Audit

---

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