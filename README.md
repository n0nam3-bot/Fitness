# Fitness v0.0.2

A free, browser-only strength-training and fitness tracker for GitHub Pages. It uses vanilla HTML, CSS and JavaScript, has no API keys, analytics, server, build step or runtime dependencies, and stores personal data on the device.

## Units

Choose **Metric (kg / cm)** or **Imperial (lb / ft-in)** in **My profile → About you → Measurement units**. The preference is saved locally and applied to profile biometrics, workout set logging, progress check-ins, trend summaries and the one-rep-max tool. Height is entered as feet plus inches in Imperial mode. Existing records and JSON backups remain canonical in kilograms and centimeters, so switching units does not rewrite or degrade historical data.

## GitHub Pages publishing

The repository workflow runs the following sequence for every ZIP upload and manual run:

1. Detect a ZIP in `uploads/` (or at repository root only during the first bootstrap).
2. Validate and extract the archive, then apply `HANDOFF.md` deletion instructions.
3. Run `node tests/audit.js`.
4. Commit extracted changes when a ZIP was processed.
5. Assemble the static site in `_site/`, upload the `github-pages` artifact, and deploy it.

Deployment depends on the successful audit and artifact preparation job. In **Settings → Pages**, set Source to **GitHub Actions**. In **Settings → Actions → General → Workflow permissions**, allow **Read and write permissions** so the extraction job can commit accepted ZIP changes.

## Future ZIP uploads

Upload exactly one ZIP at a time into `uploads/` on `main`. When that directory exists, the workflow checks only that folder and never searches the repository root. ZIP paths must be repository-relative with no wrapper directory. The workflow removes the processed ZIP after successful extraction. The archive must include updated `HANDOFF.md`, `ROADMAP.md` and `FILE_INDEX.md`.

## Privacy and data

Profile, plans, workouts, measurements and settings are saved in this browser's `localStorage`. Progress photos are compressed in-browser and stored in IndexedDB. They are not uploaded. Clearing browser site data removes this information, so use **Data & backup → Export backup** regularly. A JSON backup is a sensitive file; store it privately.

Weight is stored internally in kilograms and height/body measurements in centimeters regardless of the selected display units. Conversion happens at the interface boundary. Switching units does not change stored training history or energy calculations.

The app's exercise issue filters are conservative screening aids, not medical clearance. It cannot diagnose, treat or determine whether an exercise is safe for an injury or health condition. Stop movements that cause pain and seek qualified clinical guidance for active injuries, mobility limitations or cardiovascular restrictions.

## Local validation

No install step is required. The GitHub Actions workflow runs:

```sh
node tests/audit.js
```

The audit uses Node.js built-ins only, plus in-repository unit conversion functions. The browser app itself does not require Node.js.
