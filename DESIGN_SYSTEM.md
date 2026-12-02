# BreakMark Design System Specification (v1.0)
> **Authoritative Specification extracted directly from Penpot (`BreakMark V3`)**  
> Covers: *Brand Identity Slides (14 Slides)*, *Simple Component System (17 Components & Variant Containers)*, *Core Screens (7 Surfaces)*, *DTCG Token Hierarchy*, *Layout Geometry*, *Motion Physics*, and *Dual OS Architecture*.

---

## 1. Brand Philosophy & Overview

### 1.1 What is BreakMark?
BreakMark is an engineered desktop health utility application for **Windows 11** and **macOS** designed to mitigate visual fatigue, neck strain, and sedentary posture. Desk workers customize reminder strictness across a 4-tier spectrum: from a non-intrusive peripheral light pulse to an unbreakable full-screen lockout.

```
       [ Forward Arrow ]            +         [ Vertical Bar ]         =        [ BreakMark Logo ]
  (Creative Focus & Momentum)             (Intentional Health Stop)                  (Letter 'B')
```

### 1.2 Core Pillars
1. **Balanced Approach:** Balanced semi-rounded curvature (`12px`–`24px`) avoiding harsh clinical 0px edges and playful 24px+ bubble radii.
2. **Physical & Eye Health:** Obsidian dark surfaces (`#0D0D0D`) paired with warm amber optical wavelengths (`#FEB635`) eliminate harsh cold blue monitor glare.
3. **User Control (Adaptive Strictness):** Four distinct intervention tiers giving users autonomy over distraction levels.

---

## 2. Dual OS & Multi-Scale Desktop Assets

### 2.1 Logo Construction Geometry
* **Construction Grid:** Built strictly on a `4px` spatial grid with a `4px` safe clear zone.
* **Mark-to-Wordmark Gap:** `12px` horizontal spacing.
* **Wordmark Typography:** Set in all-caps **Space Grotesk** (`16px`, weight 700) with tight negative tracking (`-0.02em` / `-0.28px`) for a compact titlebar profile.

### 2.2 Multi-Scale Platform Asset Matrix (Slide 10)
| Platform Surface | Asset Size | Canvas / Safe Area | Target Visual State |
| :--- | :--- | :--- | :--- |
| **Desktop Application Icon** | `512 × 512px` + multi-res `.ico` (16–256) | Edge-to-Edge full bleed (0px margin) | Pure gold Hourglass/B brand vector across full 512 × 512px canvas matching native Windows taskbar proportions without artificial internal padding; powers taskbar dock, desktop shortcut, and installer |
| **Windows 11 Start Menu** | `64 × 64px` | `96px` container | Centered brand mark on acrylic tile with Fluent margin |
| **Taskbar Dock Icon** | `40 × 40px` | `48px` dock height | `22 × 22px` SVG centered; active amber underline pill (`16 × 4px`) |
| **Desktop Toast Notification** | `360 × 72px` | Dedicated Desktop Window (`toast-popup`) | Obsidian glass (`#0D0D0D`/95), 14px radius, gold/amber/emerald emblem; floats above tray, click-through (`WS_EX_TRANSPARENT`), auto-fades in 3.5s with 4.2s native auto-hide failsafe without Action Center accumulation, strictly preserving Penpot design system |
| **System Tray (Running)** | `32 × 32px` / `24 × 24px` / `16 × 16px` | 16 × 16px pixel grid | Amber BreakMark glyph + vibrant Green status dot (`#22C55E`) at top-left, open corner notch with clean air gap |
| **System Tray (Warning < 60s)** | `32 × 32px` / `24 × 24px` / `16 × 16px` | 16 × 16px pixel grid | Amber BreakMark glyph + static Crimson warning dot (`#EF4444`) at top-left with clean air gap (calm, non-blinking) |
| **System Tray (Paused)** | `32 × 32px` / `24 × 24px` / `16 × 16px` | 16 × 16px pixel grid | Subtracted BreakMark brand glyph (no background circle) with dual pause pillars (`||`) rendered strictly in primary brand amber (`#FEB635`) centered within the top-left subtracted region |
| **System Tray (Stopped / Ready)** | `32 × 32px` / `24 × 24px` / `16 × 16px` | 16 × 16px pixel grid | Pure, un-subtracted BreakMark "B" brand glyph in full gold gradient (`#FFCF4B` → `#FF7B00`) with zero cutouts, zero dots, and zero gray |
| **Window TitleBar Brand Mark** | `20 × 20px` | `115 × 19px` header | Combined Icon + `BREAKMARK` text; controls limited to Minimize and Close (Option A: fixed utility geometry) |

---

## 3. Design Tokens Architecture (DTCG Standard)

### 3.1 Primitives: Warm Color Palette & Tonal Ladder (Slides 8 & 9)

```
Brand Gold / Amber Scale:
500: #FEB635  (Primary Brand Amber)
400: #FFCF4B  (Gold Highlight / Track Fill)
600: #FF7B00  (Deep Gradient Stop)
Stroke Stop:  #FF9400 / #FFEACC
Warning:      #F5800B

Obsidian Dark Surfaces:
950: #0D0D0D  (Application Base Canvas / Shell)
Card: #141414 (Floating Card Surface)
900: #191919  (Inset Container / Inactive Chip)
Well: #1F1F1F (Digit Well / Input Well / Switch Inactive)
800: #242424  (Secondary Control Surface / Slider Track)
750: #282828  (Subtle Stroke / Inner Divider)
700: #333333  (Active Chip / Selected Pill)

Text Spectrum:
White:   #FFFFFF (Headings, primary clock digits)
Primary: #E5E5E5 (Active tab, primary content)
Body:    #D4D4D8 (Secondary text, descriptions)
Pill:    #BAB4AB (Hero status pill border & text)
Muted:   #999999 (Labels, secondary hints)
Subtle:  #808080 (Inactive icons, captions)
Dark:    #666666 (Auto-save notes, subtle borders)

Semantic Accents:
Success: #22C55E (Active session running dot, tray status pill)
Danger:  #FE3B3B (Strict lockout alert, emergency exit ring, stop CTA)
Danger Text: #FE7171
```

### 3.2 Typography System (Slides 6 & 7)
The system employs 4 purpose-driven typefaces:
* **Space Grotesk:** Primary brand wordmark (`16px`, weight 700, tracking -0.28px).
* **Roboto:** Structural UI, headings, buttons, dropdowns, modal titles.
* **Inter:** Reading comfort, ergonomic tips, secondary descriptions, tooltips.
* **JetBrains Mono:** Live countdown clocks, status badges, numeric steppers.

#### Seven-Step Type Scale:
| Scale Level | Font Family | Size | Weight | Line Height | Tracking | Primary UI Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Timer Hero** | `JetBrains Mono` | `54px` / `64px` | 500 Medium | `1.0` | `-1.5px` | Hero countdown clock, Modal lockout timer |
| **Modal Title** | `Roboto` | `24px` | 500 Medium | `1.25` | `-0.5px` | "Take 3 deep belly breaths", "Step Away From the Display!" |
| **Section Header**| `Roboto` | `16px` | 400 Regular | `1.3` | `-0.32px` | Setting row titles ("Auto-Pause on Away", "Presentation Shield") |
| **Navigation Tab** | `Roboto` | `14px` | 400 Regular | `1.25` | `-0.28px` | Segmented navigation tabs (`Timer`, `Sounds & Alerts`, `Advanced`) |
| **Ergonomic Body**| `Inter` | `14px` | 400 Regular | `1.45` | `0px` | Break tips, instructions, body descriptions |
| **Button / Input** | `Roboto` | `12px` | 400 / 500 | `1.2` | `0px` | CTA buttons, Secondary buttons, Dropdowns |
| **Section Label** | `Roboto` | `11px` | 400 Regular | `1.2` | `+0.44px` | Section category labels (`WORK DURATION`, `START SOUND`) |
| **Micro / Chip** | `JetBrains Mono` | `10px` | 500 Medium | `1.2` | `-0.8px` | Preset chips (`15m`, `30m`, `3m`), Status readouts |

### 3.3 Geometry & Radius Tokens (Slide 3)
```css
--bm-radius-micro:     4px;   /* Stepper buttons, digit wells, preset chips */
--bm-radius-control:   6px;   /* CTA buttons, secondary buttons, dropdown selectors */
--bm-radius-card:      8px;   /* Hero timer display card, segmented bar outer track */
--bm-radius-pill-item: 10px;  /* Segmented active pill, Prompt options container */
--bm-radius-menu:      12px;  /* Tray context menu, Pause submenu flyout */
--bm-radius-window:    16px;  /* Main application window shell, Modal outer board */
--bm-radius-modal:     24px;  /* Floating modal intervention cards (Tiers 2, 3, 4) */
--bm-radius-full:    9999px;  /* Status badges, toggle tracks, progress rails */
```

### 3.4 Spatial Grid & Padding Hierarchy (Slide 3)
* **Base Spatial Grid:** `4px` / `8px` strict rhythm.
* **Micro Component Padding:** `8px - 2px` (inner button padding, stepper margins).
* **Inner Card Padding:** `16px` (uniform padding on setting cards).
* **Window Margins:** `24px` (global side margins defining the **472px content column**).
* **Macro Gap Rhythm:** `32px` (between primary sections on Screen 1); `16px` (between setting rows on Screens 2 & 3).

