# Fitness design direction: the gym log

A working notebook used between sets, often one-handed, sweaty and in bad light. Numbers come first; decoration has no job here. Dark ground is chosen to cut glare on a gym floor.

## Color
| Token | Value | Use |
|---|---|---|
| `--bg` | `#101310` | Page |
| `--panel` / `--panel-2` | `#171c18` / `#1c231d` | Grouped content, active area |
| `--line` | `#2b342c` | Dividers, field borders |
| `--text` | `#eef2e9` | Values and body |
| `--muted` | `#a9b3a4` | Secondary text, never lighter than 4.5:1 |
| `--accent` | `#b6f36b` | Primary action, current state, focus ring. Nothing else |
| `--orange` / `--red` | `#e9ad70` / `#ed8279` | Caution / pain and delete, always with words |

## Type and space
- System font stack; no web fonts. Sizes: 12 label, 14 body, 16 input, 20 card title, 28 page title. Bottom-nav labels are 11.
- Spacing steps: 4, 8, 12, 16, 24. Radius: 8 controls, 18 panels.
- Sentence case for new labels. No eyebrow labels, one-word accent headlines, gradients, glows or decorative icons.

## Data density
One row per set: number, weight, reps, effort, pain. Units sit beside values. Tables scroll inside their own box, never the page.

## Active workout
- Controls are at least 44px tall. Log set spans the card width.
- The rest timer stays docked above the bottom nav.
- Numbers keyboard for weight and reps; inputs are 16px to stop iOS zoom.

## Motion
Only in response to a tap; off under reduced motion.

Dials (1 to 3): energy 1, rhythm 1, motion 1. This is a calm tool used mid-set.
