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

## Planned enhancements

- [ ] **v0.0.3 — Analytics and training history**
  - [ ] Advanced analytics charts for volume, estimated 1RM, frequency and body-weight trend.
  - [ ] Per-exercise history and personal-best timeline.
  - [ ] Weekly adherence and muscle-group volume summaries.
  - [ ] Configurable exercise substitutions and equipment inventory.
- [ ] **v0.0.4 — Routine customization**
  - [ ] Custom routine builder with drag/reorder, exercise search and editable sets/reps/rest.
  - [ ] Save multiple routine templates and schedule rotation.
  - [ ] Superset, drop-set and warm-up-set support.
  - [ ] Rest-day / training calendar and session templates.
- [ ] **v0.0.5 — Recovery and coaching signals**
  - [ ] Body-part recovery heatmap based on logged set volume and user-reported soreness.
  - [ ] Readiness, fatigue and deload review controls.
  - [ ] Better exercise substitution explanations and explicit exclusion review.
  - [ ] Accessible movement instructions and form-cue library authored locally.
- [ ] **v0.0.6 — Offline and portability**
  - [ ] PWA manifest and service-worker offline caching.
  - [ ] Install prompt / app icons and offline update messaging.
  - [ ] Backup schema migrations and backup integrity checks.
  - [ ] Optional CSV export for workout and body measurement data.
- [ ] **v0.1.0 — Quality and extensibility**
  - [ ] Expanded automated tests for workout progression, energy formulas and backup round-trips.
  - [ ] Accessibility review, keyboard-only workout logging and screen-reader announcements.
  - [ ] Performance and browser-compatibility review.

## Product guardrails

- Free, client-side and zero-API remain non-negotiable.
- No account, cloud sync, tracking pixel, advertising SDK or third-party analytics.
- No generated plan is medical advice; injury and health filters must remain transparent and conservative.
- Future versions must include updated `HANDOFF.md`, `ROADMAP.md` and `FILE_INDEX.md` in every ZIP.
