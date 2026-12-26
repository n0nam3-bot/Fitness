# Fitness v0.0.1

A free, browser-only strength-training and fitness tracker for GitHub Pages. It uses vanilla HTML, CSS and JavaScript, has no API keys, analytics, server, build step or runtime dependencies, and stores personal data on the device.

## First-time repository setup

The empty repository needs one workflow file committed before GitHub can automate ZIP extraction. This is a GitHub platform requirement: a workflow cannot run while it is still inside an unextracted ZIP.

1. Add `.github/workflows/extract-uploads.yml` at that exact repository path, using the standalone bootstrap file supplied with this release. Add `.gitignore` at the repository root as well. GitHub creates the `.github/workflows/` path when the workflow file is created; you do not need to create directories separately.
2. Open **Settings → Actions → General → Workflow permissions** and select **Read and write permissions**. Ensure Actions are allowed for the repository.
3. Because this is the first import and `uploads/` does not exist yet, upload `v0.0.1-init.zip` to the repository root on `main` (not into an `uploads/` directory). The workflow detects the missing folder and extracts the archive into the repository root, creating all project directories automatically.

## Future ZIP uploads

The initial archive creates `uploads/`. From then on, upload exactly one future ZIP at a time into `uploads/` on `main`. When that directory exists, the workflow checks only that folder and never searches the repository root. It validates paths, extracts to the repository root, applies the `## FILES TO DELETE` list from `HANDOFF.md`, removes the processed ZIP, runs the audit and commits with the ZIP filename.

## Publish with GitHub Pages

In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save. GitHub Pages will publish the site at `https://n0nam3-bot.github.io/Fitness/` after deployment completes.

## Privacy and data

Profile, plans, workouts, measurements and settings are saved in this browser's `localStorage`. Progress photos are compressed in-browser and stored in IndexedDB. They are not uploaded. Clearing browser site data removes this information, so use **Data & backup → Export backup** regularly. A JSON backup is a sensitive file; store it privately.

The app's exercise issue filters are conservative screening aids, not medical clearance. It cannot diagnose, treat or determine whether an exercise is safe for an injury or health condition. Stop movements that cause pain and seek qualified clinical guidance for active injuries, mobility limitations or cardiovascular restrictions.

## Local validation

No install step is required. The GitHub Actions workflow runs:

```sh
node tests/audit.js
```

The audit uses Node.js built-ins only. The browser app itself does not require Node.js.
