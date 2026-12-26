# Fitness v0.3.0

Bigger controls, more readable text and plainer wording. See DESIGN.md.

Edit or delete logged sets, and set your own rest lengths.

The rest timer now stays accurate when the screen locks.

Adds your own plate inventory, adjustable nutrition assumptions and keyboard set logging.

Now installable and usable offline, with backup integrity checks and CSV export.

A free, browser-only strength-training and fitness tracker for GitHub Pages. It uses vanilla HTML, CSS and JavaScript, has no API keys, third-party analytics, server, build step or runtime dependencies, and stores personal data on the device.

## v0.0.5 — Routine controls and weekly scheduling

Set an exact equipment inventory (barbell, dumbbells, machines, cables, bench, rack, bands and bodyweight / floor space). Exercise selection and substitutions are matched against that inventory and the profile's issue-screening flags. Existing plans visibly identify movements that no longer fit changed profile settings and block those sessions until corrected.

Customize a plan with like-for-like exercise substitutions, zero to four ramping warm-up sets, up to two optional drop sets per exercise and superset groups. Warm-ups are retained in the workout log but excluded from working-volume analytics and load-progression checks. Drop sets contribute to logged workload but do not independently trigger load increases. A pain report on any set, including a warm-up, remains a separate caution.

Assign each weekday a training day or rest day. The seven-day pattern is stored locally and repeats weekly; the calendar highlights completed workouts and offers make-up / repeat starts. It is a planning aid, not a recovery clearance.

## Units

Choose **Metric (kg / cm)** or **Imperial (lb / ft-in)** in **My profile → About you → Measurement units**. The preference is saved locally and applied to profile biometrics, workout set logging, progress check-ins, trend summaries and the one-rep-max tool. Height is entered as feet plus inches in Imperial mode. Existing records and JSON backups remain canonical in kilograms and centimeters, so switching units does not rewrite or degrade historical data.

## Training analytics and custom routines

The Progress page calculates weekly working-set trends, 30-day session and workload totals, seven-day muscle-group set distribution, and lift-by-lift exercise history from completed workouts stored in this browser. Warm-up sets are excluded from work-set counts; working and drop sets are retained. Estimated 1RM values use the Epley equation for sets of 1–12 reps and are estimates only. Muscle-group set distribution describes recent logged workload; it is not a recovery or readiness score.

The Training Plan page includes a multi-day custom routine builder. Add screened movements, substitute compatible exercises, set and rep targets, rest periods, warm-up sets and superset groups; reorder days and movements; and save multiple templates locally. Choose **Use** on a saved template to make it the active plan. Custom templates are stored with the existing routines record and are included in JSON backups.

## Recovery and progression

The Progress screen includes a daily self-report for sleep, energy, stress and muscle soreness, plus a ten-part workload / soreness heatmap based on logged sessions. These are journal and training-load summaries only; they do not measure physiological recovery or provide medical clearance. Recent pain flags are shown separately.

The Training Plan screen lets you select balanced, hypertrophy or conservative progression and an RPE cap of 7 or 8. Weight increases require two successful working-set sessions. Warm-ups and drop sets do not generate false progression. Repeated high effort can suggest a lighter approach, while a one-time deload is always user-scheduled. The engine does not use the readiness score to increase loads.

## GitHub Pages publishing

The repository workflow runs the following sequence for every ZIP upload and manual run:

1. Detect a ZIP in `uploads/` (or repository root only during the first bootstrap).
2. Validate and extract the archive, then apply `HANDOFF.md` deletion instructions.
3. Run `node tests/audit.js`.
4. Commit extracted changes when a ZIP was processed.
5. Assemble the static site in `_site/`, upload the `github-pages` artifact, and deploy it.

Deployment depends on the successful audit and artifact preparation job. In **Settings → Pages**, set Source to **GitHub Actions**. In **Settings → Actions → General → Workflow permissions**, allow **Read and write permissions** so the extraction job can commit accepted ZIP changes.

## Future ZIP uploads

Upload exactly one ZIP at a time into `uploads/` on `main`. When that directory exists, the workflow checks only that folder and never searches the repository root. ZIP paths must be repository-relative with no wrapper directory. The workflow removes the processed ZIP after successful extraction. Each archive must include updated `HANDOFF.md`, `ROADMAP.md` and `FILE_INDEX.md`.

## Privacy and data

Profile, plans, equipment inventory, weekly schedule, workouts, measurements, daily readiness check-ins and settings are saved in this browser's `localStorage`. Progress photos are compressed in-browser and stored in IndexedDB. They are not uploaded. Clearing browser site data removes this information, so use **Data & backup → Export backup** regularly. A JSON backup is a sensitive file; store it privately.

Weight is stored internally in kilograms and height/body measurements in centimeters regardless of the selected display units. Conversion happens at the interface boundary. Switching units does not change stored training history or energy calculations. New fields are added within the six existing storage keys and have safe defaults for older records.

The app's exercise issue filters are conservative screening aids, not medical clearance. It cannot diagnose, treat or determine whether an exercise is safe for an injury or health condition. Stop movements that cause pain and seek qualified clinical guidance for active injuries, mobility limitations or cardiovascular restrictions.

## Local validation

No install step is required. The GitHub Actions workflow runs:

```sh
node tests/audit.js
```

The audit uses Node.js built-ins only, plus in-repository unit conversion, exercise-library, scheduling, progression and recovery modules. The browser app itself does not require Node.js.
