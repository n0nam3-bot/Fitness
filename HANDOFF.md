# Fitness — HANDOFF

## Project identity

- **Project:** Fitness
- **Version:** v0.0.1
- **Purpose:** Free, zero-API, client-side bodybuilding, workout tracking and adaptive fitness app.
- **Hosting:** GitHub Pages, static root deployment.
- **Runtime:** Vanilla HTML5, CSS3 and browser ES modules. No framework, package install, remote service, telemetry or backend.

## Architecture rules

1. Keep the app browser-only. Do not add paid APIs, AI services, server calls, remote storage, analytics or required accounts.
2. Keep runtime dependencies at zero. Use native browser APIs and small local modules under `js/`.
3. Preserve mobile-first layout, keyboard accessibility, semantic labels, readable contrast and responsive desktop layout.
4. Store ordinary profile, training, routine, progress and settings data in the documented `localStorage` keys. Keep image blobs in IndexedDB; never place photo payloads in `localStorage`.
5. All user data stays on the device. Be explicit that browser-data clearing removes it. Preserve JSON export/import and reset capability.
6. Exercise selection and issue flags are conservative screening aids, not a medical safety guarantee. Never present generated exercise substitutions, calorie calculations or training targets as medical advice.
7. Use progressive overload as an assistive suggestion only. Respect pain/fatigue reports, avoid automatic escalation when feedback is concerning, and never imply users should train through pain.
8. Keep the repository GitHub Pages compatible: relative asset paths, no build step, no package install and no server routes.
9. The mobile ZIP workflow extracts at repository root. ZIP entries must be repository-relative and must not contain a wrapper directory.
10. Keep the audit dependency-free and ensure repository metadata agrees with actual files.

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
| v0.0.1 | Initial implementation | Responsive dashboard, profile and issue flags, routine generation, workout logging and progressive-overload suggestions, rest timer, tools, energy estimates, progress logs/photos, JSON backup/import/reset, GitHub Pages and mobile ZIP CI. |

## localStorage schema

The schema marker is `fitness.v1.schema` with value `0.0.1`.

| Key | Shape / purpose |
|---|---|
| `fitness.v1.schema` | Current stored data schema version string. |
| `fitness.v1.profile` | Biometrics (`age`, `sex`, `heightCm`, `weightKg`, `targetWeightKg`, `activity`), goal, experience, equipment, days and issue flags. |
| `fitness.v1.routines` | Last generated plan, session split, exercise prescriptions and creation timestamp, or `null`. |
| `fitness.v1.sessions` | `{ active, history }`; active session survives refresh; completed sessions preserve set logs, reps, load, RPE and pain flag. |
| `fitness.v1.progress` | `{ weightLogs, measurements }`; check-ins and measurement notes. |
| `fitness.v1.settings` | Local display / training preferences such as units and default rest duration. |

### IndexedDB media schema

- Database: `fitness-local-media`
- Version: `1`
- Object store: `progress-photos`, key path `id`
- Record: `{ id, createdAt, note, blob }`
- Images are resized and JPEG-compressed in-browser before storage. JSON backup serializes them as data URLs only during export; import restores them to IndexedDB.

## Workout engine behavior

- Routine templates adapt to 2–6 training days, goal, experience, equipment and selected issue flags.
- Exercise issue tags filter out matching movements when a profile flag is active. This is not a substitute for clinician/coach assessment.
- Workout logs capture weight, reps, RPE and a pain flag. The app warns against pushing through pain.
- Double progression suggests a small increase only after two recent sessions meet the top rep target with RPE at or below 8. High RPE or pain suggests reducing load/volume instead.
- BMR uses the Mifflin–St Jeor estimate. TDEE, calorie direction, protein range and MET session burn are estimates only.

## Automated mobile ZIP workflow and first-run bootstrap

1. The empty repository must first receive `.github/workflows/extract-uploads.yml` at that exact path. GitHub cannot execute a workflow that is still inside an unextracted ZIP. Add the standalone bootstrap workflow file and `.gitignore` before uploading the project archive.
2. For the first project import, when the `uploads/` directory does not exist yet, put `v0.0.1-init.zip` in the repository root on `main`. The workflow detects that `uploads/` is absent and extracts the single root-level ZIP directly into the repository root, preserving its repository-relative paths and creating directories as needed.
3. The initial project archive creates `uploads/`. From that point onward, the workflow checks only `uploads/` and never falls back to root, even when `uploads/` is empty. Put one future ZIP at a time in `uploads/` on `main`.
4. ZIP entries must not contain a wrapper directory, absolute paths, parent-directory traversal or symbolic links. The workflow rejects unsafe entries before writing them.
5. After extraction, it reads the `## FILES TO DELETE` section in this file. List one repository-relative file or directory per line using backticks or a plain bullet. Empty means no deletions. The `.git` directory, upload folder and active extraction workflow are protected from deletion.
6. It deletes the processed ZIP, runs `node tests/audit.js`, stages changes and commits using the uploaded filename in the commit message. One ZIP per commit is required to keep processing order unambiguous.
7. In **Settings → Actions → General → Workflow permissions**, select **Read and write permissions**. The workflow also requests `contents: write` explicitly. No personal access token is used.

## FILES TO DELETE

<!-- Add one repository-relative path per line to delete it during the next upload. Leave this section empty otherwise. -->
