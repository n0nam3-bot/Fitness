# Fitness — HANDOFF

## Project identity

- **Project:** Fitness
- **Version:** v0.23.6
- **Purpose:** Free, zero-API, client-side bodybuilding, workout tracking and adaptive fitness app.
- **Hosting:** GitHub Pages, static artifact deployment.
- **Runtime:** Vanilla HTML5, CSS3 and browser ES modules. No framework, package install, remote service, telemetry or backend.

## Architecture rules

1. Keep the app browser-only. Do not add paid APIs, AI services, server calls, remote storage, third-party analytics / telemetry or required accounts. In-app analytics may only calculate from local records.
2. Keep runtime dependencies at zero. Use native browser APIs and small local modules under `js/`.
3. Preserve mobile-first layout, keyboard accessibility, semantic labels, readable contrast and responsive desktop layout.
4. Store ordinary profile, training, routine, progress and settings data in the documented `localStorage` keys. Keep image blobs in IndexedDB; never place photo payloads in `localStorage`.
5. All user data stays on the device. Be explicit that browser-data clearing removes it. Preserve JSON export/import and reset capability.
6. The injury and comfort filter matches movement names and can miss things. Never claim a move or target is safe. Write all copy as a personal log, not a client or patient review, with one short stop-on-sharp-pain note where it matters.
7. Use progressive overload as an assistive suggestion only. Respect pain/fatigue reports, avoid automatic escalation when feedback is concerning, and never imply users should train through pain.
8. Keep the repository GitHub Pages compatible: relative asset paths, no build step, no package install and no server routes.
9. The mobile ZIP workflow extracts at repository root. ZIP entries must be repository-relative and must not contain a wrapper directory.
10. Keep the audit dependency-free and ensure repository metadata agrees with actual files.
11. Store numeric weight values canonically in kilograms and height/body measurements canonically in centimeters. Convert only at UI input/output boundaries. Do not rewrite historical workout or progress records when the display preference changes.
12. Keep the `kg` / `lb` setting in `fitness.v1.settings`; normalize unknown or missing values to `kg` for backward compatibility.

## Mandatory handoff and ZIP rules

When a release ships, move its `ROADMAP.md` entry to **Release Status**. Never tick it inside **Planned Enhancements**; the audit fails if you do.

Raise only the last version number (0.20.1, 0.20.2) unless the owner asks for more. All content is our own: do not copy lists, text or code from other projects.

Update `README.md` whenever features or the version change. It describes the app as it is now: no "New in" sections. Release notes go in `ROADMAP.md` and the version history here.

Every future ZIP delivery must include updated copies of all three governance files:

- `HANDOFF.md`
- `ROADMAP.md`
- `FILE_INDEX.md`

Update the version history, current state, roadmap status, and complete file index whenever files or behavior change. Do not ship a ZIP that omits these governance documents. Keep raw file URLs in `FILE_INDEX.md` on the `main` branch. Ensure the audit passes before delivery.

### ZIP layout

The archive root must contain repository-relative paths directly (for example `index.html`, `css/styles.css`, `js/app.js`, `.github/workflows/extract-uploads.yml`). Do not place the project under a version-named wrapper folder.

## Version history

