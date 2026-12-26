# Fitness — ROADMAP

## Release status

- [x] **v0.0.1 — Initial browser-only foundation**
  - [x] Dark-mode-first responsive dashboard and mobile navigation.
  - [x] Persistent biometrics, goals, experience, equipment and issue-adjusting profile.
  - [x] Adaptive 2–6 day routine generation with conservative issue-tag screening.
  - [x] Workout player with set/reps/load/RPE/pain logging and auto-start rest timer.
  - [x] Double-progression suggestions with conservative fatigue/pain response.
  - [x] Warm-up calculator, 1RM estimator and plate-loading calculator.
  - [x] BMR/TDEE, calorie/protein guidance and MET session-burn estimate.
  - [x] Weight and body measurement notes, private IndexedDB photo log.
  - [x] JSON backup/import/reset.
  - [x] GitHub Pages-ready static layout, mobile ZIP workflow and zero-dependency audit.
- [x] **v0.0.2 — Metric / Imperial preferences and publishing**
  - [x] Persistent Metric (kg/cm) and Imperial (lb/ft-in) preference.
  - [x] Feet-and-inches height entry with safe conversion to canonical centimeters.
  - [x] Weight and body-measurement conversion across profile, workout and progress screens.
  - [x] Unit-aware 1RM output, chart summaries and protein-range guidance.
  - [x] Preserve existing history/backups in canonical kg/cm when units change.
  - [x] Audit unit conversions and retain the gated GitHub Pages artifact/deploy stages.

- [x] **v0.0.3 — Training analytics and routine customization**
  - [x] Eight-week logged working-set trend chart and 30-day workload summaries.
  - [x] Seven-day muscle-group set distribution from completed sessions.
  - [x] Per-exercise history with session, set, top-load, RPE and estimated 1RM records.
  - [x] Multi-day custom routine builder with ordered exercises, editable sets/reps/rest, saved templates, edit, use and delete controls.
  - [x] Persist custom templates inside the existing routines storage key without breaking v0.0.2 backups.
  - [x] Screen custom exercise choices using current equipment and issue flags.

## Planned enhancements

- [ ] **v0.0.4 — Routine depth and exercise controls**
  - [ ] Configurable exercise substitutions and user-managed equipment inventory.
  - [ ] Superset, drop-set and warm-up-set support in the workout logger.
  - [ ] Rest-day and training calendar with reusable session schedules.
  - [ ] Template rotation and weekly plan scheduling.
- [ ] **v0.0.5 — Recovery and coaching signals**
  - [ ] Body-part recovery heatmap based on logged set volume and user-reported soreness.
  - [ ] Readiness, fatigue and deload review controls.
  - [ ] Better exercise substitution explanations and explicit exclusion review.
  - [ ] Accessible movement instructions and locally authored form-cue library.
- [ ] **v0.0.6 — Offline and portability**
  - [ ] PWA manifest and service-worker offline caching.
  - [ ] Install prompt / app icons and offline update messaging.
  - [ ] Backup schema migrations and backup integrity checks.
  - [ ] Optional CSV export for workout and body measurement data.
- [ ] **v0.1.0 — Quality and extensibility**
  - [ ] Expanded automated tests for progression, energy formulas and backup round-trips.
  - [ ] Accessibility review, keyboard-only workout logging and screen-reader announcements.
  - [ ] User-configurable plate inventory and calorie estimate assumptions.
  - [ ] Performance and browser-compatibility review.

## Product guardrails

- Free, client-side and zero-API remain non-negotiable.
- No account, cloud sync, tracking pixel, advertising SDK or third-party analytics.
- No generated plan is medical advice; injury and health filters must remain transparent and conservative.
- Future versions must include updated `HANDOFF.md`, `ROADMAP.md` and `FILE_INDEX.md` in every ZIP.
