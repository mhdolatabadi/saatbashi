# Saatbashi — Dreamlike Temporal Design Direction

Status: concept exploration for #137 / draft PR #138. **Not a final approved design or implementation spec.**

## Product intent

**Time should be felt, not just read.** Saatbashi is an ambient experience of passing time, with an immersive visual expression of the present moment. The app retains calendar and prayer-time functions, but **prayer times, adhan markers, religious imagery, and prayer-related panels must not appear in the current concept home-screen exploration**. The environment keeps moving on its own; the user never needs to flip an hourglass, restart a timer, or tap repeatedly to see progress.

## Five design pillars

1. **Time is the protagonist:** motion and light encode the current time, not arbitrary decorative loops.
2. **Flow and immersion:** a deep, dreamlike world of sky, mist, light and distant horizons, with minimal interface chrome.
3. **Halos, not mascots:** ambiguous luminous orbs/glows can imply presence; an elderly human guide is no longer the default main-brand motif. Preserve existing assets until an approved rebrand.
4. **Calm without coercion:** no guilt counters, streaks, urgent red urgency cues or forced notifications. Intentional rest is legitimate.
5. **Clarity within abstraction:** always readable clock, Jalali date, and an intelligible representation of the current moment and elapsed day. Secondary product functions can remain accessible through navigation without appearing in these concepts. Visual atmosphere must not obscure semantics or accessibility.

## Visual system — provisional tokens

- Night: ink navy `#111A39`; indigo `#252D64`; purple `#695AA8`.
- Dream accents: lavender `#B7A7E9`; warm peach `#F6B895`; soft-gold light `#F5D99A`.
- Foreground text: warm ivory `#F9F4EF` with tested contrast; overlays use controlled translucency.
- Motifs: translucent light ribbons, blurred aurora/sky gradients, atmospheric fog, soft celestial halos, a continuous curved/flowing time path and luminous **Now** marker.
- Fonts: accessible Persian display for the primary clock/mood; simple, highly legible Persian font for functional labels and dates. Never let art-directed scripts harm numerals.
- Shape: organic and gently rounded; avoid repeated utility tiles and heavy card borders.
- Motion: near-imperceptible drift (e.g. 20–60s cycles), slow breathing of halos, restrained depth/parallax; actual time progress based on wall clock, not frame count. Honor `prefers-reduced-motion` and Android animator scale.
- Avoid excessive GPU effects on mobile: prefer optimized gradients/assets and one composited animated layer; benchmark before using shaders/video.

## Three candidate home concepts

### A. Sky Current — جریان آسمان
Primary metaphor: a **celestial sky crossed by a living arc** that maps dawn → now → dusk.
- Strength: time's position is immediately learnable.
- Risk: could become a stylized weather app if the time path is not central.
- Test: can users locate “now” within 2 seconds?

### B. Halo River — رود هاله‌ها
Primary metaphor: an **organic glowing river** with a calm luminous focal point representing the present.
- Strength: maximal flow/immersive dream feel.
- Risk: decorative motion may compete with the accurate clock.
- Test: visual attraction versus recognition of elapsed time.

### C. Dream Horizon — افق رویا
Primary metaphor: **continuous dreamlike horizon** between near and distant sky; temporal anchors float like subtle landmarks.
- Strength: warm, contemplative, enough space for calendar/prayer details.
- Risk: lower precision for “where am I in the day?” unless a readable track is included.
- Test: glanceability and legibility under daylight.

**Selection is not final.** Explore a hybrid: A's temporal clarity + B's luminous halo/ribbon + C's infinite horizon. The concept images are *directional moodboards, not production-ready or factually correct date/prayer displays*.

## Home hierarchy

1. Atmosphere representing actual current day phase.
2. Large clock (with optional seconds) + Jalali date.
3. Continuous daily flow / illuminated **اکنون** and recognizable dawn/dusk and transitional-day landmarks (sunrise, noon, sunset), with no prayer-time or adhan markers.
4. A single quiet cue conveying temporal flow or how much of the day has passed; **no prayer-time UI in these concepts**.
5. Minimal navigation to calendar and settings; full prayer-time features remain elsewhere in the product and are excluded from all three home concept mockups.

## Animation & temporal correctness

- Recompute the time state from the device wall clock and configured time zone after background/resume, DST, manual clock changes or location change.
- Separate a continuously decorative drift (visual only) from the **time progress signal** (semantically correct).
- Web hidden-tab animation may pause; on visibility return jump accurately to the current time.
- Android default remains Jetpack Compose; Web remains React with SEO-safe prerendering. Do not treat generated pictures as finished UI or expect Flutter to be an automatic compatibility fix.

## Review checklist

- [ ] Compare three concepts on a 360dp phone and desktop.
- [ ] Approve a core concept or deliberate hybrid.
- [ ] Test dark / bright / reduced-motion / low-end devices, RTL, font scaling and screen readers.
- [ ] Verify existing prayer/azan features remain available elsewhere and unchanged; do not show them in these concept home screens. Verify calendar and timezone data remain correct.
- [ ] Establish motion prototype with accurate 24h playback control before merging visual UI.