| Version | State | Notes |
|---|---|---|
| v0.0.1 | Initial implementation | Responsive dashboard, profile and issue flags, routine generation, workout logging and progressive-overload suggestions, rest timer, tools, energy estimates, progress logs/photos, JSON backup/import/reset and mobile ZIP workflow. |
| v0.0.2 | Unit preference release | Persistent kg/cm or lb/ft-in display preference; converted profile, workout, progress and strength-tool inputs/outputs; canonical metric storage; conversion audit tests; Pages audit-and-deploy pipeline. |
| v0.0.3 | Analytics and custom routines | Eight-week logged-set chart, 30-day training totals, seven-day muscle-group set distribution, per-exercise history and estimated 1RM trends, plus saved multi-day custom routines with editable exercise order, sets, reps and rest. |
| v0.0.4 | Recovery and readiness | Daily readiness records, 10-group soreness/workload heatmap, fatigue review, selectable progression style and one-time deload support. |
| v0.0.5 | Routine controls and scheduling | Exact equipment inventory, screened substitutions, warm-up / working / drop sets, superset groups, reusable Monday-first weekly schedule and local calendar. |
| v0.0.6 | Offline and portability | PWA install and offline cache, update prompt, backup schema 2 with SHA-256 check, CSV export. |
| v0.1.0 | Quality and extensibility | Plate inventory, adjustable adult nutrition assumptions, keyboard set logging, screen-reader announcements, added tests. |
| v0.1.1 | Phone reliability | Timestamp-based rest timer, reusable audio context, delayed download URL cleanup, Chromium smoke test. |
| v0.2.0 | Corrections and rest control | Edit or delete sets and workouts; adjustable rest; lower set rows now log their own values. |
| v0.3.0 | Design pass | `DESIGN.md`, 44px controls, 12px text floor, contrast and copy fixes. |
| v0.4.0 | Visual refresh | Plate colors, start guide, drawn nav icons, up next card first, roadmap restructure. |
| v0.4.1 | Graphite colors | Replaced the plate color theme with neutral gray and white. |
| v0.4.2 | Crimson selection | Crimson selected states and actions, current step highlight, icons. |
| v0.4.3 | Your colors | User background and accent, light mode. |
| v0.4.4 | Form guides | Exercise instructions and offline diagrams. |
| v0.4.5 | Animated guides | Moving figures with equipment and plain instructions. |
| v0.5.0 | Rotation and directory | Rotatable form guides, `js/directory.js`, Discard workout button. |
| v0.6.0 | More exercises and ratings | 38 exercises added in `MORE` (engine.js), 1–5 star `rating` on every exercise. Plans still prefer the original 29. |
| v0.7.0 | Ready-made programs | `js/programs.js`: 8 programs saved as custom templates with id `program-*`; reusing one overwrites edits to that template. No new keys. |
| v0.8.0 | Personal bests | `js/records.js` (derived, no new storage). README rewritten; the audit now checks its version heading. |
| v0.9.0 | Coaching | `js/coach.js`. Adds optional `routines.block.startedAt` (cleared by a new plan) and `lighter` on lighter-week sessions. |
| v0.10.0 | Demonstrations, batch 1 | Plank arms fixed, limb lengths held by `swing`/`joint` in guides.js, fuller figure, pull-up, barbell row, hip thrust. |
| v0.11.0 | Guide fix and faster workouts | Pose `avoid` must be an array and `second` a string (tests/guides.js checks). Swap, notes (`note` on session exercises), Same as last. |
| v0.11.1 | Favorites and own exercises | `settings.favorites` (ids) and `settings.customExercises` (cleaned by `registerCustomExercises`). |
| v0.11.2 | Startup crash fix | v0.11.0 put workout tools into `renderPlan`, crashing startup for saved plans. `tests/boot.js` now starts the app with saved data. |
| v0.12.0 | Easy logging | Compact set rows, `#restDock.resting`, wake lock, `sessionSummary` in records.js. Run a phone-size browser walkthrough before release. |
| v0.13.0 | Easy start | `js/setup.js` (quick setup, More menu), optional `settings.bodyConfirmed`, plan shown before progression settings. |
| v0.14.0 | Streak, records, variations | `VARIATIONS` in engine.js (`look` = whose animation and equipment to draw), `weekStreak`, `allRecords`. |
| v0.15.0 | Placement pass | `diagram(key, at, id, view, ex)` draws equipment and posture from `ex.gear` and `ex.name`. Render every figure and check it by eye after pose changes. |
| v0.16.0 | Beyond lifting | `js/beyond.js` sessions, `settings.beyondLog` (last 200 `{name, date}`), fly and side plank patterns. |
| v0.16.1 | Demonstration fixes | `patternFor` in guides.js overrides the borrowed movement by exercise name. |
| v0.17.0 | Reports and import | `js/reports.js`. Imported sessions use the normal session shape, `import-*` ids, 250 cap. No new keys. Import tested only with sample rows. |
| v0.18.0 | Reliability groundwork | Backup reminder; new exercises must set `extra:true` so plans keep their preferred movements. |
| v0.18.1 | Audit fixes | Import name matching (removed in v0.19.0), one dumbbell for single-arm moves, DESIGN.md matches the current logger. |
| v0.19.0 | Injury safety | `js/safety.js`: name rules add `avoid` tags; `safeDay` screens every workout start. Hips and ankles added. CSV import from other apps removed. Do not reintroduce other apps’ names. The app is now Unbenched; the backup `app` value, `fitness.v1.*` keys and the repository path stay `Fitness` so saved data and backups keep working. |
| v0.20.0 | Plain language | Clinical framing removed and helper text cut. Copy, version and cache only; storage keys and units unchanged. A doctor note remains only for heart or blood pressure and special diets. |
| v0.20.1 | Pain scores and return plan | `js/return.js`; optional `settings.returnPlan`, session `painBefore`, `painAfter`, `returnStage`. Own variations replace the borrowed list. No new keys. |
| v0.20.2 | README cleanup | Release notes removed from README; audit blocks their return. |
| v0.20.3 | One file per exercise | Exercise data, setup text and difficulty moved to `js/exercises/`. No behavior or storage changes. |
| v0.20.4 | Guide fixes | Variation equipment matches the main lift. Movements moved to `js/guides/`; side plank, reverse lunge, one-arm row, anti-rotation press and seated raise redrawn. |
| v0.20.5 | Warm-up and pain stop | `js/session.js`; optional session exercise `stopped`, `painArea`, `swapped`, `fromPain`. Band pulldown and pressdown need no anchor. No new keys. |
| v0.20.6 | Workout on one page | Guides inline, one card open at a time, warm-up, cool-down and cardio in the workout, Beyond lifting card removed, effort asked once per exercise. Optional session `prep`, exercise `effort`. |
| v0.21.0 | Warm-up like exercises | Warm-up, cool-down and cardio steps use `mountGuide`; Back, step list, This hurts (optional session `prepPain`), one timer. Movement files have real text and targets. |
| v0.21.1 | Today logging | Check-in and measurement forms live on Today, results stay in Progress. Name goes to Today, install bar at top, plate help in barbell cards, return plan and training block shown only when useful. |
| v0.22.0 | Check-in first | `startWorkout` requires today’s check-in; score under 60 drops one set (min 2) and 10% weight. One weight log per day. |
| v0.22.1 | Adaptive check-in | `js/adapt.js`: rest if pain 7+, score under 35, or sleep under 4 with energy 1; recovery if pain 4+, score under 50 or sleep under 5; reduced if score under 65 or sleep under 6. Soreness 6+ trims, 9+ removes. `active.checkin` and check `pain` are new optional fields. |
| v0.22.2 | Practice sets | `practicePlan` in adapt.js; `settings.warmupKg` (default 5 lb or 2.5 kg). Halved on recovery level or that muscle sore 8+. |
| v0.22.3 | Catalog and pain area | New movements are files in `js/exercises/` with `extra` and `difficulty`. Check `painArea`: 4 to 6 swaps or removes matching `avoid` exercises; 1 to 3 lightens them. |
| v0.22.4 | More alternatives | 26 exercise files; front-view `SPREAD` movements in guides.js. No safe swap is assumed for knee squats or elbow curls and extensions. |
| v0.22.5 | Programs review | 15 programs. Non-advanced programs never include difficulty 2; audit checks every program against single injury filters. |
| v0.22.6 | Update indicator | The app checks for a new version on open, on return, on reconnect and every 15 minutes. A header button shows the download, then applies it. No storage changes. |
| v0.22.7 | Scheduling audit | Today follows the last logged plan day (`nextUp` in `js/schedule.js`); calendar ticks a workout done on another day of the same week. No storage changes. |
| v0.22.8 | Protect data | Damaged copies, no caps on workouts, weight logs or check-ins, persistent storage requested, retired exercise ids now migrated in the active plan. |
| v0.22.9 | Accuracy | Suggested weights rounded with `loadable` in `js/units.js`; workout CSV gains pain columns; audit checks README counts. No storage changes. |
| v0.23.0 | Safety net | `tests/flow.js` taps through a workout in Chrome; the audit runs it, so a failure blocks commit and deploy. No app changes. |
| v0.23.1 | Check-in polish | Two-column soreness sliders, button reads “Check in to start” until today’s check-in is saved. No storage changes. |
| v0.23.3 | Home setup | `profile.homeSetup` (optional: anchor, chair, counter) filtered by `homeNeeds` when no machines or cables. Missing means all. |
| v0.23.2 | Shorter screens | Plan days fold, next first (`foldDays`); per-exercise controls under Change. Planned items renumbered, because v0.23.1 was used for check-in polish. Check ROADMAP.md before numbering a release. |
| v0.23.4 | Bands and bodyweight | `js/reps.js`: rep targets and harder steps for unweighted work. Optional plan and session field `stepUp`. No new keys. |
| v0.23.5 | Pain history | `js/painlog.js` and a Progress panel; reads saved check-ins and workouts. No storage changes. |
| v0.23.6 | Rest days | `js/restday.js`: Today panel for mobility and cardio, logged in `settings.beyondLog`. No new keys. |

