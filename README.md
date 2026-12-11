# Saatbashi (ساعت‌باشی)

The *sa'at-bashi* was the court official who kept track of time, the calendar, and prayer hours. **Saatbashi is evolving into a calm companion for awareness of passing time**: «ساعت‌باشی — زمان را زندگی کن». Unlike a timer or hourglass, the experience should make time visible without repeated manual action. This direction is described in [Time Awareness Vision](docs/time-awareness-vision.md) and tracked in [#137](https://github.com/mhdolatabadi/saatbashi/issues/137).

**Currently shipped:** solar/lunar/Gregorian calendars, occasions and holidays, prayer times and adhan features, and a date converter. These features remain part of the product; local legacy qada data are preserved.

The project was called Atid (عتید) at first. The repository, the Android application ID (`ir.mhdolatabadi.atid`), the Docker/Compose names and the domain keep that identifier so existing installs and links keep working.

- `app/`: Android app (Kotlin + Jetpack Compose)
- `web/`: web version (Vite + React + TypeScript); see [`web/README.md`](web/README.md)
- `deploy/`: server deployment of the web version; see [`deploy/README.md`](deploy/README.md)
