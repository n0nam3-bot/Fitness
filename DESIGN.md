# Fitness design direction: the gym log

A working notebook used between sets, often one-handed, sweaty and in bad light. Numbers come first; decoration has no job here. Dark ground is chosen to cut glare on a gym floor.

## Color (competition plate colors)
| Token | Value | Use |
|---|---|---|
| `--bg` / `--panel` / `--panel-2` | `#0e1322` / `#171f36` / `#1e2845` | Page, cards, active area |
| `--line` / `--text` / `--muted` | `#2d3a61` / `#f4f6fb` / `#aab5d0` | Borders and text |
| `--accent` yellow | `#ffc83d` | Main action and current state |
| `--blue` | `#2449c9` | The up next card and step numbers |
| `--green` / `--red` | `#3ecf7a` / `#ff7b72` | Done / pain and delete, with words or numbers |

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

Dials (1 to 3): energy 2, rhythm 2, motion 1. One bold card per screen; a new user should know what to tap first.