## localStorage schema

The schema marker is `fitness.v1.schema` with value `0.23.6`; the same six storage keys are retained for backward compatibility. An unreadable record is copied to `<key>.damaged` before the app starts that record fresh. Older `0.0.1`–`0.0.4` data is merged with safe defaults when loaded.

| Key | Shape / purpose |
|---|---|
| `fitness.v1.schema` | Current stored data schema version string. |
| `fitness.v1.profile` | Biometrics (`age`, `sex`, `heightCm`, `weightKg`, `targetWeightKg`, `activity`), goal, experience, equipment preset, concrete `equipmentInventory`, days and issue flags. Values stay in cm/kg. Legacy profiles without an inventory migrate from their previous equipment preset. |
| `fitness.v1.routines` | Active plan, session split and exercise prescriptions, optional `customTemplates`, and optional `weekSchedule`. The schedule is seven Monday-first integers: `-1` is a rest day; `0`–`5` reference a plan day. Target loads are in kg. |
| `fitness.v1.sessions` | `{ active, history }`; active session survives refresh. Sessions include `dayIndex` and optional `scheduledFor`. Logs preserve set `kind` (`warmup`, `working`, or `drop`), reps, load in kg, RPE, pain and timestamp. Old logs without `kind` are treated as working sets. |
| `fitness.v1.progress` | `{ weightLogs, measurements, readinessChecks }`; body weight, waist, chest and arm values stay in kg/cm. `readinessChecks` is an array and defaults to `[]` for older backups. |
| `fitness.v1.settings` | `{ unit, restSeconds, progressionStyle, effortCap, deloadNext, colors, beyondLog, lastBackupAt, backupSnoozedAt }`; unit defaults to `kg`, progression style to `balanced`, effort cap to RPE 8, and `deloadNext` to false. |

