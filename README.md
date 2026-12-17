# All work — Production Studio Work Tracker

A redesign of the **All work** screen (`50` jobs across `5` clients in `public/data/*.json`, anchored to `today = "2026-11-20"`). Built to answer what matters in under 5 seconds at 10 am, across laptop (`1366px`) and phone (`375px` / `320px`), in light and dark themes.

**Live link:** `https://frontend-assignment-phi-ruddy.vercel.app/`

## Run locally

```bash
npm install
npm run dev
```

Verification scripts: `npm test` (Vitest), `npm run build` (Vite), `npm run lint` (`oxlint`).

## My 3 morning questions

1. **What is late?** — Top **What is late? (`10`)** filter card + pinned **Overdue** group sorted oldest-first, flagged by a `3px` left rail, caution icon, and `Xd late` tag.
2. **What is stuck (blocked or waiting on the client)?** — Top **What is stuck? (`12`)** filter card (`4 blocked · 8 client review`) + dedicated **Blocked** (solid border, stop icon) and **Waiting on client** (dashed border, clock icon) groups and pills.
3. **What is due today or next, and who has it?** — Top **Due today & next 7d (`18`)** filter card (`5 due today · 13 next 7 days`), **Due today** and **Upcoming** groups sorted by due date then priority, `Today: Fri, Nov 20, 2026` + `41 open · 9 done` in the header, and owner chips showing full names and roles on hover, focus, or click.

## My design & product choices

- **Chose a dense operational ledger over decorative layout (`DESIGN.md`):** I prioritized scan speed, `tabular-nums`, and strict WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` control borders in both themes) over decorative styling, and made sure late and blocked work stand out via icons, borders, and grouping—not color alone.
- **Removed dead navigation:** I cut the static left sidebar (`Shoots`, `Post`, `Deliveries`, `Admin`, `Hiring`, and non-working client links) because those routes had no data and took ~218px of screen width, replacing it with clickable summary counters and URL-synced `Client`, `Owner`, `Status`, and search filters.
- **Grouped by first-match urgency with open totals on top:** Instead of a flat 50-row ID-sorted list, I grouped jobs into **Overdue**, **Blocked**, **Due today**, **Waiting on client**, **Upcoming**, and collapsed **Done**—each job appears once, while retaining tags for overlapping conditions (e.g., an overdue `Blocked` job stays in **Overdue** with its `Blocked` badge). Summary cards always count across *all* open jobs (`10`, `12`, `18`) and filter across groups when clicked.
- **Moved metadata without dropping fields:** I kept `client · brand · type` directly on each row's secondary line, surfaced `41 open · 9 done` in the header, and moved `id`, ISO due dates, and full owner roles (`people-and-clients.json`) into a keyboard-accessible in-place row expansion (`aria-expanded`) instead of a heavy modal/drawer.
- **Built for real states & mobile:** I added `?state=normal|empty|overloaded`, generating `250` (`5x`) jobs with unique IDs, distinct empty vs. no-results panels, `10`-row group truncation (`Show all`) so `250` items remain scannable, collapsible filters + `44px` touch targets at `375px`, and a no-flash theme script (`public/theme-init.js`) paired with strict CSP headers in `vercel.json`.

## Data fields added

None. All items come directly from `public/data/work-items.json` and `public/data/people-and-clients.json`; overdue checks, relative dates, `5x` unique IDs, and owner lookups are computed in `src/lib/workLogic.js`.

## How I used AI

I kept the workflow phased (`AGENTS.md`), reviewing each step before moving forward:
- Used AI to audit the initial JSON counts, compare two design directions (`ui-ux-pro-max`), and verify WCAG AA contrast math for light and dark tokens in `DESIGN.md`.
- Guided the port to React + Vite (without UI/router/state libraries), then directed the urgency grouping, URL-persisted filters, mobile/accessibility pass, Vitest tests (`13` passing), and security audit (`vercel.json`, URL param sanitization, `.gitignore`).
- Ran a strict review pass to surface `41 open` on screen, fix a render initialization-order crash in `src/App.jsx`, and verify with `npm test`, `npm run build`, and `npm run lint`.
