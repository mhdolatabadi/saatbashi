# Saatbashi — Time Awareness Vision (Proposal)

Status: **product direction under review** (Issue #137). This document is a proposal, not a released feature.

## One-line promise

**ساعت‌باشی — زمان را زندگی کن.**

Saatbashi is a calm companion that helps people *notice time passing* without requiring them to keep checking a clock. It still provides accurate dates, calendars, and prayer times; the new differentiator is **ambient time awareness**.

## Why this change?

A person may open their phone for a specific purpose and later realize that twenty minutes have disappeared. Existing clocks are useful for knowing *what time it is*, but not necessarily for staying aware of *time passing*.

A physical hourglass is a poor primary metaphor for this job: it must be placed, watched, and flipped manually. A good time-awareness companion should instead run on its own, be easy to ignore when appropriate, and never require repeated activation just to work.

The goal is **agency, not maximal productivity**. A deliberate break is not wasted time. Deep focus without clock awareness can be healthy.

## Product pillars

### 1. Ambient passage (core)
- A continuous, unobtrusive visual cue for where the present moment sits in the day.
- Optional view of progress through a personally configured waking window.
- Accurate remaining/elapsed duration; no negative values after a window ends.
- No need to start a timer, flip a clock, or frequently open the app.
- A small Android launcher widget; a responsive live display in Web when visible.

### 2. Temporal landmarks (retain and elevate existing strengths)
- Solar, lunar, and Gregorian calendar, holidays and occasions.
- Prayer times, adhan reminders, next prayer, city selection.
- Existing daily time/sky track becomes a useful way to locate *now* in the day.
- Never hide existing essentials or erase local personal data.

### 3. Gentle return to awareness (experimental, opt-in)
- Android: evaluate brief haptic cues in **user-started sessions** or explicit opt-in modes, with a persistent stop control if a foreground service is needed.
- Two experimental schedules: predictable and varied intervals.
- Feedback after a session: useful / distracting / not noticed.
- Web: visual ambient cues while the page is visible; no claim of dependable haptics, screen-off delivery, or background timing.
- Do not use intrusive or anxiety-inducing alerts as defaults.

### 4. Behavior sensing (future, only with explicit permission)
- Potentially evaluate OS app-usage signals to infer *risk of unintentional drift*, not "wasted minutes" or mental state.
- Start with local-only data and explain Android Usage Access permission.
- Do not use Accessibility Service to inspect third-party screens by default.
- False positives, user control, and easy disablement are critical.

## First-screen experience (wireframe / information architecture)

```text
┌─────────────────────────────────────┐
│ ساعت‌باشی                  ۱۴:۴۸:۲۱ │
│  امروز، همین لحظه                    │
│                                     │
│   ●───────────◉────────────○        │
│   آغاز روز    اکنون      پایان روز  │
│                                     │
│   ۵۸٪ از زمان بیداری امروز گذشته     │
│                                     │
│  اذان بعدی: ...        [اوقات شرعی]  │
│  امروز: ...                  [تقویم] │
└─────────────────────────────────────┘
```

The exact design must be visually reviewed before implementing or shipping a redesign. Prefer the existing *live-sky* language and friendly elder identity instead of introducing a disconnected aesthetic. Avoid dense cards, judgmental red warnings, countdown anxiety and distracting animations.

## Existing technology and compatibility

- **Android**: Kotlin + Jetpack Compose (`app/`). Native widgets and haptics live here.
- **Web**: Vite + React + TypeScript (`web/`), prerendered SEO-friendly public routes. Time-dependent views remain client-only.
- **Do not migrate to Flutter solely for codebase uniformity**. A framework migration requires a separate proposal and proof of net benefit; the current web SEO/static output is important.
- Keep Android application ID `ir.mhdolatabadi.atid`, existing domain `saatbashi.ir`, and deployment identifiers, preserving updates and links.
- Preserve calendar, prayer times, local state, accessibility, Persian/RTL and offline behavior.

## Proposed validation experiment

Hypothesis: An ambient time cue improves *spontaneous awareness of unintended prolonged phone use*, with acceptable interruption cost.

Compare conditions within a user: baseline (no new cue), subtle visual-only cue, and opt-in Android haptic cue. Collect lightweight self-report about when the person first notices an unintended detour, perceived distraction, and whether the cue helped. Avoid claiming mental-state detection or causal effectiveness before testing.

## Delivery sequence

1. **Identity design review**: this vision, brand voice, two main-screen mockups (Web + Android), explicit decision on mascot and home hierarchy.
2. **Ambient day view**: live day position and optional waking-window progress on Android + Web; existing calendar/prayer navigation retained; unit and UI tests.
3. **Android launcher widget**: glanceable continuous time progress with power-aware OS updates and accessibility labels.
4. **Haptic experiment**: optional, reversible sessions; foreground/background behavior audited for OS policies, battery and interruption cost.
5. **Only then** decide whether behavior-based sensing adds real value.

## Non-goals

Task management or a Todoist competitor (Menwaal does that), automatically judging leisure, logging every second, an always-on microphone/camera, mandatory account or cloud processing, and mandatory frequent reminders.

## Success criteria

- The user can see the passage of their day with **no repeated manual setup**.
- Users can still find the calendar and prayer times immediately.
- No data loss, accidental new permissions, unwanted background battery drain, or broken SEO.
- Testable, observable benefits rather than a promise to alter the human brain's internal clock.