### Unit conversion rules

- Pounds ↔ kilograms use the exact factor `1 lb = 0.45359237 kg`.
- Inches ↔ centimeters use `1 in = 2.54 cm`.
- Imperial height uses whole feet plus decimal inches (for example, 5 ft and 10.5 in).
- Overview weight cards, weight chart summary, workout set targets and logs, progress check-ins, progress history, and 1RM output follow the selected weight unit.
- Waist, chest and arm check-ins follow the selected length unit. Metric displays centimeters; Imperial displays inches.
- Warm-up and plate calculators retain their own explicit unit controls; the global preference selects sensible starting units when the tool screen opens.
- BMR, TDEE, MET calorie estimates, progression calculations and all saved workout/progress data continue using canonical kg/cm values.

### IndexedDB media schema

- Database: `fitness-local-media`
- Version: `1`
- Object store: `progress-photos`, key path `id`
- Record: `{ id, createdAt, note, blob }`
- Images are resized and JPEG-compressed in-browser before storage. JSON backup serializes them as data URLs only during export; import restores them to IndexedDB.

## Training analytics and custom routine data

- `js/analytics.js` is a pure local-data module. It summarizes completed sessions, working-set counts, 30-day logged load×reps estimates, weekly set trends, muscle-group distribution and per-exercise history.
- Estimated 1RM uses the Epley equation only for logged sets of 1–12 reps; it is a trend estimate, not a maximal-lift recommendation.
- Muscle distribution counts logged working sets over the last seven days. It is not a recovery, readiness, score.
- Custom templates are stored inside the existing `fitness.v1.routines` object at `customTemplates`. Older `routines` data remains valid; generated plans preserve saved templates. A missing weekly schedule is generated from a sensible 2–6 day default when the plan is displayed.
- Custom templates contain `{ id, name, createdAt, updatedAt, equipment, days }`; each day contains ordered exercises with sets, rep bounds and rest seconds.
- The custom builder uses the exercise library filtered by the exact current equipment inventory and issue flags. This is a conservative tag-based screen, not a guarantee of safety. Saved templates are not silently rewritten when profile filters change; review them before use. The UI explains exclusions and only offers substitutions that pass current filters.
- All custom routines and analytics are local. Analytics are calculated from recorded sessions and are not sent anywhere.

