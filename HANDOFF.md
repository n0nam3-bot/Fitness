# Fitness — HANDOFF

## Project identity

- **Project:** Fitness
- **Version:** v0.0.4
- **Purpose:** Free, zero-API, client-side bodybuilding, workout tracking and adaptive fitness app.
- **Hosting:** GitHub Pages, static artifact deployment.
- **Runtime:** Vanilla HTML5, CSS3 and browser ES modules. No framework, package install, remote service, telemetry or backend.

## Architecture rules

1. Keep the app browser-only. Do not add paid APIs, AI services, server calls, remote storage, third-party analytics / telemetry or required accounts. In-app analytics may only calculate from local records.
2. Keep runtime dependencies at zero. Use native browser APIs and small local modules under `js/`.
3. Preserve mobile-first layout, keyboard accessibility, semantic labels, readable contrast and responsive desktop layout.
4. Store ordinary profile, training, routine, progress and settings data in the documented `localStorage` keys. Keep image blobs in IndexedDB; never place photo payloads in `localStorage`.
5. All user data stays on the device. Be explicit that browser-data clearing removes it. Preserve JSON export/import and reset capability.
6. Exercise selection and issue flags are conservative screening aids, not a medical safety guarantee. Never present generated exercise substitutions, calorie calculations or training targets as medical advice.
7. Use progressive overload as an assistive suggestion only. Respect pain/fatigue reports, avoid automatic escalation when feedback is concerning, and never imply users should train through pain.
8. Keep the repository GitHub Pages compatible: relative asset paths, no build step, no package install and no server routes.
9. The mobile ZIP workflow extracts at repository root. ZIP entries must be repository-relative and must not contain a wrapper directory.
10. Keep the audit dependency-free and ensure repository metadata agrees with actual files.
11. Store numeric weight values canonically in kilograms and height/body measurements canonically in centimeters. Convert only at UI input/output boundaries. Do not rewrite historical workout or progress records when the display preference changes.
12. Keep the `kg` / `lb` setting in `fitness.v1.settings`; normalize unknown or missing values to `kg` for backward compatibility.

## Mandatory handoff and ZIP rules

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

## localStorage schema

The schema marker is `fitness.v1.schema` with value `0.0.4`; the six existing storage keys are retained for backward compatibility. Older `0.0.1`–`0.0.3` data is merged with safe defaults when loaded.

| Key | Shape / purpose |
|---|---|
| `fitness.v1.schema` | Current stored data schema version string. |
| `fitness.v1.profile` | Biometrics (`age`, `sex`, `heightCm`, `weightKg`, `targetWeightKg`, `activity`), goal, experience, equipment, days and issue flags. Values stay in cm/kg. |
| `fitness.v1.routines` | Last generated plan, session split, exercise prescriptions and creation timestamp, or `null`; target loads are in kg. |
| `fitness.v1.sessions` | `{ active, history }`; active session survives refresh; completed sessions preserve set logs, reps, load in kg, RPE and pain flag. |
| `fitness.v1.progress` | `{ weightLogs, measurements, readinessChecks }`; body weight, waist, chest and arm values stay in kg/cm. `readinessChecks` is an array and defaults to `[]` for older backups. |
| `fitness.v1.settings` | `{ unit, restSeconds, progressionStyle, effortCap, deloadNext }`; unit defaults to `kg`, progression style to `balanced`, effort cap to RPE 8, and `deloadNext` to false. |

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
- Muscle distribution counts logged working sets over the last seven days. It is not a recovery, readiness, or medical score.
- Custom templates are stored inside the existing `fitness.v1.routines` object at `customTemplates`. Older `routines` data remains valid; generated plans preserve saved templates.
- Custom templates contain `{ id, name, createdAt, updatedAt, equipment, days }`; each day contains ordered exercises with sets, rep bounds and rest seconds.
- The custom builder uses the exercise library filtered by current equipment and issue flags. This is a conservative tag-based screen, not a guarantee of safety. Saved templates are not silently rewritten when profile filters change; review them before use.
- All custom routines and analytics are local. Analytics are calculated from recorded sessions and are not sent anywhere.

## Workout engine behavior