---

## 4. Glassmorphism, Lighting & Border Glow Physics (Slides 4 & 5)

BreakMark avoids generic "frosted glass" transparency which washes out contrast and allows desktop wallpapers to bleed through. Instead, it uses **opaque surfaces paired with engineered directional edge lighting**.

### 4.1 Hero Clock Amber Bloom Formula (Screen 1)
```css
/* Card / HeroTimerDisplay: 472 × 132px, Radius: 8px */
background: 
  radial-gradient(
    ellipse 90% 75% at 52% 122%, 
    #ffffff 0%, 
    #ffe4c1 16.9%, 
    #ff9f20 30%, 
    #b3711a 50%, 
    #422d11 80%, 
    #191919 100%
  );
border-radius: 8px;
overflow: hidden;

/* 1px Inner Directional Stroke (Bottom-to-Top Illumination) */
border-image: linear-gradient(to top, #f2e1c9 0%, #e79629 15%, #4f3717 100%);
```

### 4.2 Tier Modal Floating Cards Subtle Glow Formula (Tier 2, 3 & 4)
```css
/* Tier 2 & Tier 3 Modal Cards (Subtle & Medium Soft Bottom Diffusion over Solid #1A1A1A) */
background: 
  radial-gradient(
    ellipse 90% 65% at 50% 120%, 
    rgba(255, 255, 255, 0.35) 0%, 
    rgba(255, 228, 193, 0.30) 17%, 
    rgba(255, 159, 32, 0.25) 30%, 
    rgba(66, 45, 17, 0.15) 75%, 
    transparent 100%
  ), 
  #1a1a1a;
border-radius: 24px;
overflow: hidden;

/* Tier 4 Strict Lockout Floating Card (Default State: Brand Amber Diffusion) */
/* By default, Tier 4 shares the subtle brand amber glow. When the user holds the Escape key,
   the card transitions smoothly into the red alert danger glow, returning to brand amber on release. */
.tier4-card-default {
  background: 
    radial-gradient(
      ellipse 90% 65% at 50% 120%, 
      rgba(255, 255, 255, 0.35) 0%, 
      rgba(255, 228, 193, 0.30) 17%, 
      rgba(255, 159, 32, 0.25) 30%, 
      rgba(66, 45, 17, 0.15) 75%, 
      transparent 100%
    ), 
    #1a1a1a;
}

/* Tier 4 Strict Lockout Floating Card (Active Override State: Triggered on Keydown ESC) */
.tier4-card-override {
  background: 
    radial-gradient(
      ellipse 90% 65% at 50% 120%, 
      rgba(255, 240, 240, 0.35) 0%, 
      rgba(254, 154, 154, 0.30) 17%, 
      rgba(254, 59, 59, 0.25) 35%, 
      rgba(49, 0, 0, 0.15) 75%, 
      transparent 100%
    ), 
    #1a1a1a;
}
```

### 4.3 Directional Gradient Border Stroke (Penpot Stroke Overlay)
* **Light Angle:** Top-to-bottom light falloff.
* **Standard Controls & Tiers 2–3:** Applied via `padding: 1px` with an exclusionary alpha mask (`mask-composite: exclude`).
* **Tier 4 Strict Lockout Card:** Upgraded to high-definition `padding: 1.5px` border stroke for enhanced contrast and visual prominence over deep frosted backdrop (`backdrop-blur-xl`).
```css
/* General Glass Highlight Stroke (Buttons, Dropdowns) */
border-image: linear-gradient(
  180deg, 
  rgba(255, 255, 255, 0.20) 0%, 
  rgba(69, 69, 69, 0.04) 100%
);

/* Hero Amber Highlight Stroke (Screen 1 Clock Card & Tier 4 Default) */
border-image: linear-gradient(
  to top, 
  #f2e1c9 0%, 
  #e79629 15%, 
  #4f3717 100%
);

/* Modal Floating Card Border Stroke (Tiers 2, 3) */
border-image: linear-gradient(
  180deg, 
  rgba(255, 255, 255, 0.40) 0%, 
  rgba(107, 103, 97, 0.40) 100%
);

/* Tier 4 Emergency Danger Stroke (Keydown ESC Hold) */
border-image: linear-gradient(
  to top,
  #fe9a9a 0%,
  #fe3b3b 25%,
  #610d0d 100%
);
```

### 4.4 Glassmorphism & Glow Rules (Brand Identity Slides 7 & 8)
1. **Never use see-through transparency on cards:** All card fills must remain 100% opaque (`#141414`, `#1A1A1A`, or `#0D0D0D`). Keeping card fills 100% solid prevents desktop wallpaper bleed and keeps typography razor sharp.
2. **Strictly No Right/Left/Center Gradient Placement:** Glow gradients must never be centered directly behind active text or numbers, which washes out contrast and causes eye strain. Always anchor radial gradients to the bottom (or top) edge.
3. **Radial Gradient Anchor & Geometry:** Start the edge from 30% position or outside the container boundary (`startY: 1.22` to `1.27`). Clip lower 15% outside the container, displaying only the upper diffused 60-70% inside the frame.
4. **Subtle & Medium Range for Modals (Tier Pages):** Modals (Tier 2 Popup, Tier 3 Timed, Tier 4 Strict) use subtle 50% opacity stops (`rgba(..., 0.35)` to `rgba(..., 0.15)`) over solid `#1A1A1A` with 100 layer blur diffusion. This preserves high contrast and prevents the background glow from overshadowing content.
5. **No Solid or Heavy Borders:** Never use heavy solid lines. Always use a 1px directional gradient stroke fading from top light (`#FFFFFF` 40%) to bottom shadow (`#6B6761` 40% or `#4F3717`).

---

## 5. The 17 Reusable Components & State Machines

Extracted directly from `Simple Component System` with full variant definitions:

### Component 1: Start Session / Stop Session Primary CTA
* **Component Set:** `Start Session/ Stop Session CTA` (Board ID: `4d325b74-b175-560e-97ff-09fe8270b213`).
* **Architecture:** Single toggle CTA with **2 Functional Variants** (`Start Session` & `Stop Session`) across **3 Interactive States** (`Active`, `Hover`, `Pressed`).
* **Symmetry & Geometry Rule:** To prevent jarring layout jitter, visual popping, or misaligned dock spacing when toggling between sessions, **both variants share identical spatial dimensions and micro-spacing**:
  * **Width & Height:** Fixed `138 × 44px` (or uniform `140 × 44px` across both states; strictly equal).
  * **Corner Radius:** `6px` (`var(--bm-radius-control)`).
  * **Internal Padding:** `0 16px` (or `0 14px` optical lock).
  * **Icon-to-Text Gap:** `8px` (`gap: 8px`).
  * **Typography:** `12px Roboto 500` (Medium), letter-spacing `0px`.
  * **Icon Size:** `16 × 16px` vector glyph.

```text
+----------------------------------------------------------------------------------------------------+
|  PRIMARY CTA COMPONENT MATRIX: 2 VARIANTS × 3 STATES (Penpot Board 4d325b74)                       |
+----------------------------------------------------------------------------------------------------+
| State:              ACTIVE (Default Idle)          HOVER (Cursor Over)            PRESSED (Pointer Down)   |
+----------------------------------------------------------------------------------------------------+
| Variant A:          [ ▶ Start Session ]            [ ▶ Start Session ]            [ ▶ Start Session ]      |
| (Start Session)     Fill: #FFCF4B -> #DA8D00       Fill: #FFBB00 -> #B16800       Fill: #FFBB00 -> #8B4800 |
|                     Stroke: #FFD1B5 -> #DA8D00     Stroke: #FFD1B5 -> #B16800     Stroke: #FFD1B5 -> #8B4800|
|                     Text/Icon: #282828             Text/Icon: #282828             Scale: 0.98              |
+----------------------------------------------------------------------------------------------------+
| Variant B:          [ ⏹ Stop Session ]             [ ⏹ Stop Session ]             [ ⏹ Stop Session ]       |
| (Stop Session)      Fill: #242424 Solid            Fill: #2E2E2E Solid            Fill: #1A1A1A Solid      |
|                     Stroke: #FE9A9A -> #D70606     Stroke: #FE9A9A -> #D70606     Stroke: #FE7171 -> #A40303|
|                     Text/Icon: #FE3B3B             Text/Icon: #FE3B3B             Scale: 0.98              |
+----------------------------------------------------------------------------------------------------+
```