## Workout engine behavior

- Routine templates adapt to 2–6 training days, goal, experience, equipment and selected issue flags.
- Exercise issue tags filter out matching movements when a profile flag is active. Name matching can miss things.
- Workout logs capture weight in kg, reps, RPE, pain and set kind (`warmup`, `working`, `drop`). The UI converts the value according to the selected unit. Pain on any set type is retained as a caution; the app warns against pushing through pain.
- Progression uses `settings.progressionStyle` and `settings.effortCap`. A load increase requires two recent sessions reaching the top of the rep range across all planned sets, under the selected RPE cap and without pain. Repeated high effort or missed minimum reps suggests a reduced load and one fewer set.
- BMR uses the Mifflin–St Jeor estimate. TDEE, calorie direction, protein range and MET session burn are estimates only.


## Recovery and readiness model (v0.0.4)

- `progress.readinessChecks` stores one locally saved entry per calendar day: `{ dayKey, date, sleepHours, energy, stress, soreness }`. Soreness has one 0–10 value per muscle group: chest, back, shoulders, biceps, triceps, quads, hamstrings, glutes, calves and core. Re-saving today updates today's entry; past entries are retained (up to 180).
- Readiness is a weighted summary of self-reported inputs: sleep 35%, energy 30%, stress 20%, soreness 15%. It is a personal note and never changes training on its own. Recent pain reports remain a separate caution and must not be overridden by a numerical score.
- The body-part heatmap combines completed-session working sets over the previous seven days with the latest soreness entry (only while that entry is no more than four days old). It labels workload exposure and self-reported soreness; it does not assert that a muscle is recovered.
- `assessFatigueTrend` reviews the latest three completed sessions and identifies repeated high RPE across the latest two. It offers a deload review, not an automatic deload. Pain flags trigger a distinct caution.

## Progression preferences and deload behavior (v0.0.4)

- `settings.progressionStyle` accepts `balanced`, `hypertrophy` or `conservative`. `settings.effortCap` accepts RPE 7 or 8. Both are preferences only and are saved in the existing `fitness.v1.settings` key.
- A load increase requires two recent sessions meeting the top of the prescribed rep range across all planned sets without exceeding the selected effort cap and without a pain flag. The estimated increase is deliberately small and rounded to 0.5 kg; the display converts it to the chosen unit.
- Hypertrophy style can suggest one additional working set when two sessions reach the top of the rep range with controlled effort, with a four-set cap. Conservative style uses the smallest progression increment.
- Repeated high effort or missed minimum reps reduces the suggested load around 5% and removes one working set. A manually scheduled lighter week reduces the suggested load around 8% and removes one working set for the next generated plan only; the toggle clears after generation.
- The engine never uses readiness score to increase loads. Users can decline suggestions, lower loads, stop, or skip the movement.



## Routine controls and weekly schedule (v0.0.5)