- Routine templates adapt to 2–6 training days, goal, experience, equipment and selected issue flags.
- Exercise issue tags filter out matching movements when a profile flag is active. This is not a substitute for clinician/coach assessment.
- Workout logs capture weight in kg, reps, RPE and a pain flag. The UI converts the value according to the selected unit. The app warns against pushing through pain.
- Progression uses `settings.progressionStyle` and `settings.effortCap`. A load increase requires two recent sessions reaching the top of the rep range across all planned sets, under the selected RPE cap and without pain. Repeated high effort or missed minimum reps suggests a reduced load and one fewer set.
- BMR uses the Mifflin–St Jeor estimate. TDEE, calorie direction, protein range and MET session burn are estimates only.


## Recovery and readiness model (v0.0.4)

- `progress.readinessChecks` stores one locally saved entry per calendar day: `{ dayKey, date, sleepHours, energy, stress, soreness }`. Soreness has one 0–10 value per muscle group: chest, back, shoulders, biceps, triceps, quads, hamstrings, glutes, calves and core. Re-saving today updates today's entry; past entries are retained (up to 180).
- Readiness is a weighted summary of self-reported inputs: sleep 35%, energy 30%, stress 20%, soreness 15%. It is a journaling aid, not a physiological measurement, diagnosis, medical clearance or automatic training recommendation. Recent pain reports remain a separate caution and must not be overridden by a numerical score.
- The body-part heatmap combines completed-session working sets over the previous seven days with the latest soreness entry (only while that entry is no more than four days old). It labels workload exposure and self-reported soreness; it does not assert that a muscle is recovered.
- `assessFatigueTrend` reviews the latest three completed sessions and identifies repeated high RPE across the latest two. It offers a deload review, not an automatic deload. Pain flags trigger a distinct caution.

## Progression preferences and deload behavior (v0.0.4)

- `settings.progressionStyle` accepts `balanced`, `hypertrophy` or `conservative`. `settings.effortCap` accepts RPE 7 or 8. Both are preferences only and are saved in the existing `fitness.v1.settings` key.
- A load increase requires two recent sessions meeting the top of the prescribed rep range across all planned sets without exceeding the selected effort cap and without a pain flag. The estimated increase is deliberately small and rounded to 0.5 kg; the display converts it to the chosen unit.
- Hypertrophy style can suggest one additional working set when two sessions reach the top of the rep range with controlled effort, with a four-set cap. Conservative style uses the smallest progression increment.
- Repeated high effort or missed minimum reps reduces the suggested load around 5% and removes one working set. A manually scheduled lighter week reduces the suggested load around 8% and removes one working set for the next generated plan only; the toggle clears after generation.
- The engine never uses readiness score to increase loads. Users can decline suggestions, lower loads, stop, or seek qualified coaching / clinical advice.

## Automated mobile ZIP workflow and Pages publishing

1. The empty repository must first receive `.github/workflows/extract-uploads.yml` at that exact path. GitHub cannot execute a workflow that is still inside an unextracted ZIP. Add the standalone bootstrap workflow file and `.gitignore` before uploading the project archive.
2. For the first project import, when `uploads/` does not exist yet, put the initial ZIP in the repository root on `main`. The workflow detects the missing folder and extracts the single root-level ZIP directly into the repository root, preserving repository-relative paths and creating directories as needed.
3. The initial project archive creates `uploads/`. From that point onward, the workflow checks only `uploads/` and never falls back to root, even when `uploads/` is empty. Put one future ZIP at a time in `uploads/` on `main`.
4. ZIP entries must not contain a wrapper directory, absolute paths, parent-directory traversal or symbolic links. The workflow rejects unsafe entries before writing them.
5. After extraction, it reads the `## FILES TO DELETE` section in this file. List one repository-relative file or directory per line using backticks or a plain bullet. Empty means no deletions. The `.git` directory, upload folder and active extraction workflow are protected from deletion.
6. The workflow removes the processed ZIP, runs `node tests/audit.js`, stages and commits extracted changes using the uploaded filename, assembles `_site/`, creates an artifact named `github-pages`, then deploys it. Manual workflow runs with no new ZIP still audit and publish the current repository version.
7. Deployment depends on successful extraction/audit/site preparation. Failed audits do not publish. The workflow uses `actions/upload-pages-artifact` and `actions/deploy-pages`.
8. In **Settings → Pages**, choose **GitHub Actions** as the source. In **Settings → Actions → General → Workflow permissions**, select **Read and write permissions** so ZIP extraction can commit changes. The workflow explicitly declares contents, Pages and OIDC permissions by job.

## FILES TO DELETE

<!-- Add one repository-relative path per line to delete it during the next upload. Leave this section empty otherwise. -->