* **Detailed State Matrix:**
  * **Variant A: Start Session**
    * **Active (Default):**
      * Background: `linear-gradient(180deg, #FFCF4B 0%, #DA8D00 100%)` (Golden-amber brand gradient).
      * 1px Stroke: `linear-gradient(180deg, #FFD1B5 0%, #DA8D00 100%)` (Top peach/champagne light reflection).
      * Text & Play Icon: `#282828` (`12px Roboto 500`, `16 × 16px` icon).
    * **Hover:**
      * Background: `linear-gradient(180deg, #FFBB00 0%, #B16800 100%)` (Deeper rich amber).
      * 1px Stroke: `linear-gradient(180deg, #FFD1B5 0%, #B16800 100%)`.
      * Text & Play Icon: `#282828`.
    * **Pressed:**
      * Background: `linear-gradient(180deg, #FFBB00 0%, #8B4800 100%)` (Burnished dark amber).
      * 1px Stroke: `linear-gradient(180deg, #FFD1B5 0%, #8B4800 100%)`.
      * Text & Play Icon: `#282828`, Transform: `scale(0.98)`.
  * **Variant B: Stop Session**
    * **Active (Default):**
      * Background: `#242424` (Solid Obsidian Control Surface).
      * 1px Stroke: `linear-gradient(180deg, #FE9A9A 0%, #D70606 100%)` (Light coral top highlight into deep crimson bottom).
      * Text & Stop Icon: `#FE3B3B` (`12px Roboto 500`, `16 × 16px` icon).
    * **Hover:**
      * Background: `#2E2E2E` (Solid lightened control surface).
      * 1px Stroke: `linear-gradient(180deg, #FE9A9A 0%, #D70606 100%)`.
      * Text & Stop Icon: `#FE3B3B`.
    * **Pressed:**
      * Background: `#1A1A1A` (Solid depressed obsidian surface).
      * 1px Stroke: `linear-gradient(180deg, #FE7171 0%, #A40303 100%)` (Deep danger red stroke).
      * Text & Stop Icon: `#FE3B3B`, Transform: `scale(0.98)`.
  * **Interaction & Feedback Model:**
    * Transitions: Smooth `120ms ease` on background and stroke.
    * 100% Opaque: Never uses transparency on fills to avoid background bleeding or contrast loss.
    * Zero Layout Shift: Because width, height, padding, and icon gap are identical between Start and Stop variants, transitioning states does not cause adjacent buttons (`Pause` / `Preview`) to twitch or move.

### Component 2: Secondary Button Ecosystem & Specialized Child Variants
The BreakMark design system establishes a unified **Secondary Button Ecosystem** built on a shared visual foundation:
* **Shared Visual DNA:**
  * **Base Surface:** Solid Obsidian `#242424` (`--primitive-color-background-750`).
  * **Border Stroke:** 1px directional glass highlight `linear-gradient(180deg, rgba(255, 255, 255, 0.20) 0%, rgba(69, 69, 69, 0.20) 100%)`.
  * **Corner Radius:** Standardized `6px` (`var(--bm-radius-control)`) or `4px` (`var(--bm-radius-micro)`) for compact child variants.
  * **Interactive Feedback:** 
    * `Hover:` Subtle surface elevation (`#2A2A2A`) with text contrast illumination (`#FFFFFF`).
    * `Pressed:` Scale transform `scale(0.98)` on depressed surface (`#1F1F1F`).
    * `Disabled:` Strict `opacity: 0.5`, `cursor: not-allowed; pointer-events: none;`.

#### 2.1 Parent Form: Secondary Action Toggle (Pause / Resume)
* **Component Set:** `Pause/Resume Secondary btn` (Board ID: `3579efc8-7f37-5e8b-8a34-7e65195ec538`).
* **Architecture:** State toggle button with **2 Functional Variants** (`Pause` & `Resume`) across **4 Interactive States** (`Active`, `Hover`, `Disabled`, `Pressed`).
* **Symmetry & Zero Layout Shift Rule:** Both `Pause` and `Resume` share identical spatial dimensions:
  * **Footer Dock Dimensions:** `102 × 44px` (or `112 × 44px` board equivalent).
  * **Corner Radius:** `6px` (`var(--bm-radius-control)`).
  * **Internal Padding:** `0 14px` (optical centering).
  * **Icon-to-Text Gap:** `8px` (`gap: 8px`).
  * **Typography:** `12px Roboto 400` (Regular), letter-spacing `0px`.
  * **Icon Size:** `16 × 16px` vector glyph (`lucide:pause` for Pause, `lucide:play` for Resume).

```text
+-------------------------------------------------------------------------------------------------------------------------+
|  PAUSE / RESUME SECONDARY BUTTON MATRIX: 2 VARIANTS × 4 STATES (Penpot Board 3579efc8)                                  |
+-------------------------------------------------------------------------------------------------------------------------+
| State:              ACTIVE (Default Idle)      HOVER (Pointer Over)       DISABLED (Inactive)        PRESSED (Pointer Down)     |
+-------------------------------------------------------------------------------------------------------------------------+
| Variant A:          [ ⏸ Pause ]               [ ⏸ Pause ]               [ ⏸ Pause ]               [ ⏸ Pause ]               |
| (Pause)             Fill: #242424 Solid        Fill: #242424 (or #2A2A2A) Fill: #242424 Solid        Fill: #242424 (or #1F1F1F) |
|                     Stroke: 1px Glass 20%      Stroke: 1px Glass 20%      Stroke: 1px Glass 20%      Stroke: 1px Glass 20%      |
|                     Text/Icon: #D4D4D8         Text/Icon: #D4D4D8 / White Text/Icon: Opacity 0.5     Scale: 0.98                |
+-------------------------------------------------------------------------------------------------------------------------+
| Variant B:          [ ▶ Resume ]               [ ▶ Resume ]               [ ▶ Resume ]               [ ▶ Resume ]               |
| (Resume)            Fill: #242424 Solid        Fill: #242424 (or #2A2A2A) Fill: #242424 Solid        Fill: #242424 (or #1F1F1F) |
|                     Stroke: 1px Glass 20%      Stroke: 1px Glass 20%      Stroke: 1px Glass 20%      Stroke: 1px Glass 20%      |
|                     Text/Icon: #D4D4D8         Text/Icon: #D4D4D8 / White Text/Icon: Opacity 0.5     Scale: 0.98                |
+-------------------------------------------------------------------------------------------------------------------------+
```

#### 2.2 Parent Form: Standalone Secondary Action (Preview Break)
* **Component Set:** `Secondary btn (preview)` (Board ID: `23c9429a-72bd-5f33-a397-75ceac7d145f`).
* **Dimensions:** Fixed `144 × 44px`, corner radius `6px`, padding `0 16px`, gap `8px`.
* **Visuals:** Icon `lucide:eye` (`16 × 16px`), Label `"Preview Break"` (`12px Roboto 400`).
* **States:** Full 4-state matrix (`Active`, `Hover`, `Disabled`, `Pressed`).

#### 2.3 Child Variant: Shortcut Preset Chips & Timer Preset Buttons
* **Source Boards:** Penpot Core Screens (Layer IDs: `dbd0ee7b1722`, `dbd0ee7b173f`).
* **Design Philosophy:** Preset chips are **direct child extensions of the secondary button family**, engineered for high-density horizontal arrays beside numeric stepper wells.
* **Specialized Customizations:**
  * **Dimensions:** Compact `40 × 48px` (height matched to the `48px` duration row rhythm).
  * **Corner Radius:** `4px` (`var(--bm-radius-micro)`).
  * **Typography:** `10px JetBrains Mono 500` (Medium), tabular digits with tight negative tracking (`-0.8px`).
  * **Zero Icon:** Text-only chip (`20m`, `25m`, `45m`, `50m` / `03m`, `05m`, `10m`, `15m`).
* **State Behavior:**
  * **Inactive (Default):** Background `#191919`, text `#808080`, 1px directional glass border stroke (`rgba(255, 255, 255, 0.08)`).
  * **Hover:** Background `#242424`, text `#D4D4D8`.
  * **Active / Selected:** Background `#333333`, text `#FAFAFA`, white border highlight (`rgba(255, 255, 255, 0.40)`).
  * **Pressed:** Scale `0.96` with `#1F1F1F`.

#### 2.4 Child Variant: Play Test Secondary Audio Button
* **Component Set:** `Play/ pause sound secondary btn` (Board ID: `35c73c8b-4d91-5fcd-abca-4043f0e51c59`) / Small Secondary.
* **Design Philosophy:** Compact child button engineered to sit flush with sound dropdown rows.
* **Specialized Customizations:**
  * **Dimensions:** Height `32px`, width `32px` (icon-only in sound cards) or natural width with padding `0 10px`.
  * **Corner Radius:** `4px` (`var(--bm-radius-micro)`).
  * **Visuals:** Icon `lucide:play` (`12 × 12px` or `14 × 14px`), stroke `#808080` (active `#FFFFFF`).
  * **States:** Shares secondary button hover elevation (`#2A2A2A`) and active scale (`0.98`).

### Component 4: Segmented Navigation Tab
* **Dimensions:** `520 × 50px`, 3-column equal grid.
* **Typography:** `14px Roboto 400` (Regular), letter-spacing `-0.28px`.
* **State Matrix:**
  * **Active:** Text `#E5E5E5`, icon `#E5E5E5`, active amber bottom underline `137 × 2px` (`#FEB635`).
  * **Inactive:** Text `#808080`, icon `#808080`, no indicator.
  * **Hover:** Text `#B0B0B0`.

### Component 5: Intervention Tier Bar
* **Dimensions:** Outer container `472 × 57px`, radius `8px`, background `linear-gradient(180deg, #1C1C1C 0%, #141414 100%)`.
* **Items (4 pills):** Ambient (`115 × 49px`), Popup (`115 × 49px`), Timed (`117 × 49px`), Strict (`115 × 49px`).
* **Active State (`Timed`):** Radius `10px`, background `#333333` with 1px glass border, text `#F7F7F7` (`14px Roboto 400`). Inactive text `#999999`.

