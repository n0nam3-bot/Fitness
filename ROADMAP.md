# Fitness — ROADMAP

## Release Status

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
  - [x] Persistent Metric (kg/cm) and Imperial (lb/ft-in) display preferences.
  - [x] Feet-and-inches height entry and canonical centimeter conversion.
  - [x] Unit-aware profile, workout, progress, chart and strength-tool values.
  - [x] Preserve historical records and backups in canonical kg/cm.
  - [x] Keep audit-gated GitHub Pages artifact and deploy stages.

- [x] **v0.0.3 — Training analytics and custom routines**
  - [x] Eight-week working-set chart and 30-day workload totals.
  - [x] Seven-day muscle distribution and per-exercise history / estimated 1RM.
  - [x] Multi-day custom routine builder with editable exercise order, sets, reps and rest.
  - [x] Saved routine templates, edit, use and delete controls.
  - [x] Filter custom exercise choices using profile equipment and issue flags.

- [x] **v0.0.4 — Recovery, readiness and bodybuilding progression**
  - [x] Daily sleep, energy, stress and soreness self-report, with history.
  - [x] Ten-part workload / soreness heatmap and separate pain caution.
  - [x] Fatigue review across completed sessions.
  - [x] Balanced, hypertrophy and conservative progression styles, with RPE cap.
  - [x] Double progression and user-controlled one-time lighter week.

- [x] **v0.0.5 — Routine depth and exercise controls**
  - [x] User-managed, exact equipment inventory with migration from previous profile presets.
  - [x] Equipment- and issue-aware exercise library review and explanations.
  - [x] Like-for-like, screened exercise substitutions in generated and custom routines.
  - [x] Warm-up ramp sets, working sets, optional drop sets and superset grouping in the logger.
  - [x] Exclude warm-ups from work-volume and progression calculations while retaining pain cautions.
  - [x] Exclude drop sets from automatic load-progression criteria while retaining logged workload.
  - [x] Monday-first weekly schedule with reusable day/rest assignments and make-up / repeat starts.
  - [x] Preserve all new fields in existing local storage and JSON backups; add schedule, equipment and set-type regression tests.

- [x] **v0.0.6 — Offline and portability**
  - [x] PWA manifest and service-worker offline caching.
  - [x] Install prompt / app icons and offline update messaging.
  - [x] Backup schema migrations and backup integrity checks.
  - [x] Optional CSV export for workout and body measurement data.

- [x] **v0.1.0 — Quality and extensibility**
  - [x] Expanded automated tests for progression, energy formulas and backup round-trips.
  - [x] Accessibility review, keyboard-only workout logging and screen-reader announcements.
  - [x] User-configurable plate inventory and calorie estimate assumptions.

- [x] **v0.1.1 — Phone reliability**
  - [x] Rest timer stays accurate after the screen locks.
  - [x] Reliable rest sound and file downloads.
  - [x] Chromium performance and layout review.

- [x] **v0.2.0 — Corrections and rest control**
  - [x] Edit or delete logged sets and workouts.
  - [x] Adjustable rest timer lengths.

- [x] **v0.3.0 — Design pass**
  - [x] Design direction, touch targets, contrast and plain copy.

- [x] **v0.4.0: Visual refresh**
  - [x] Plate color theme, three-step start guide, clearer nav icons, up next card first.

- [x] **v0.4.1: Graphite colors**
  - [x] Neutral gray and white theme; removed yellow, bright blue and colored first letters.

- [x] **v0.4.2: Crimson selection**
  - [x] Crimson for selected items and main actions, highlighted current start step, crimson app icons.

- [x] **v0.4.3: Your colors**
  - [x] Background and accent presets, color wheel and hex entry, including light mode.

- [x] **v0.4.4: Form guides and movement visuals**
  - [x] Setup, steps, mistakes and muscles for all 29 exercises; offline start and finish diagrams.

- [x] **v0.4.5: Animated form guides**
  - [x] Looping movement with equipment, direction arrow, changing instruction and pause.

- [x] **v0.5.0: Rotating guides and exercise directory**
  - [x] Drag to rotate, preset angles, slow motion; added the missing back leg in lunges.
  - [x] Exercise directory with filters and profile checks.
  - [x] Clearer "Discard workout" button.

- [x] **v0.6.0: More exercises and ratings**
  - [x] 67 exercises, each with a 5-star rating; directory sorts by rating.

- [x] **v0.7.0: Ready-made programs**
  - [x] 8 rated programs adapted to equipment and issue filters.

- [x] **v0.8.0: Personal bests**
  - [x] Last-session numbers, best set, animated 🔥, README brought up to date.

- [x] **v0.9.0: Coaching**
  - [x] Weekly review, five-week blocks with a lighter week, recommended program.

- [x] **v0.10.0: Demonstrations, batch 1**
  - [x] Plank arms fixed, steady limb lengths, fuller figure.
  - [x] Pull-up, bent-over row and hip thrust.

- [x] **v0.11.0: Faster workouts**
  - [x] Fixed three guides that would not open; swap, notes, Same as last.

- [x] **v0.11.1: Your own exercises**
  - [x] Custom exercises and favorites.

- [x] **v0.11.2: Startup crash fix**
  - [x] Saved plans load again; page titles back above the added buttons; startup test.

- [x] **v0.12.0: Easy logging**
  - [x] One row per set, timer only while resting, screen awake, finish summary.

- [x] **v0.13.0: Easy start**
  - [x] Quick setup, four phone tabs, one Start button, plan before settings, no placeholder body data.

