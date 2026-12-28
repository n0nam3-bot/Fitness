# Fitness design direction: the gym log

A working notebook used between sets, often one-handed, sweaty and in bad light. Numbers come first; decoration has no job here. Dark ground is chosen to cut glare on a gym floor.

## Color (graphite and crimson)
| Token | Value | Use |
|---|---|---|
| `--bg` / `--panel` / `--panel-2` | `#111214` / `#191b1e` / `#212429` | Page, cards, active area |
| `--line` / `--text` / `--muted` | `#30343a` / `#f3f4f5` / `#a8adb4` | Borders and text |
| `--crimson` | `#b5102c` | Fill for selected items, main actions and the up next card |
| `--accent` | `#ff5a6e` | Crimson for text, focus rings and charts on dark |
| `--red` | `#e5837c` | Pain and delete, always with words |

No yellow, bright blue or colored first letters (owner decision).

Users can change the background and accent (Settings). `js/theme.js` derives every token and keeps text contrast readable. The table shows the defaults. Components use tokens, not hex values.

## Type and space
- System font stack; no web fonts. Sizes: 12 label, 14 body, 16 input, 20 card title, 28 page title. Bottom-nav labels are 11.
- Spacing steps: 4, 8, 12, 16, 24. Radius: 8 controls, 18 panels.
- Sentence case for new labels. No eyebrow labels, one-word accent headlines, gradients, glows or decorative icons.

## Words
Personal gym log: short, plain, addressed to the person training. One stop-on-sharp-pain note per place it matters.

## Data density
One row per set: number, weight, reps, ✓. Effort and pain open under the row. Units sit beside values. Tables scroll inside their own box, never the page.

## Active workout
- Controls are at least 44px tall. The ✓ sits at the end of the set row.
- The rest timer shows above the bottom nav only while resting.
- Numbers keyboard for weight and reps; inputs are 16px to stop iOS zoom.

## Motion
Only in response to a tap; off under reduced motion.

Dials (1 to 3): energy 1, rhythm 2, motion 1. One bold card per screen; a new user should know what to tap first.

Owner exception: an animated 🔥 marks a personal best, still under reduced motion.