### Component 6: Numeric Stepper Digit Wells
* **Dimensions:** `66 × 48px`, radius `6px`, background `#1F1F1F`.
* **Digits:** `16px JetBrains Mono 500`, tabular-nums, centered, letter-spacing `-1.28px`.

### Component 7: Shortcut Preset Chips
* **Dimensions:** `40 × 48px`, radius `4px`, 1px glass border stroke.
* **Inactive:** Background `#191919`, text `#808080` (`10px JetBrains Mono 500`).
* **Active:** Background `#333333`, text `#FAFAFA`, white border highlight.

### Component 8: Inactivity Stepper (Advanced Tab)
* **Dimensions:** Stepper buttons `28 × 29px` (`4px` radius, `#1A1A1A`, 1px stroke), Digit well `48 × 30px` (`4px` radius, `#1F1F1F`).
* **Digits:** `12px JetBrains Mono 500` white, minus/plus icons with 50% opacity.

### Component 9: Custom Toggle Switch
* **Dimensions:** Track `36 × 20px` (`9999px` radius), Knob `14 × 14px` (`50%` circle).
* **Unchecked:** Track `#1F1F1F`, Knob `#666666` positioned at `left: 3px`.
* **Checked:** Track `#FEB635`, Knob `#141414` translated `16px` to right.
* **Transition:** `150ms ease`.

### Component 10: Custom Select Dropdown & Popover Menu
* **Trigger Button Dimensions:** `206 × 34px`, radius `6px` (`--bm-r-control`), background `#242424`, 1px glass border (`rgba(255, 255, 255, 0.1)`).
* **Trigger Typography & Icon:** `12px Roboto 400` white, chevron-down vector `#A3A3A3` with smooth 180° rotation when open.
* **Menu Popover Container:**
  * **Surface:** Obsidian `#141414` with subtle top-to-bottom border (`#282828` to `#1f1f1f`) and 12px deep drop-shadow (`0 10px 24px -4px rgba(0, 0, 0, 0.7)`).
  * **Radius:** `8px` (`--bm-r-card`), padding `4px` all around.
  * **Z-Index:** High elevation overlay (`z-50`), zero layout displacement.
* **Menu List Items (Options):**
  * **Item Height & Radius:** `30px`, radius `6px` (`--bm-r-control`, concentric with container: `8px - 2px ≈ 6px`).
  * **Padding & Typography:** `0 10px`, `12px Roboto 400`.
  * **Hover State:** Background `#242424`, text `#FFFFFF`.
  * **Active / Selected State:** Minimalist desktop treatment: text highlighted in **Primary Brand Amber** (`#FEB635`, weight 500) on a clean transparent background without checkmark or box tinting.
* **Focus & Interaction Rules:**
  - Mouse Click / Open: Remains quiet with subtle glass hover border (`rgba(255, 255, 255, 0.18)`), no harsh amber focus rings.
  - Keyboard Navigation: Amber focus ring (`#FEB635`, `0 0 0 1px`) only appears when navigating via keyboard (`body.keyboard-nav`).

### Component 11: Volume Slider Track & Thumb
* **Track:** Height `4px`, radius `9999px`, background `#242424`.
* **Thumb:** `12 × 12px` circle, background `#FEB635`, hover scale `1.2`.
* **Readout Badge:** `11px JetBrains Mono` tabular nums, `#FFFFFF` 90%.

### Component 12: Hero Timer Display Card
* **Component Set:** `Timer Card` (Board ID: `79df6629-1e16-569a-b0a4-97ab03d49b21`).
* **Dimensions:** `472 × 132px`, corner radius `12px` (inner clip), base fill `#191919`.
* **Architecture:** The focal clock display features **3 Distinct Operational State Variants** reflecting session progress:

```text
+---------------------------------------------------------------------------------------------------------------+
|  TIMER CARD COMPONENT: 3 OPERATIONAL STATES (Penpot Board 79df6629)                                           |
+---------------------------------------------------------------------------------------------------------------+
| State Variant 1:              State Variant 2:              State Variant 3:                                  |
| "Timer Started"               "About to end"                "Paused"                                          |
| (Idle / Active Focus Session) (Imminent Break Alert: <60s)  (User / AFK Suspended Session)                    |
+---------------------------------------------------------------------------------------------------------------+
| Base: #191919 (12px radius)   Base: #191919 (12px radius)   Base: #191919 (12px radius)                       |
| Inner Radial Bloom (Amber):   Inner Radial Bloom (Red):     Inner Radial Bloom (Amber):                       |
| #FFFFFF -> #FF9F20 -> #0D0D0D #FFF0F0 -> #FE3B3B -> #310000 #FFFFFF -> #FF9F20 -> #0D0D0D                    |
| Bottom-to-Top Stroke:         Bottom-to-Top Stroke:         Bottom-to-Top Stroke:                             |
| #F2E1C9 -> #E79629 -> #4F3717 #FE9A9A -> #FE3B3B -> #310000 #F2E1C9 -> #E79629 -> #4F3717                   |
| Digits: 45:00 White           Digits: 00:10 White           Digits: 45:00 White                               |
| Badge: "Ready to focus"       Badge: "About to End"         Badge: "Paused"                                   |
| (123 × 24px, pill r:9999px)   (108 × 24px, pill r:9999px)   (64 × 24px, pill r:9999px)                        |
+---------------------------------------------------------------------------------------------------------------+
```

* **Detailed State Specifications:**
  * **State Variant 1: "Timer Started" (Active Focus / Idle):**
    * **Radial Bloom (Semi-clipped bottom-to-top):** `radial-gradient(ellipse at 50% 120%, #FFFFFF 0%, #FF9F20 30%, #0D0D0D 100%)`.
    * **1px Directional Stroke (Bottom-Up):** `linear-gradient(to top, #F2E1C9 0%, #E79629 15%, #4F3717 100%)`.
    * **Clock Digits:** `54px JetBrains Mono 500` in pure `#FFFFFF` tabular numbers.
    * **Status Badge:** `123 × 24px` pill (`border-radius: 9999px`), 1px stroke `#BAB4AB`, text `"Ready to focus"` (or dynamic `"Focus session remaining"`) in `11px Roboto 400` / `#BAB4AB`.
  * **State Variant 2: "About to end" (Imminent Break Warning, <60s):**
    * **Trigger:** Activates during the final 60 seconds (or 30s pre-break heads-up) of a work session.
    * **Radial Bloom (Danger Red):** `radial-gradient(ellipse at 50% 120%, #FFF0F0 0%, #FE3B3B 30%, #310000 100%)`.
    * **1px Directional Stroke (Danger Red):** `linear-gradient(to top, #FE9A9A 0%, #FE3B3B 15%, #310000 100%)`.
    * **Clock Digits:** `54px JetBrains Mono 500` white tabular digits counting down the final seconds.
    * **Status Badge:** `108 × 24px` pill, 1px stroke `#BAB4AB`, text `"About to End"` in `11px Roboto 400` / `#BAB4AB`.
  * **State Variant 3: "Paused" (Suspended Session):**
    * **Trigger:** User clicks Pause or AFK detection auto-pauses the timer.
    * **Visuals:** Returns to resting amber radial bloom and amber stroke.
    * **Status Badge:** Compact `64 × 24px` pill, 1px stroke `#BAB4AB`, text `"Paused"` in `11px Roboto 400` / `#BAB4AB`.

### Component 13: Prompt Source Segmented Control
* **Dimensions:** Container `372 × 57px`, radius `10px`, background `#1F1F1F`.
* **Curated (Active):** `202 × 49px`, radius `6px`, background `#333333`, text `#FFFFFF` (`13px`).
* **Custom (Inactive):** `162 × 42px`, background transparent, text `#999999`.

### Component 14: Emergency Exit Key Loop (Tier 4)
* **Indicator:** `48 × 48px` radial SVG circle, background ring `#282828`, progress ring `#FE3B3B`.
* **Key Badge:** Keyboard key cap `ESC` in `#242424` with `#333333` border (`11px JetBrains Mono 600`).
* **Physics:** Hold for 10s to fill stroke; immediate reset on release.

### Component 15: Progress Bar Track (Tier 3)
* **Dimensions:** Track `310 × 5px`, radius `9999px`, background `#242424`.
* **Fill:** Active progress bar `#D4D4D8` / white with smooth linear width transition.

### Component 16: System Tray Context Menu & Submenu
* **Penpot Frosted Glass Window (`tray-popup`):** Dedicated frameless transparent webview window (`384 × 260px`, radius `12px`), dynamically positioned above the system tray icon on right-click on the active monitor and auto-hiding on blur (`WindowEvent::Focused(false)` and JS blur). Uses obsidian glass (`#0D0D0D`/90) with `backdrop-blur-2xl` and `#282828` border stroke. Left-clicking the tray icon toggles the main window.
* **Header Status:** Live reactive status pill (`#trayMenuStatusPill`) synced via `breakmark://tray-status-update` showing session state (e.g., `● Focusing: 45m left` in emerald `#22C55E`, `● About to End` in crimson `#FE7171`, or `● Paused` in amber `#FEB635`).
* **Menu Items:** Hoverable action rows (`212 × 36px`, radius `8px`, hover background `#242424`) with Lucide icons (`coffee`, `pause-circle`, `settings`, `power`) and typography in `#FAFAFA`.
* **Flyout Submenu:** Hoverable preset duration flyout (`149 × 114px`, radius `12px`, background `#0D0D0D`/90) offering `30 Minutes`, `1 Hour`, and `Until Tomorrow`.
* **Action Routing:** Direct IPC dispatch via `breakmark://tray-action` to main window handlers (`break-now`, `pause-30m`, `pause-1h`, `pause-tomorrow`), `reveal_main_window` for settings, and `exit_app` for clean termination.