- [x] **v0.14.0: Streak, records, more exercises**
  - [x] Weekly streak, records list, gym and home variations.

- [x] **v0.15.0: Correct placements, more workouts**
  - [x] Equipment and posture fixes, new exercises and three programs.

- [x] **v0.16.0: Beyond lifting and more demonstrations**
  - [x] Warm-up, mobility and cardio sessions.
  - [x] Flyes, side plank and fuller figures (from batch 2).

- [x] **v0.16.1: Demonstrations, batch 2 remainder**
  - [x] Every animation reviewed by eye; floor press, pull-through, good morning, dumbbell and sumo squat, box and hack squat, kneeling pulldown corrected.

- [x] **v0.17.0: Reasons to return**
  - [x] Strength chart, monthly summary, calendar reminder file, CSV import (removed in v0.19.0).
  - [x] One-side movement for single-leg and single-arm variations; goblet split squat hold.

- [x] **v0.18.0: Reliability groundwork**
  - [x] Backup reminder, layout and accessibility scan in Chromium, plan priority fix.

- [x] **v0.18.1: Audit fixes**
  - [x] Import matching, single-arm dumbbells, design notes updated.

- [x] **v0.19.0: Injury safety**
  - [x] Stricter filters, check at workout start, hips and ankles, setup warning.
  - [x] Removed other-app import; renamed to Unbenched.

- [x] **v0.20.0: Plain language**
  - [x] Personal-log wording; shorter labels and helper text.

- [x] **v0.20.1: Pain scores and return plan**
  - [x] Scores before and after, three stages, own exercise variations.

- [x] **v0.20.2: README cleanup**
  - [x] README describes the app only.

- [x] **v0.20.3: One file per exercise**
  - [x] Exercise data organized by body area.

- [x] **v0.20.4: Guide fixes**
  - [x] Correct variation equipment, redrawn poses, one file per movement.

- [x] **v0.20.5: Warm-up and pain stop**
  - [x] Day-matched warm-up and cool-down, pain swaps, no-anchor band moves.

- [x] **v0.20.6: Workout on one page**
  - [x] Inline guides, moving warm-ups, swaps with motion and difficulty.

- [x] **v0.21.0: Warm-up like exercises**
  - [x] Same rotating guides, steps, pain reporting, timer fix.

- [x] **v0.21.1: Today logging**
  - [x] Forms on Today, header link, install bar at top, coach, food and tools cleanup.

- [x] **v0.22.0: Check-in first**
  - [x] Check-in above Up next, required before a new workout, lighter session on a low day.
  - [x] Done today badges; weight log moved below the library buttons; calorie estimate open.

- [x] **v0.22.1: Check-in adapts the workout**
  - [x] Rest, recovery and reduced levels, sore muscle changes, pain field and a flag showing what changed.

- [x] **v0.22.2: Practice set guidance**
  - [x] Weight and reps for warm-up practice sets, editable on Plan, lowered and flagged by check-in.

- [x] **v0.22.3: More exercises and pain location**
  - [x] 24 beginner to advanced movements, one file each; check-in pain area swaps only the affected lifts.

- [x] **v0.22.4: Bodybuilding coverage and alternatives**
  - [x] 26 movements: machines, carries and more swap options.

- [x] **v0.22.5: Ready-made programs review**
  - [x] Gentle and advanced programs, new movements, full days under injury filters.

- [x] **v0.22.6: Update indicator**
  - [x] Automatic update checks and a header Update button.

- [x] **v0.22.7: Scheduling audit**
  - [x] Today shows the next plan day; late workouts count on the calendar.

- [x] **v0.22.8: Protect data**
  - [x] Damaged records kept and flagged, no history limit, ask the browser to keep storage.
- [x] **v0.22.9: Accuracy**
  - [x] Weights rounded to your plates, pain scores in CSV, README counts.
- [x] **v0.23.0: Safety net**
  - [x] The audit taps through a whole workout before an upload is published.

- [x] **v0.23.1: Check-in polish**
  - [x] Shorter check-in, clearer start button, badge on one line.

- [x] **v0.23.2: Shorter screens**
  - [x] Plan days fold up, next one on top; exercise controls tucked away.

- [x] **v0.23.3: Home setup**
  - [x] Anchor, chair and counter choices; plans and swaps only use matching moves.
- [x] **v0.23.4: Bands and bodyweight**
  - [x] Progress by reps, then a harder version.

## Planned Enhancements

Order agreed with the owner on 1 January 2027.

- [ ] **v0.23.5: Pain history**
  - [ ] Trends by body area and the exercises before them.
- [ ] **v0.23.6: Rest days**
  - [ ] Start mobility or cardio from Today.
- [ ] **v0.23.7: Short on time**
  - [ ] 20, 30 or 45 minute versions that keep the main lifts.
- [ ] **v0.23.8: Form guides**
  - [ ] Review every animation from several angles.
- [ ] **v0.23.9: Share and restore**
  - [ ] Send one routine; preview a backup before restoring.
- [ ] **v0.23.10: Real phones**
  - [ ] IPhone, Android, screen reader and contrast checks.

- [ ] **v1.0.0: Reliability**
  - [ ] Real-device Safari and Firefox checks.
  - [ ] Screen reader and performance check on real phones.

## Product guardrails

- Free, client-side and zero-API remain non-negotiable.
- No account, cloud sync, tracking pixel, advertising SDK or third-party analytics.
- Plans are suggestions; injury filters stay visible and cautious.
- Future versions must include updated `HANDOFF.md`, `ROADMAP.md` and `FILE_INDEX.md` in every ZIP.