- `profile.equipmentInventory` stores an explicit array from `barbell`, `dumbbells`, `machines`, `cables`, `bench`, `rack`, `bands` and `bodyweight`. The older `profile.equipment` preset remains for migration and familiar UI defaults. Loading a v0.0.1–v0.0.4 profile without the new array derives an inventory from that preset; an explicitly empty array remains empty.
- Each exercise has a `gear` requirement. `getExerciseLibrary(profile)` only returns movements whose complete gear requirement is present and whose issue tags do not intersect the selected profile flags. Exercise review counts separate equipment exclusions, issue exclusions and overlaps.
- `getExerciseSubstitutions(exerciseId, profile)` returns alternatives with a matching training focus and movement pattern or muscle group, filtered through the same current inventory and issue flags. It supplies an explanatory reason and gear label. Substitutions are user-selected; existing plans are not silently rewritten after profile changes.
- If profile changes make an existing plan movement incompatible, the plan labels it and blocks starting that session until the movement is replaced or the plan is regenerated. Empty days are also blocked. Generation requires at least one selected equipment item and at least one available exercise.
- Plan and custom routine exercises may set `warmupSets` from 0–4 and `supersetGroup` to `''`, `A`, `B` or `C`. Warm-up entries are ramped preparation sets before working sets, stored as `kind: 'warmup'`, and excluded from working-set analytics, fatigue RPE and load progression. Pain flags on warm-ups still trigger a caution.
- After all planned warm-up and working entries, the workout logger offers up to two optional additional `kind: 'drop'` sets per exercise. They contribute to logged workload and exercise history but do not independently satisfy load-progression criteria or inflate working-set RPE review. Reduce the load appropriately and stop before technique deteriorates.
- Superset groups signal paired movements. The logger prompts the user to continue with the partner before starting rest; the rest timer starts after the paired entries catch up. Rest remains user-adjustable by skipping or changing the timer.
- `routines.weekSchedule` stores seven zero-based plan-day indexes in Monday-to-Sunday order; `-1` means rest. Defaults distribute 2–6 plan days across the week with rest days between where practical. The user can change any weekday, repeat a plan day, or set rest, then save the weekly pattern locally.
- `js/schedule.js` contains pure date and schedule helpers. Calendar date keys use local dates (not UTC date-only parsing), and completed sessions match both their plan `dayIndex` and their scheduled / completed calendar date. The calendar offers make-up and repeat starts; it does not sync to an external calendar or send notifications.
- Equipment settings, schedule, substitutions and set kinds remain inside the six existing local storage keys and travel with JSON backups. No new service, account, API or network dependency was introduced.

## Automated mobile ZIP workflow and Pages publishing

1. The empty repository must first receive `.github/workflows/extract-uploads.yml` at that exact path. GitHub cannot execute a workflow that is still inside an unextracted ZIP. Add the standalone bootstrap workflow file and `.gitignore` before uploading the project archive.
2. For the first project import, when `uploads/` does not exist yet, put the initial ZIP in the repository root on `main`. The workflow detects the missing folder and extracts the single root-level ZIP directly into the repository root, preserving repository-relative paths and creating directories as needed.
3. The initial project archive creates `uploads/`. From that point onward, the workflow checks only `uploads/` and never falls back to root, even when `uploads/` is empty. Put one future ZIP at a time in `uploads/` on `main`.
4. ZIP entries must not contain a wrapper directory, absolute paths, parent-directory traversal or symbolic links. The workflow rejects unsafe entries before writing them.
5. After extraction, it reads the `## FILES TO DELETE` section in this file. List one repository-relative file or directory per line using backticks or a plain bullet. Empty means no deletions. The `.git` directory, upload folder and active extraction workflow are protected from deletion.
6. The workflow removes the processed ZIP, runs `node tests/audit.js`, stages and commits extracted changes using the uploaded filename, assembles `_site/`, creates an artifact named `github-pages`, then deploys it. Manual workflow runs with no new ZIP still audit and publish the current repository version.
7. Deployment depends on successful extraction/audit/site preparation. Failed audits do not publish. The workflow uses `actions/upload-pages-artifact` and `actions/deploy-pages`.
8. In **Settings → Pages**, choose **GitHub Actions** as the source. In **Settings → Actions → General → Workflow permissions**, select **Read and write permissions** so ZIP extraction can commit changes. The workflow explicitly declares contents, Pages and OIDC permissions by job.