### Component 17: Label Button (Skip Break)
* **Dimensions:** Natural text button, `12px Inter 400`, color `#999999` (`text-zinc-400`).
* **Hover:** Color `#FFFFFF`, transition `150ms ease`. Strictly **zero background fill / no container pill** (`hover:bg-white/5` stripped per design system specification).
* **Active:** Scale `0.95`.

### Component 18: Edit Custom Reminder Modal (`#modalEditPhrase`)
* **Dimensions:** Floating modal dialog card, width `440px` (`max-width: 90vw`), `border-radius: var(--semantic-modal-radius, 24px)`, padding `24px 28px`.
* **Surface Background:** `var(--bm-tier-card-glow, #1a1a1a)` with `1.25px` gradient border stroke (`var(--bm-modal-border)`).
* **Backdrop Dimming:** Full-screen desktop dimming at root `<body>` level (`fixed inset-0 z-50 bg-black/60 backdrop-blur-md`).
* **Header Structure:** Title + Close button `×` (`28 × 28px`, radius `6px`). Header title consumes the unified Section Header Token (`.bm-edit-phrase-title`: `11px Roboto 400`, `letter-spacing: 0.44px`, `color: rgba(255, 255, 255, 0.5)`, `uppercase`). No distracting edit icon in header.
* **Input Capsule:** `border-radius: 8px`, background `#141414`, border `1px solid rgba(255, 255, 255, 0.08)`, padding `12px 14px`.
* **Field Type:** Multi-line `<textarea>` (`maxlength="60"`, rows `2`, `13px Roboto`, `#ffffff` text, clean single-paragraph input without awkward horizontal scrolling).
* **Live Counter:** Monospace tabular `XX/60` set in `#a1a1aa` (`zinc-400`, 6.72:1 contrast ratio against `#1a1a1a`, WCAG 2.2 AA compliant). Warning state at $\ge 54$ chars in `#feb635` (10.5:1 contrast).
* **Action Footer:** Dual-button layout with "Cancel" (`#btnCancelEditPhrase`: ghost button, `#999999` -> `#ffffff`) and "Save Changes" (`#btnSaveEditPhrase`: primary amber gradient CTA, disabled until user inputs valid, non-empty, modified text).
* **Keyboard Accessibility:** `Enter` saves changes; `Escape` cancels and dismisses dialog.

### Component 19: Gemini-Style Hybrid Auto-Expanding Input Box (`#phraseInputCapsule`)
* **Single-Line Resting State (0–37 chars):** Compact horizontal capsule, height `48px`, background `#1a1a1a`, border `1px solid #282828`, radius `8px`. `<textarea>` behaves identically to a clean single-line field (`height: 22px; line-height: 22px; overflow: hidden;`). Counter and Add button sit inline on the right.
* **Multi-Line Auto-Expansion (38–60 chars):** Smoothly transitions to `78px` height column layout (`.is-expanded`, `160ms cubic-bezier(0.16, 1, 0.3, 1)`). Textarea expands to `38px` (2 lines of text) spanning full width, and the trailing group (counter + button) shifts to the bottom-right corner (`align-self: flex-end;`).
* **Hysteresis & Reset:** Automatically collapses back to `48px` single-line when text falls below 34 chars or upon phrase submission. Pasty multi-line breaks are automatically normalized into single-paragraph text.
* **Trailing Actions:**
  * **Character Counter:** Monospace tabular `XX/60` in `#a1a1aa` (`zinc-400`, 6.72:1 contrast against `#1a1a1a`).
  * **Reactive Add Button (`+`):** `28 × 28px`, radius `6px`. Turns into radiant amber gradient with active glow (`.has-input`) as soon as text is typed.
* **Pill Cloud (`.bm-phrases-cloud`):** Active phrases chip list (`max-height: 85px` scrollable). Each chip (`.bm-phrase-chip`) features `border-radius: 6px`, `#1f1f1f` background, `max-width: 220px` with ellipsis for long text, dedicated `×` delete button with red danger hover state, and whole-chip click affordance opening Component 18 (Edit Custom Reminder Modal).

---

## 6. The 7 Core Application Surfaces (Screens & Modals)

```
+-------------------------------------------------------------------+
|               520px Main Hub Window (Screen 1, 2, 3)             |
|  +-------------------------------------------------------------+  |
|  | TitleBar (520 × 40px): Logo + Win Controls                   |  |
|  +-------------------------------------------------------------+  |
|  | Nav Tabs (520 × 50px): Timer | Sounds & Alerts | Advanced   |  |
|  +-------------------------------------------------------------+  |
|  |                                                             |  |
|  |   Content Column: EXACTLY 472px WIDTH (24px side padding)   |  |
|  |   - Screen 1: Hero Clock (132px) + Gap 32px + Controls     |  |
|  |   - Screen 2: Sound Cards (98px) + Gap 16px + Toggles      |  |
|  |   - Screen 3: Auto-Pause (133px) + Gap 16px + Toggles      |  |
|  |                                                             |  |
|  +-------------------------------------------------------------+  |
|  | Action Dock Footer (520 × 76px)                             |  |
|  | Separator (472 × 2px) | Preview (144) | Pause (102) | CTA  |  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
```

### 6.1 Screen 1: Timer Tab (`520 × 669px`)

```text
+-------------------------------------------------------------+ [520px]
|  [≡] BreakMark Hub                            [-] [□] [✕]   |
+-------------------------------------------------------------+
|    [⏱ Timer]       [🔊 Sounds & Alerts]      [⚙ Advanced]    |
|   ═════════════ (Amber indicator underline)                 |
+-------------------------------------------------------------+
|                                                             |
|   +-----------------------------------------------------+   |
|   |  FOCUS SESSION                      ● ACTIVE        |   |
|   |                                                     |   |
|   |                      25:00                          |   |
|   |                    [min : sec]                      |   |
|   +-----------------------------------------------------+   |
|                          (Hero Timer Card 472x132px)        |
|                                                             |
|   INTERVENTION TIER                                         |
|   +-----------------------------------------------------+   |
|   | [ Ambient ]  [ Popup ]  [[ Timed ]]  [ Strict ]     |   |
|   +-----------------------------------------------------+   |
|                          (Tier Selector Bar 472x57px)       |
|                                                             |
|   FOCUS DURATION                                            |
|   +-----------------------------------------------------+   |
|   | [ 00 ] h   [ 25 ] m     |  [20m]  [25m]  [45m]  [50m]   |   |
|   +-----------------------------------------------------+   |
|     (Stepper Wells 66x48)      (Preset Chips 40x48)         |
|                                                             |
|   BREAK DURATION                                            |
|   +-----------------------------------------------------+   |
|   | [ 05 ] m   [ 00 ] s     |  [03m]  [05m]  [10m]  [15m]   |   |
|   +-----------------------------------------------------+   |
|     (Stepper Wells 66x48)      (Preset Chips 40x48)         |
|                                                             |
|   -------------------------------------------------------   |
|                      (Gradient Divider Line)                |
|                                                             |
|   [ 👁 Preview Tier ]     [ ⏸ Pause ]    [ ▶ Start Break ]  |
|      (144x44px)             (102x44px)        (138x44px)    |
+-------------------------------------------------------------+
```

* **Window Frame:** `520 × 669px`, radius `16px`, background `#0D0D0D`.
* **Hero Clock Card:** `472 × 132px`, radius `8px`, amber glow, `54px` JetBrains Mono digits.
* **Intervention Tier Selector:** `472 × 57px`, `8px` container, `Timed` active pill `10px` radius.
  * **Tooltip Mechanics:** Windows 11 Fluent Standard `700ms` dwell delay (`transition-delay: 700ms;`). Left and right edge alignment (`left: 0; transform: none;` on Tier 1 Ambient, `right: 0; left: auto; transform: none;` on Tier 4 Strict) strictly eliminates container edge clipping.
* **Work & Break Rows:** `472 × 48px` rows with `66 × 48px` wells and `40 × 48px` preset chips.
  * **Dynamic Visibility:** The Break Duration section automatically unmounts/hides when Tier 1 (Ambient) or Tier 2 (Popup) is selected (where breaks are instantaneous or 1-click acknowledgments); dynamically revealed when Tier 3 (Timed) or Tier 4 (Strict) is active.
* **Action Footer:** Gradient divider line (`472px`), Preview (`144px`), Pause (`102px`), Start CTA (`138px`).

### 6.2 Screen 2: Sounds & Alerts Tab (`520 × 669px`)

