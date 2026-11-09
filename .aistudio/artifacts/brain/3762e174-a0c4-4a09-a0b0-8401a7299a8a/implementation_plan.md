# BreakMark - Timer Tab & Window Shell UI Restyling Plan

## Overview
Restyle the Timer tab and main window shell (`mainControlHub`) to precisely match the Figma redesign ("Screen 1: Timer Tab - Redesigned") and its CSS specification, while preserving 100% of existing JavaScript logic, element IDs, event listeners, and timers.

## Planned Changes

1. **Main Window Shell (`mainControlHub`)**:
   - Dimensions: `width: 520px; height: 669px` (pitch black background `#0D0D0D`, border-radius `16px`).
   - Header Bar (`Frame 91`): BreakMark SVG logo, window controls (minimize, maximize, close).
   - Tab Bar (`Frame 125`): 3 tabs (Timer, Sounds & Alerts, Advanced). Active tab ("Timer") styled with bottom border `#FEB635`, text color `#E6E6E6`. Inactive tabs colored `#808080`.

2. **Hero Countdown Card (`heroCountdownCard` / `Frame 128`)**:
   - Background `#191919`, border-radius `12px`, padding `32px 0px 20px`, gap `16px`.
   - Countdown typography: JetBrains Mono 54px, weight 500, letter-spacing `-0.08em`, color `rgba(255, 255, 255, 0.95)`.
   - Status Pill (`Ready to focus`): border `1px solid #BAB4AB`, radius `31px`, padding `6px 10px`, font JetBrains Mono 12px, color `#BAB4AB`.
   - Radial gradient blur backlight glow (`Rectangle 26`).

3. **Intervention Tier Selector (`Frame 126` / `Frame 99`)**:
   - Section header: "Intervention Tier" (uppercase, tracking, 11px, `rgba(255, 255, 255, 0.5)`).
   - Container background: `linear-gradient(180deg, #0F0D0B 0%, #27221D 100%)`, border-radius `12px`, padding `4px`.
   - Active tier button ("Timed"): background `linear-gradient(180deg, #272420 0%, #333333 100%)`, border-radius `10px`, text `#F7F7F7`. Inactive buttons text `#999999`.

4. **Work Duration & Break Duration Sections (`Frame 118` & `Frame 117`)**:
   - Section headers: "Work Duration" / "Break Duration" (uppercase, 11px, `rgba(255, 255, 255, 0.5)`).
   - Input containers: background `#1F1F1F`, border-radius `6px`, padding `16px 24px`, inputs JetBrains Mono 16px white, labels `#A1A1AA`.
   - Preset chips (`Sub Buttons`): background `#1A1A1A`, border-radius `4px`, padding `18px 6px`, text `#808080` (active `#333333` fill, text `#FAFAFA`).

5. **Global Sticky Footer (`Frame 131` / `Frame 127`)**:
   - Height `79px`, padding `0px 24px`, top `588px`.
   - Preview Break & Pause buttons: background `#242424`, border-radius `6px`, padding `12px 20px`, text `#D4D4D8`.
   - Start Session CTA button: background `linear-gradient(180deg, #FFCF4B -7.14%, #DA8D00 100%)`, border-radius `6px`, padding `12px 20px`, text `#282828`.

## Verification
- Run `compile_applet` and verify no build errors.
- Verify all interactive controls, timers, audio triggers, and presets remain fully functional.
