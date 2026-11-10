# BreakMark Sound Library (Optional Custom Audio)

> **Note:** BreakMark ships with **zero external third-party audio files** by default. All 6 built-in notification tones (`Zen Chime`, `Subtle Bell`, `Gentle Gong`, `Digital Pip`, `Double Ping`, `Resonance`) are generated procedurally in code via the Web Audio API.

If you personally wish to drop in your own downloaded Google Material Sound audio files into this directory (`public/sounds/`):

## 1. Download Source
Download the official open-source sound archive from Google:
* **Official Google Material Sound Resources:** https://m2.material.io/design/sound/sound-resources.html
* **License:** Creative Commons Attribution 4.0 (CC BY 4.0)

## 2. File Naming & Mappings
BreakMark looks for audio files in `.mp3`, `.ogg`, or `.wav` format matching the sound IDs below:

### Start Sounds (Break Inception):
* `bell.mp3` (or `bell.ogg` / `bell.wav`)
  * *Recommended Google Material file:* `notification_simple-01.mp3` or `alert_high-intensity.mp3`
* `gong.mp3` (or `gong.ogg` / `gong.wav`)
  * *Recommended Google Material file:* `alert_gentle.mp3` or `notification_ambient.mp3`
* `pip.mp3` (or `pip.ogg` / `pip.wav`)
  * *Recommended Google Material file:* `system_accent-01.mp3`

### End Sounds (Eyes-Off Completion Signals):
* `zen.mp3` (or `zen.ogg` / `zen.wav`)
  * *Recommended Google Material file:* `hero_decorative-celebration-01.mp3` or `hero_simple-celebration-01.mp3`
* `ping.mp3` (or `ping.ogg` / `ping.wav`)
  * *Recommended Google Material file:* `notification_decorative-01.mp3`
* `resonance.mp3` (or `resonance.ogg` / `resonance.wav`)
  * *Recommended Google Material file:* `alert_blink.mp3`

## 3. Automatic Fallback
BreakMark is engineered with zero-breakage resilience:
* If an audio file is present in this folder, the app plays the real Google Material audio file at the user's selected volume.
* If a file is missing or not yet added, the app instantly and seamlessly falls back to its built-in Web Audio API procedural synthesis.