## Offline and portability (v0.0.6)

- `sw.js` serves a versioned app-shell cache. Every release must bump `CACHE` and list every `js/`, `css/` and `icons/` file (the audit checks both). New versions activate only when the user taps Update.
- Backups carry `schemaVersion: 2` and a SHA-256 `checksum` (damage detection, not a signature). Older backups without them still import; newer schemas are rejected.
- The deploy workflow must copy `sw.js` into `_site`. The ZIP workflow's token cannot push changes under `.github/workflows/`, so never ship a changed workflow inside a ZIP; upload it separately through GitHub's web page.

## v0.1.0 settings

- `settings.plates` is `{ kg, lb }` text such as `20x2, 10x1` (pairs default to 1); blank uses the preset.
- `settings.energy` is `{ proteinPerKg, adjustment }`, clamped to 1.2–2.2 and ±500, and ignored under age 18.
- Reviewed in headless Chromium at 360 px: no overflow or page errors; set logging, plates, JSON/CSV download and offline reload worked. App code is about 200 KB with no dependencies.
- APIs used imply roughly iOS/Safari 15.4+, Chrome 98+ and Firefox 94+ (inferred, not tested). Real Safari and Firefox checks are still open.

## v0.2.0 behavior

- `js/editing.js`: set kind for the next entry is counted from existing logs, not row position. Editing history does not rewrite stored plan targets.
- `settings.restSeconds` is the manual-timer default; per-exercise `restSec` changes also update the matching plan day (15–600 s).

## v0.5.0

- `diagram(key, at, id, view)` projects the 2D poses with depth; `view` is `[turn, tilt]`.
- `js/directory.js` holds difficulty ratings (`HARDER`); unlisted exercises are beginner. No storage changes.

## Exercise files

`js/exercises/<body area>/<id>.js` holds one exercise: `id` (never change it, saved logs use it), `name`, `muscle`, `focus`, `pattern` (used for swaps), `equipment`, `gear`, `avoid`, `rating`, `difficulty` (0 to 2), `demo.movement` and `demo.setup`. Variations also set `base`, `look` and `extra`. Add new files to `index.js`, the `sw.js` list and `FILE_INDEX.md`.

Possible later 3D models: similar exercises share `demo.movement`, so a clip can be made per movement. Drawing is `diagram` in `js/guides.js`. User models would need a common skeleton, and loading them likely needs a 3D library, which needs an owner decision under the zero-dependency rule.

## Design direction

Follow `DESIGN.md` for any UI change.

## v0.4.0 visual refresh

- Color tokens sit near the end of `css/styles.css`; see `DESIGN.md` (graphite since v0.4.1). `#startGuide` hides after the first completed workout.
- v0.4.2: crimson selection rules are at the end of `css/styles.css`; `#startGuide[data-step]` marks the current step; icons recolored.

## v0.4.3 user colors

- `settings.colors` is `{ bg, accent }` hex strings; missing or invalid values use the defaults. `js/theme.js` applies them. Never hard-code hex colors in components.

## v0.4.4 form guides

- `js/guides.js`: `GUIDES[id]` is `[pattern, setup]`; Poses, cues and default view are in `js/guides/`, one file per movement; add new ones to its `index.js`, `sw.js` and `FILE_INDEX.md`. Each exercise file needs `demo` or the audit fails. Any `[data-guide]` button opens the dialog.

## v0.4.5 animation

- `js/guides.js` tweens `start` to `finish`; `CUES[pattern]` is the two on-screen instructions. No autoplay under reduced motion.

## v0.5.0

- `diagram(key, at, id, view)` projects the 2D poses with depth; `view` is `[turn, tilt]`.
- `js/directory.js` holds difficulty ratings (`HARDER`); unlisted exercises are beginner. No storage changes.

## FILES TO DELETE

<!-- Add one repository-relative path per line to delete it during the next upload. Leave this section empty otherwise. -->
