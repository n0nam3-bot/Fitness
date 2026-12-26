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

## Release v0.0.4 — Recovery, readiness and bodybuilding progression

- [x] Daily self-reported check-in for sleep, energy, stress and muscle soreness.
- [x] Persistent history with one editable entry per day and backup compatibility.
- [x] Ten-part body workload / soreness heatmap built from the last seven days of logged sets and recent self-reports.
- [x] Transparent readiness summary with visible component scores and a separate recent-pain caution.
- [x] Fatigue trend review across recent completed sessions.
- [x] Selectable balanced, hypertrophy and conservative progression strategies.
- [x] User-selected RPE cap for load progression.
- [x] Double progression requires two successful sessions; hypertrophy mode may add one set when effort remains controlled.
- [x] Repeated high effort suggests load / set reduction; optional one-time lighter week is user-controlled.
- [x] Audit tests recovery scoring, heatmap aggregation, fatigue review, RPE cap and deload behavior.

## Planned enhancements

- [ ] **v0.0.5 — Routine depth and exercise controls**
  - [ ] Configurable exercise substitutions and user-managed equipment inventory.
  - [ ] Superset, drop-set and warm-up-set support in the workout logger.
  - [ ] Rest-day and training calendar with reusable session schedules.
  - [ ] Template rotation and weekly plan scheduling.
  - [ ] Better exercise substitution explanations and explicit exclusion review.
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
