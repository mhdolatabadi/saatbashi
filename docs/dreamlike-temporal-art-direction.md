# Saatbashi — Dreamlike Temporal Design Direction

Status: **user-selected conceptual direction** for #137 / draft PR #138: concept C's dreamlike white theme with more abstraction and explicit time-awareness semantics. **Not a shipped UI or approved production implementation.**

## Product intent

**Time should be felt, not just read.** Saatbashi is an ambient experience of passing time, with an immersive visual expression of the present moment. The app retains calendar and prayer-time functions, but **prayer times, adhan markers, religious imagery, and prayer-related panels must not appear in the current concept home-screen exploration**. The environment keeps moving on its own; the user never needs to flip an hourglass, restart a timer, or tap repeatedly to see progress.

## Five design pillars

1. **Time is the protagonist:** motion and light encode the current time, not arbitrary decorative loops.
2. **Flow and immersion:** a deep, dreamlike world of sky, mist, light and distant horizons, with minimal interface chrome.
3. **Halos, not mascots:** ambiguous luminous orbs/glows can imply presence; an elderly human guide is no longer the default main-brand motif. Preserve existing assets until an approved rebrand.
4. **Calm without coercion:** no guilt counters, streaks, urgent red urgency cues or forced notifications. Intentional rest is legitimate.
5. **Clarity within abstraction:** always readable clock, Jalali date, and an intelligible representation of the current moment and elapsed day. Secondary product functions can remain accessible through navigation without appearing in these concepts. Visual atmosphere must not obscure semantics or accessibility.

## Visual system — provisional tokens

- **Chosen main theme: bright ivory white** (`#FBFAFD`) and fog white (`#F2EFF9`), with subtle lavender (`#DAD0F4`) and peach (`#FFE4D1`) washes. Not a dark sky/landscape motif.
- Light accents: pastel lilac `#A89CDA`, warm pearl gold `#F4D6A0`, delicate blue `#DCEBFF`. These are **provisional** and require contrast testing.
- Functional text must use readable muted indigo/ink (`#615879` for secondary text only; darker for primary) instead of low-contrast pastel numerals. Keep bright glow behind text under control.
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
- Strength: warm, contemplative, enough space for clock, date, and an ambient time signal.
- Risk: lower precision for “where am I in the day?” unless a readable track is included.
- Test: glanceability and legibility under daylight.

**Selected direction for further work: C, reinterpreted as «هالهٔ اکنون» (Halo of Now)** with an **ivory-white, highly abstract flowing atmosphere**. Borrow A's explicit passage-of-time semantics and B's luminous center/halos. No literal mountains, planets, suns, photorealistic skies, religious illustrations, or prayer times on this exploratory home screen. Existing images are moodboards only: their example dates/time do not indicate real or verified date data.

## Selected concept — «هالهٔ اکنون» (Halo of Now)

**Promise:** «گذر زمان را ببین؛ بی‌آنکه لازم باشد مدام ساعت را چک کنی».

The user-chosen **third visual concept** becomes a bright, dreamlike, strongly abstract interface rather than a landscape or generic wallpaper. Its art is a softly glowing ivory field with lilac-peach translucent silk, a drifting loop/vortex shape, an unobtrusive glowing path and one luminous dot for **اکنون**. The design must express a real temporal model:

| Visual element | Semantic meaning | Implementation requirement |
|---|---|---|
| Luminous moving core | **Now** | Position derived from actual current time, never an arbitrary animation loop. |
| Soft luminous trail behind Now | **Elapsed time** | Extent must reflect the completed fraction of the defined day/window. |
| Delicate, almost-transparent path ahead | **Time still ahead** | Extent must reflect the remaining fraction. Avoid implying prediction or urgency. |
| Halo around Now | **Awareness/attention** | Subtle breathing motion that can be disabled; *not* a claim of measuring cognition. |
| Floating translucent veil | **Dream/flow** | Slow aesthetic motion; no false implications about temporal progress. |

### Temporal mapping

- Default to a **24-hour local calendar day** for the home visual signal: `progress = elapsedSecondsSinceLocalMidnight / secondsInCurrentLocalDay`, not always divide by a hardcoded 86,400 because DST can vary the length of a local day.
- Optional alternative: configurable **waking window** (start/end; may cross midnight). Show the perspective explicitly as `روز` versus `زمان بیداری`; never silently switch.
- Map normalized `progress ∈ [0,1]` to a non-self-intersecting, consistently oriented visible arc/path of fixed endpoints. Even when the surrounding ribbons wind freely, the core's location must be deterministic and unmistakable.
- For a clearer glance, show a calm and truthful secondary hint on tap, e.g. `۶۸٪ از امروز گذشته`, and optionally `باقی‌مانده`; don't default to pressure-oriented countdown messages.
- Trail = arc segment from start to Now. Future = arc segment from Now to end. Preserve continuity at midnight and for time-zone changes, and expose an accessible nonvisual text equivalent.
- Decorative particles may move continuously at their own slow speed; do not make particle speed imply increased/accelerated real time. If the background animation stops in a hidden browser tab, restore the right position on resume.

### Screen content & behavior (concept, not implementation)

1. Near top: small `ساعت‌باشی` wordmark; one settings affordance.
2. Large readable **live time** and Jalali date, with enough contrast over pale ambient light.
3. Main focus: luminous **اکنون** on a graceful time-flow arc, with elapsed trail on one side and transparent future on the other. The core shifts continuously with the real clock.
4. Soft haptic-free visual awareness cue: a gentle secondary halo pulse at an adjustable interval **only in a foreground-visible view**; allow disabling motion. No mandatory notifications.
5. On touch of the time path or core: a lightweight detail that briefly explains elapsed/remaining day and quickly disappears; not required for the ambient experience.
6. Minimal navigation to existing calendar and settings; no prayer/adhaan information or icons in the three home concepts. Existing prayer features elsewhere stay intact.

### Why it is time-awareness, not just decoration

- **At a glance**, one can see whether the current day has just begun, is midway through, or is ending.
- **Without manual upkeep**, elapsed/remaining time advances based on the real clock.
- The **present moment is visibly situated** between a past that has passed and a future that is still available.
- Awareness is not equivalent to task tracking, guilt, productivity scoring or unverified detection of the user's mental state.

### Motion study / validation

Create a controllable **24-hour timeline scrubber only in prototype/dev mode** to demonstrate the visual progression 00:00 → 06:00 → 12:00 → 18:00 → 23:59. The consumer interface must not require scrubbing or starting a timer. Test (a) can users tell where they are in the day within 2 seconds, (b) does the view feel calming rather than rushed, and (c) can they distinguish genuine temporal encoding from decorative halo motion. Add a reduced-motion/static-accessible variant.

### MVP technical approach

- Android: Jetpack Compose Canvas/DrawScope and lightweight animation. Widget remains native/power-aware; no assumption of 1 Hz redraw in the launcher.
- Web: React + SVG/CSS transformations for the foreground-visible scene. Retain prerendered SEO routes with time-dependent content client-only.
- Keep effects device-conscious, with no always-on GPU scene or background timing promises.
- Validate readable Persian numerals on light backgrounds, RTL, font scaling, clock updates, DST, timezone changes, background/resume, and battery/performance.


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