```text
+-------------------------------------------------------------+ [520px]
|  [≡] BreakMark Hub                            [-] [□] [✕]   |
+-------------------------------------------------------------+
|    [⏱ Timer]       [🔊 Sounds & Alerts]      [⚙ Advanced]    |
|                   ═════════════════════                     |
+-------------------------------------------------------------+
|                                                             |
|   START SOUND                                               |
|   +-----------------------------------------------------+   |
|   | [ Zen Chime (Default)   ▼ ]   [ ▶ ] Play Test       |   |
|   | ───●─────────────────────── [ 70% ] Volume          |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   END SOUND (EYES-OFF SIGNAL)                 [EYES-OFF]    |
|   +-----------------------------------------------------+   |
|   | [ Zen Chime (Default)   ▼ ]   [ ▶ ] Play Test       |   |
|   | ────────●────────────────── [ 80% ] Volume          |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   +-----------------------------------------------------+   |
|   | ⚠ MUTE SAFEGUARD ACTIVE: Sound muted (0%).           |   |
|   | Please watch your screen for break completion.      |   |
|   +-----------------------------------------------------+   |
|     (Conditionally rendered banner when volume == 0%)       |
|                                                             |
|   REST PROMPTS                                              |
|   +-----------------------------------------------------+   |
|   | [ Built-in Library ]  |  [ Custom Phrases ]         |   |
|   |                                                     |   |
|   | [ Add custom reminder...      0/60 [ + ] ] (Capsule)|   |
|   | (Auto-expands 48px -> 78px when text >= 38 chars)   |   |
|   |                                                     |   |
|   | [ Take 3 deep breaths... ✕ ]  [ Stretch arms ✕ ]    |   |
|   | (Pill cloud max 220px with ellipsis; click to edit) |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   NOTIFICATIONS                                             |
|   +-----------------------------------------------------+   |
|   | Pre-Break Heads-up Notification (30s)        [ (○) ]|   |
|   | Dispatches gentle OS toast before locking           |   |
|   +-----------------------------------------------------+   |
+-------------------------------------------------------------+
```

* **Start Sound Card:** `472 × 98px`, custom select dropdown `206 × 34px` (top option & default: `Zen Chime`), volume slider (`0-100%`), Play Test `32px`.
* **End Sound Card:** `472 × 98px`, Eyes-Off Signal tag, custom select dropdown (top option & default: `Zen Chime`), volume slider (`0-100%`), Play Test `32px`.
  * **Dynamic Availability Notice:** When Tier 1 (Ambient) or Tier 2 (Popup) is selected, End Sound controls are dimmed/inert with an explanatory notification badge (`#endSoundUnavailableNotice`): *"End chime is active for Timed and Strict breaks (Tier 3 & 4). Ambient and Popup nudges do not use completion chimes."*
* **Procedural Sound Engine:** 6 built-in zero-dependency Web Audio synthesizers (`Zen Chime`, `Subtle Bell`, `Gentle Gong`, `Digital Pip`, `Double Ping`, `Resonance`) + manual external asset support via `public/sounds/` (Option B architecture).
* **Mute Safeguard Alert:** Triggered at End Volume 0%: `#FEB635` border and text warning banner (*"Sound muted: Watch the screen for break completion"*).
* **Rest Prompts Architecture:** Segmented glider toggle between curated ergonomic tips and user custom phrases.
  * **Gemini-Style Hybrid Input Capsule:** Rests at `48px` single row; expands smoothly to `78px` 2-line column layout at $\ge 38$ chars; resets on submit. Reactive amber Add button (`+`). Live counter `0/60` and placeholder: `"e.g. Drink water, stretch wrists, roll shoulders..."` (6.72:1 contrast ratio against `#1a1a1a`, WCAG 2.2 AA compliant).
  * **Custom Phrases Cloud:** Initialized to `0/8` by default (`customPrompts: []`), allowing users to build their own library from scratch or rely on built-in curated tips. Up to 8 phrases, `max-width: 220px` ellipsis, dedicated `×` delete button with red danger hover state. Empty state shows: *"No custom phrases yet. Add your first reminder above."*. Clicking chip opens Edit Custom Reminder Modal (`#modalEditPhrase`).
* **Pre-Break Heads-up Row:** `472 × 83px`, `36 × 20px` toggle switch. Dispatches OS notification toast 30s before break.

### 6.3 Screen 3: Advanced Tab (`520 × 669px`)

```text
+-------------------------------------------------------------+ [520px]
|  [≡] BreakMark Hub                            [-] [□] [✕]   |
+-------------------------------------------------------------+
|    [⏱ Timer]       [🔊 Sounds & Alerts]      [⚙ Advanced]    |
|                                             ════════════    |
+-------------------------------------------------------------+
|                                                             |
|   INACTIVITY                                                |
|   +-----------------------------------------------------+   |
|   | Auto-pause on Away                           [ (○) ]|   |
|   | Pauses the timer during idle time & refreshes...    |   |
|   |                                                     |   |
|   | Pause timer after:                                  |   |
|   | [ - ]  [ 03 ] mins  [ + ]    (338x30px stepper bar) |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   SYSTEM HARMONY                                            |
|   +-----------------------------------------------------+   |
|   | Presentation Shield                          [ (○) ]|   |
|   | Automatically pause timer & silence breaks during   |   |
|   | full-screen apps, games, or presentations           |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   MEDIA CONTROL                                             |
|   +-----------------------------------------------------+   |
|   | Auto-Pause Media Players                     [ ( ) ]|   |
|   | Send system pause to media apps (Spotify, YouTube)  |   |
|   | when Strict break starts (Opt-in)                   |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   WINDOW & BACKGROUND LIFECYCLE                             |
|   +-----------------------------------------------------+   |
|   | Minimize to Tray on Close                    [ (○) ]|   |
|   | Keep timer running in the background when closing   |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   SYSTEM STARTUP                                            |
|   +-----------------------------------------------------+   |
|   | Launch at Startup                            [ (○) ]|   |
|   | Launch automatically when computer turns on         |   |
|   +-----------------------------------------------------+   |
|                                                             |
|   ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒   |
|   ░░░░░░░░░░░░ (56px Atmospheric Scrim Fade) ░░░░░░░░░░░░   |
|   BreakMark v1.0 · MIT License            Send Feedback     |
+-------------------------------------------------------------+
```

* **Auto-Pause on Away Card:** `472 × 133px`, toggle switch + Inactivity Stepper (`338 × 30px`).
* **Presentation Shield Card:** `472 × 83px`, full-screen meeting and gaming quiet-mode toggle (default `false` / disabled by default to ensure new users take expected breaks). When enabled, automatically pauses timer and postpones breaks when full-screen apps or presentations are detected natively via `SHQueryUserNotificationState` on Windows (`QUNS_RUNNING_D3D_FULL_SCREEN` / `QUNS_PRESENTATION_MODE` / `QUNS_BUSY`).
* **Auto-Pause Media Players Card:** `472 × 83px`, default `false` (strictly opt-in). Emulates Win32 `VK_MEDIA_PLAY_PAUSE` keystroke when Strict breaks begin, and resumes playback upon completion or skip.
* **Minimize to Tray on Close Card:** `472 × 83px`, default `true`. When enabled, window `✕` minimizes the app to system tray while timer ticks quietly in the background; when disabled, closing the window stops active sessions and cleans up runtime.
* **Launch at Startup Card:** `472 × 83px`, Windows boot startup toggle via `tauri-plugin-autostart`.
* **Sticky Scrim Utility Dock:** Grounded at the bottom of the tab via `sticky bottom-0 -mx-6 px-6 pt-14 pb-4` using `--bm-dock-scrim`. Features a 56px top padding feathering zone with quintic ease transparency curve, `pointer-events-none` container for click-through to underlying settings, and `pointer-events-auto` on interactive links.
* **Send Feedback Action:** Wired directly to user feedback Google Form dialog via `openExternalUrl`.
* **MIT License Action:** Opens full-screen interactive modal displaying standard MIT License terms with author attribution to Adwaith B.

### 6.4 Tier 2 Popup Modal (`670 × 437px`)

```text
+-----------------------------------------------------------------------+
|  [ Backdrop: #000000/80 with 16px Blur ]                              |
|                                                                       |
|             +-------------------------------------------+             |
|             |                   ( ☕ )                  |             |
|             |           (70x70px Amber Circle)          |             |
|             |                                           |             |
|             |       "Take 3 deep belly breaths          |             |
|             |         and look into distance"           |             |
|             |                                           |             |
|             |               [ 👍 Got It ]               |             |
|             |                 (105x40px)                |             |
|             |          (300ms anti-twitch lock)         |             |
|             +-------------------------------------------+             |
|                   (Floating Dialog Card: 435x304px, r:24px)           |
|                                                                       |
+-----------------------------------------------------------------------+
```

* **Backdrop:** `#000000`/80 with 16px backdrop blur.
* **Floating Card:** Semantic width `520px`, radius `24px`, 1px directional border stroke.
* **Grouping Structure:**
  * **Group A (Directive Unit):** Coffee Badge (`64 × 64px`) + Directive Title (`28px Roboto 300`) with an intra-group gap of `16px` (`--semantic-modal-gap-intra-header`).
  * **Macro Gap Exemption:** Dedicated half-scale macro gap of `32px` (`--semantic-modal-gap-group-tier2`, half of the standard `64px` macro gap) separating the Directive Unit from the action CTA.
  * **Group B (Action CTA):** Got It CTA button `104 × 40px` (`6px` radius) with thumbs-up icon.

### 6.5 Tier 3 Timed Break Modal (`668 × 526px`)

```text
+-----------------------------------------------------------------------+
|  [ Backdrop: #000000/85 with 16px Blur ]                              |
|                                                                       |
|           +-----------------------------------------------+           |
|           |        "Look at an object 20 feet away"       |           |
|           |                                               |           |
|           |           ↕ (Macro Group Gap)                 |           |
|           |                                               |           |
|           |                     00:35                     |           |
|           |           (48px JetBrains Mono 500)           |           |
|           |                 ↕ (Intra Timer Gap)           |           |
|           |        [█████████████████░░░░░░░░░░]          |           |
|           |           (340x6px Progress Rail)             |           |
|           |                                               |           |
|           |           ↕ (Macro Group Gap)                 |           |
|           |                                               |           |
|           |                               Skip Break (Esc)|           |
|           |                          (Muted right-aligned)|           |
|           +-----------------------------------------------+           |
|                 (Floating Dialog Card: 520px, r:24px)                 |
|                                                                       |
+-----------------------------------------------------------------------+
```

* **Backdrop:** `#000000`/85 with 16px backdrop blur.
* **Floating Card:** `520px` universal width, radius `24px`, 1px directional border stroke.
* **Streamlined Header:** Coffee badge removed to eliminate visual clutter and dedicate maximum focus to the directive tip and timer.
* **Macro Grouping Hierarchy:**
  * **Group A (Directive):** Directive Title (`#tier3TipText`).
  * **Macro Gap:** `--semantic-modal-gap-group`.
  * **Group B (Hero Timer):** Countdown Clock (`48px` JetBrains Mono 500) + Progress Rail (`340 × 6px`) (`--semantic-modal-gap-intra-timer` gap).
  * **Macro Gap:** `--semantic-modal-gap-group`.
  * **Group C (Actions):** Clean, right-aligned Skip Break (Esc).
* **Calm Architecture:** Eliminates jarring "Rest your eyes" anti-cheating text/flicker triggers for an unhurried, mindful resting experience.
* **Ergonomic Tip:** `14px Inter 400` white text.
* **Skip Action:** `Skip Break (Esc)` right-aligned in `12px Inter` muted text.

### 6.6 Tier 4 Strict Lockout Overlay (`668 × 526px`)

```text
+-----------------------------------------------------------------------+
|  [ Fullscreen Blackout: #0D0D0D/72 + backdrop-blur-xl + Input Block ] |
|                                                                       |
|           +-----------------------------------------------+           |
|           |          STEP AWAY FROM DISPLAY               |           |
|           |              (28px Roboto 300)                |           |
|           |                                               |           |
|           |           ↕ 40px (Macro Group Gap)            |           |
|           |                                               |           |
|           |                     00:35                     |           |
|           |           (64px JetBrains Mono 500)           |           |
|           |                                               |           |
|           |           ↕ 40px (Macro Group Gap)            |           |
|           |                                               |           |
|           |                    [ ⚷ ]                      |           |
|           |              (Emergency Key Ring)             |           |
|           |                 ↕ 12px (Intra)                |           |
|           |          Hold ESC for 10s to exit             |           |
|           +-----------------------------------------------+           |
|                 (Floating Dialog Card: 520px, r:24px, 1.5px border)   |
|                                                                       |
+-----------------------------------------------------------------------+
```

* **Backdrop Scrim:** `#0D0D0D`/72 with `backdrop-blur-xl` frosted sensory detachment across all monitors (calibrated down from 94% to 72% opacity to eliminate pitch-black darkness while preserving soft optical blur of the desktop workspace).
* **Floating Card:** `520px` universal semantic width, radius `24px`, high-contrast `1.5px` border stroke.
* **Emergency Exit Grace Period:** Holding `ESC` for 10 seconds activates the circular SVG progress ring, unlocks all displays, skips the break, and pauses the timer for a **10-minute grace period** (`10 * 60 * 1000`) before focusing auto-resumes.
* **Zero-Flicker Reveal Handshake:** Window is spawned invisible (`visible: false`), rendering behind the scenes, and revealed via `requestAnimationFrame` IPC handshake only after WebView2 has fully painted DOM elements and styles, eliminating microsecond white screen flashes.
* **Macro Grouping Hierarchy:**
  * **Group A (Headline):** `28px Roboto 300` Directive Title (`margin-bottom: 40px`).
  * **Group B (Hero Clock):** `64px JetBrains Mono 500` Countdown Clock (`margin-bottom: 40px`).
  * **Group C (Emergency Exit):** Emergency Key Ring (`68 × 68px`) + "Hold ESC for 10s to exit" (`12px` intra-group gap).

### 6.7 Windows 11 Taskbar & System Tray Menu (`1200 × 436px`)

```text
+-----------------------------------------------------------------------+
|  DESKTOP WORKSPACE                                                    |
|                                                                       |
|                                     +-----------------------+ [384px] |
|                                     | ● Focusing: 45m left  |         |
|                                     |-----------------------|         |
|                                     | ☕ Take Break Now      |         |
|                                     | ⏸️ Pause Timer     >  |---------+
|                                     |-----------------------| 30 Min  |
|                                     | ⚙️ Open BreakMark     | 1 Hour  |
|                                     | ✕ Quit BreakMark      | Until...|
|                                     +-----------------------+---------+
|                                  (Penpot Frosted Glass Window) (Flyout)|
|                                                 │                     |
+-------------------------------------------------▼---------------------+
|  [⊞ Start]  [🔍]  [📁]  [🌐]                  [☕]       12:45 PM 🔔  |
|                                                                       |
+-----------------------------------------------------------------------+
  [ Windows 11 Taskbar Environment ]
```

* **Taskbar Dock:** Height `48px`, centered icons, `16 × 4px` amber active underline.
* **Tray Icons (4 States on 16 × 16px Grid):**
  1. `tray-running`: Amber glyph + Green dot (`#22C55E`) anchored at top-left with open corner notch and clean air gap.
  2. `tray-warning`: Amber glyph + Static Red warning dot (`#EF4444`) for $<60\text{s}$ remaining.
  3. `tray-paused`: Amber glyph + crisp pause pillars (`||`) in brand amber (`#FEB635`), no circle badge.
  4. `tray-stopped`: Pure, un-subtracted BreakMark "B" brand glyph in full gold gradient (`#FFCF4B` → `#FF7B00`) with zero cutouts, zero dots, and zero gray.
* **Custom Tray Popup Window (`tray-popup`):** Dedicated frameless, transparent webview popup window (`384 × 260px`, `12px` radius) positioned dynamically above the system tray on right-click. Built with Penpot design tokens (`#0D0D0D`/90, `backdrop-blur-2xl`, `#282828` border) and auto-hiding on blur. Left-click on tray icon toggles the main window. Direct IPC action dispatch routes controls seamlessly to the core state machine.
* **Custom Desktop Toast Window (`toast-popup`):** Dedicated frameless, non-focusable webview window (`360 × 72px`, `14px` radius) positioned dynamically above the taskbar. Displays high-priority milestones with obsidian glass (`#0D0D0D`/95), auto-fading in 3.5 seconds with zero focus stealing and zero Windows Action Center accumulation.

---

## 7. Motion, Physics & Micro-Interactions

| Interaction | Trigger / Condition | Timing Function | Visual Spec |
| :--- | :--- | :--- | :--- |
| **Tier 1 Ambient Edge Lighting** | Work timer hits `00:00` | `1.8s cubic-bezier(0.4, 0.0, 0.2, 1)` forwards | Realme UI Horizon Light: 4 center-out specular rails + multi-stop warm amber peripheral bloom |
| **Tier Selector Tooltip Dwell** | Hover over tier segment button | `700ms ease-out` delay (Windows 11 Fluent Standard) | Opacity `0 -> 1`, translation `translateY(4px) -> translateY(0)`. Left-anchored on Tier 1, right-anchored on Tier 4 to eliminate edge clipping |
| **Hybrid Input Box Auto-Grow** | Typing length $\ge 38$ chars | `160ms cubic-bezier(0.16, 1, 0.3, 1)` | Capsule height expands `48px -> 78px` in 2-line column layout; collapses $< 34$ chars or on submit |
| **Modal Entrance (All Modals)** | Modal trigger / show IPC event | `340ms cubic-bezier(0.16, 1, 0.3, 1)` | Backdrop fade + fluid card entrance (`bmModalCardIn`: scale `0.94 -> 1.0`, `translateY(12px) -> translateY(0)`) |
| **Modal Exit (All Modals)** | Close button / skip / backdrop click | `240ms cubic-bezier(0.16, 1, 0.3, 1)` | Backdrop fade + fluid card exit (`bmModalCardOut`: scale `1.0 -> 0.96`, `translateY(0) -> translateY(8px)`) with asynchronous lifecycle waiting 240ms before DOM unmount or window hiding |
| **Main Control Hub Entrance** | App launch / restore from system tray | `340ms cubic-bezier(0.16, 1, 0.3, 1)` | Silky card entrance (`bmHubEntrance`: scale `0.94 -> 1.0`, `translateY(14px) -> translateY(0)`) |
| **Main Control Hub Exit** | Minimize to tray / close button | `240ms cubic-bezier(0.16, 1, 0.3, 1)` | Silky card exit (`bmHubExit`: scale `1.0 -> 0.95`, `translateY(0) -> translateY(10px)`) before window hide/close |
| **Tab Transitions** | Tab switch click | `200ms cubic-bezier(0.16, 1, 0.3, 1)` | Subtle 8px horizontal translation with silky ease |
| **Zero-Flicker Overlay Reveal** | Break start / preview trigger | `requestAnimationFrame` IPC handshake | Invisible window instantiation -> DOM paint -> IPC reveal, completely preventing microsecond screen flashes |
| **Tier 3 Skip Break Hover** | Hover on Skip Break (Esc) | `150ms ease` | Pure typography color transition `#999999 -> #FFFFFF` with zero background pill |
| **Tier 4 Emergency ESC Loop** | `keydown` on Escape key | `10,000ms` linear (10s Penpot Spec) | Circular SVG `stroke-dashoffset` 188.5 -> 0; reset on `keyup` |
| **Toggle Switch Slide** | Checkbox toggle | `150ms ease` | Knob translate `16px`, track `#1F1F1F -> #FEB635` |

---

## 8. Auditory System & Multisensory Logic (Slide 2)

### 8.1 The "Eyes-Off Signal" Philosophy
BreakMark breaks require users to look away from their screen. Therefore, the **End Sound** is engineered as a sensory handoff: users must not have to look at the monitor to know when their break is finished.

### 8.2 Sound Library & Procedural Synthesis
The application operates on an autonomous, zero-dependency Web Audio API procedural synthesis engine with 6 distinct acoustic profiles:
* **Zen Chime (Universal Default):** High clear harmonic overtone with gentle bell decay. Default setting and top option for both Start Sound and End Sound.
* **Subtle Bell:** Warm acoustic strike tone with balanced decay.
* **Gentle Gong:** Low-frequency soothing resonant bronze gong.
* **Digital Pip:** Crisp modern desktop chime.
* **Double Ping:** Two-tone bright upward arpeggio.
* **Resonance:** Deep meditative singing bowl resonance.

### 8.3 Google Material Design Sound Drop-In (Option B Architecture)
In addition to the zero-dependency Web Audio synthesizers, the project provides an external drop-in sound directory at [`public/sounds/`](file:///d:/Break%20App/Antigravity/Break-Reminder-App/public/sounds/) with a comprehensive [`README.md`](file:///d:/Break%20App/Antigravity/Break-Reminder-App/public/sounds/README.md) mapping guide for users to drop in curated Google Material Design audio files.

### 8.4 Mute Safeguard Rule
If the user drags the sound volume to `0%`, audio feedback is disabled. The system automatically surfaces an amber warning badge on the sound panel:  
`⚠ Sound muted: Watch the screen for break completion.`

---

## 9. Accessibility (WCAG 2.2 AAA Compliance) & Keyboard Mapping

### 9.1 Contrast Ratios (WCAG 1.4.3 & 1.4.6)
* **Primary Clock Digits** (`#FFFFFF` on `#141414`): `15.8:1` (Exceeds WCAG AAA `7:1`).
* **Body Text & User Input** (`#FFFFFF` on `#1a1a1a`): `18.5:1` (Maximum high contrast).
* **Body Subtext** (`#E5E5E5` / `#D4D4D8` on `#141414`): `11.2:1` (Exceeds WCAG AAA `7:1`).
* **Character Limit Counters (`XX/60`) & Input Placeholders** (`#a1a1aa` on `#1a1a1a`): `6.72:1` (Comfortably exceeds WCAG 2.2 AA `4.5:1` requirement).
* **Character Limit Warning ($\ge 54$ chars)** (`#feb635` on `#1a1a1a`): `10.5:1` (Exceeds WCAG AAA `7:1`).
* **Section Headers (`.penpot-section-label`)** (`rgba(255, 255, 255, 0.5)` on `#09090b`): `5.11:1` (Meets WCAG AA `4.5:1`).
* **Muted Labels & Metadata** (`#999999` on `#141414`): `4.8:1` (Meets WCAG AA `4.5:1`).
* **Focus Ring Contrast** (`#FEB635` on `#0D0D0D` / `#1F1F1F`): `10.5:1` (Exceeds WCAG 2.2 AAA `3:1` minimum).

### 9.2 Focus Ring Architecture & Input Modality (WCAG 2.4.13 Focus Appearance - AAA)
* **Modality-Aware Activation:**
  * **Mouse Interaction (`body:not(.keyboard-nav)`):** All focus rings, outlines, and border boxes are strictly suppressed on click to maintain a polished, native utility feel.
  * **Keyboard Navigation (`body.keyboard-nav`):** Automatically activates upon pressing navigation keys (`Tab`, Arrow keys, `Home`, `End`, `PageUp`, `PageDown`).
* **Curved Single Border Box:**
  * Replaces legacy rectangular `outline` with `box-shadow: 0 0 0 2px #FEB635 !important;`.
  * Perfectly respects and hugs each component's corner radius (`8px` controls, `12px` cards, `9999px` pill chips/switches).
* **Compound Stepper Wells (`.penpot-digit-well`, `.penpot-stepper-well`):**
  * Internal `<input>` elements carry `outline: none; box-shadow: none; border: none;` under all states.
  * Focus highlights the outer rounded container card via `:focus-within` rather than drawing a disconnected inner rectangle.
* **Form Inputs & Textareas:**
  * Single unified border box (`border-color: #FEB635; box-shadow: 0 0 0 1px #FEB635;`) preventing double-border artifacts.

### 9.3 Keyboard Navigation & WAI-ARIA Patterns (WCAG 2.1.1 & 2.1.2)
* **Segmented Tabs (WAI-ARIA APG Tabs Pattern):**
  * `ArrowRight` / `ArrowLeft`: Cycles through `Timer` ↔ `Sounds & Alerts` ↔ `Advanced` tabs.
  * `Home` / `End`: Jumps directly to first (`Timer`) or last (`Advanced`) tab.
  * Roving `tabindex`: Active tab has `tabindex="0"`; inactive tabs have `tabindex="-1"`.
* **Global Shortcuts:**
  * `Tab` / `Shift+Tab`: Forward/backward linear focus order through all interactive controls.
  * `Space / Enter`: Actuate active button, toggle preset chips, or toggle switch states.
  * `ArrowUp / ArrowDown`: Increment/decrement duration values inside focused digit wells.
  * `ArrowLeft / ArrowRight`: Adjust slider volume percentages.
  * `Esc`: Skip break (Tier 3) / Hold 10s for emergency override (Tier 4).

### 9.4 Dialog Focus Trapping & Restoration (WCAG 2.4.3 Focus Order - Level A)
* **Initial Focus:** Opening an intervention modal (Tier 2 Popup, Tier 3 Break, Tier 4 Strict) moves focus immediately to the primary action button (`Got it`, `Skip Break`).
* **Focus Trap:** `Tab` and `Shift+Tab` cycles strictly within the active dialog, preventing focus leakage to background elements.
* **Focus Restoration:** Closing/dismissing any intervention modal automatically returns focus to the previously active element in the main interface.

### 9.5 Screen Reader Accessibility & Accessible Names (WCAG 1.3.1 & 4.1.2 - Level A)
* **Explicit Accessible Names:** All inputs carry dedicated `aria-label` attributes (`"Work duration hours"`, `"Work duration minutes"`, `"Break duration minutes"`, `"Break duration seconds"`, `"Inactivity threshold minutes"`, sound selectors, volume sliders, custom prompts, and switch toggles).
* **Live Regions & Roles:**
  * Timer containers carry `role="timer"` with `aria-live="polite"` for non-disruptive status announcements.
  * Segmented tabs carry `role="tablist"` and `role="tab"` with dynamic `aria-selected="true/false"`.
  * Modals carry `role="dialog"` with `aria-modal="true"` and `aria-labelledby`.

### 9.6 Motion Sensitivity (WCAG 2.3.3 Reduced Motion - AAA)
* Full support for `@media (prefers-reduced-motion: reduce)`.
* Automatically collapses transition and animation durations (`0.01ms`) for users with vestibular or motion sensitivities.



---

## Recent Design & Motion Updates
* **Timer Hero Card Edge Inner Glow (`src/styles/tokens.css`):** Added `--semantic-timer-edge-glow-color`, `--semantic-timer-edge-glow-spread`, `--semantic-timer-edge-glow-specular`, and `--semantic-timer-edge-warning-color` (`< 60s` crimson state).
* **Synchronized 3.6s Breathing (`src/styles/penpot-screens.css`):** Locked `flameBreathing`, `borderThermalPulse` (`0.30` resting/trough to `1.0` peak), and `edgeGlowPulse` to a unified `3.6s ease-in-out infinite` cycle with `500ms` cooldown transitions on stop.
* **Tier 2 / 3 / 4 Modal Timings (`src/styles/base.css`, `src/pages/interventions/interventions.js`):** Calm entrance (`480ms`) and exit (`320ms`) with `cubic-bezier(0.16, 1, 0.3, 1)` synced to JS hide timeouts; Tier 3 Skip hover leave suppresses pointer-move re-triggering for `1200ms`.
* **App Launch & Reset Modal (`index.html`, `src/styles/base.css`):** `bmHubEntrance` uses a pure opacity fade (`0 → 1`) for clean Windows DWM reveal; `#modalResetConfirm` uses `#0d0d0d` dark canvas background, `16px` radius, `0.35` specular stroke, and no in-app black backdrop overlay.
