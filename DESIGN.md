# DESIGN.md — All work ("Swiss Ledger")

Finalized design specification for the internal production-studio morning work tracker (`All work`), anchored to `today = "2026-11-20"` from `public/data/work-items.json`.

---

## 1. Core Triage Model & Group Order

### Summary Strip (Totals Across All Open Jobs)
Counts reflect **all matching open jobs (`status !== "done"`)**, regardless of which group a job lands in:

| Summary Card | Filter Rule | Exact Count (`work-items.json`) | Interaction |
|---|---|---:|---|
| **Overdue** | `status !== "done" && due < today` | **10** | Click toggles filter to all 10 overdue open jobs |
| **Blocked** | `status === "blocked"` | **4** | Click toggles filter to all 4 blocked jobs (includes `WRD-128` in Overdue) |
| **Client review** | `status === "client_review"` | **8** | Click toggles filter to all 8 client review jobs (includes 3 in Overdue, 1 in Due today) |
| **Due today** | `status !== "done" && due === today` | **5** | Click toggles filter to all 5 open jobs due on `2026-11-20` |

Clicking a summary card filters the view to all matching jobs (clicking again or clicking `Clear` resets).

### First-Match Group Order (Mutually Exclusive)
Each job appears in **one group only** (the first rule it matches, in the exact order below) and retains tags/badges for its other conditions (e.g., an overdue blocked job sits in **Overdue** and displays its `Blocked` status badge and `4d late` badge; a due-today client-review job sits in **Due today** and displays its `Client review` badge):

| Order | Group | First-Match Rule | Default State | Exact Count |
|---:|---|---|---|---:|
| 1 | **Overdue** | `status !== "done" && due < today` | Expanded | **10** |
| 2 | **Blocked** | Remaining open & `status === "blocked"` | Expanded | **3** *(4 total open)* |
| 3 | **Due today** | Remaining open & `due === today` | Expanded | **5** |
| 4 | **Waiting on client** | Remaining open & `status === "client_review"` | Expanded | **4** *(8 total open)* |
| 5 | **Up next** | Remaining open & `today < due <= today + 7 days` (`Nov 21–27`) | Expanded | **12** |
| 6 | **Later** | Remaining open & `due > today + 7 days` (`Nov 28+`) | Expanded | **7** |
| 7 | **Done** | `status === "done"` | Collapsed | **9** |

Total across all 7 groups: `10 + 3 + 5 + 4 + 12 + 7 + 9 = 50`.

Within each open group, items sort chronologically by `due` ascending, then by `priority` (`urgent` → `high` → `normal` → `low`), then `status` (`blocked` → `client_review` → `in_progress` → `todo`), then `id`.

---

## 2. Layout Sketches (1366px Laptop & 375px Phone)

### Laptop (`1366px`)
```text
+-----------------------------------------------------------------------------------+
| WORKSPACE / All work · Today: Fri, Nov 20, 2026    [Dataset: Normal|5x|Empty][☀/☾]|
+-----------------------------------------------------------------------------------+
| [ ! Overdue: 10 ]   [ ⊘ Blocked: 4 ]   [ ◷ Client review: 8 ]   [ ◉ Due today: 5 ]|
+-----------------------------------------------------------------------------------+
| [ Search title, brand, type, ID, owner... ] [Client v] [Owner v] [Status v] [Prio]|
+-----------------------------------------------------------------------------------+
| ▼ OVERDUE (10)                                                    oldest → newest |
| | ⊘ BLOCKED     Location + props list for Bloom Men shoot        MK, AK  4d late  |
| |               Bloom Skincare · Bloom Men · Shoot Prep                  Nov 16   |
| | ◷ REVIEW  URG Instagram captions for Sunrise Oats reels        MK, PS  3d late  |
| |               Sunrise Foods · Sunrise Oats · Caption Copy              Nov 17   |
|-----------------------------------------------------------------------------------|
| ▼ BLOCKED (3)                                                                     |
| | ⊘ BLOCKED     Script draft for Kestrel EV 30s film             MK, NV  Nov 25   |
| |               Kestrel Motors · Kestrel EV · Script                              |
|-----------------------------------------------------------------------------------|
| ▼ DUE TODAY — NOV 20 (5)                                                          |
| | ◷ REVIEW HIGH Location + props list for Halo Bridal shoot      SD      Today    |
| |               Halo Jewellers · Halo Bridal · Shoot Prep                Nov 20   |
|-----------------------------------------------------------------------------------|
| ▼ WAITING ON CLIENT (4)                                                           |
| ▼ UP NEXT — NOV 21–27 (12)                                                        |
| ▼ LATER — NOV 28+ (7)                                                             |
| ▶ DONE (9)  (collapsed by default)                                                |
+-----------------------------------------------------------------------------------+
  Clicking/pressing Enter on any row expands an inline detail panel below that row.
```

### Phone (`375px`)
```text
+-----------------------------------+
| All work · Nov 20        [5x] [☀] |
+-----------------------------------+
| [! Late: 10]   [⊘ Blocked: 4]     |
| [◷ Review: 8]  [◉ Today: 5]       |
+-----------------------------------+
| [ Search... ]   [Filters (0) v]   |
+-----------------------------------+
| ▼ OVERDUE (10)                    |
| +-------------------------------+ |
| | ⊘ BLOCKED      4d late · Nov16| |
| | Location + props list for     | |
| | Bloom Men shoot               | |
| | Bloom Skincare · Bloom Men ·  | |
| | Shoot Prep · MK, AK           | |
| +-------------------------------+ |
| (Tap row → expands inline details)|
+-----------------------------------+
```

---

## 3. Row Content & In-Place Row Expansion

- **Always visible on every row:**
  - `title` (primary text)
  - `status` badge (icon + label)
  - `priority` badge (`URGENT` and `HIGH` emphasized; `normal`/`low` quiet text)
  - `client · brand · type` (secondary text line directly under the title on both laptop and phone)
  - `owners` (initials + resolved full name on laptop; initials on phone)
  - `due` (relative marker like `4d late` / `Today` + short date `Nov 16`, `tabular-nums`)
- **In-place expansion (keyboard-accessible `<button aria-expanded aria-controls>`):**
  - Expanding a row inserts a clean inline detail panel directly beneath the row (`Tab`, `Enter`/`Space` work natively with no focus-trap complexity).
  - Reveals: `id` (`WRD-128`), full owner names and roles from `people-and-clients.json` (e.g., `Mihir Kapoor — Copywriter, Arjun Kale — Account manager`), exact ISO due date (`2026-11-16`), `client`, `brand`, `type`, `status`, and `priority`.

---

## 4. Non-Color Cues for Late, Blocked & Waiting on Client

Color never acts as the sole signal:
1. **Overdue / Late:** Pinned top `OVERDUE` section + `3px` solid left border rail on overdue rows + caution triangle SVG icon + explicit text prefix (`4d late`, `3d late`, `1d late`).
2. **Blocked:** Stop/octagon SVG icon + uppercase `BLOCKED` badge with a `1.5px` solid border + dedicated expanded `BLOCKED` group.
3. **Waiting on client (`client_review`):** Clock/eye SVG icon + uppercase `CLIENT REVIEW` badge with a `1.5px` dashed border + dedicated expanded `WAITING ON CLIENT` group.
4. **In progress / To do / Done:** Play/half-ring SVG icon (`IN PROGRESS`), hollow circle SVG icon (`TO DO`), check-circle SVG icon + strikethrough title (`DONE`).

---

## 5. Palette Tokens & Verified Contrast Ratios (`>= 4.5:1`)

### Light & Dark Token Values

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg-page` | `#F8FAFC` | `#0F1115` | Page canvas |
| `--bg-surface` | `#FFFFFF` | `#171A21` | Rows, summary cards, expanded details |
| `--bg-subtle` | `#F1F5F9` | `#1E222B` | Group headers, inputs, hover surface |
| `--border` | `#E2E8F0` | `#272C36` | Hairline dividers |
| `--border-strong` | `#CBD5E1` | `#3B4252` | Control borders, active rings |
| `--text-primary` | `#0F172A` | `#F1F5F9` | Job titles, headings, KPI numbers |
| `--text-secondary` | `#334155` | `#CBD5E1` | Client, brand, type, owner names |
| `--text-muted` | `#526071` | `#94A3B8` | Section labels, IDs, quiet priorities |
| `--accent` | `#1D4ED8` | `#93C5FD` | Active filter indicators, focus outline |
| `--late-fg` / `--late-bg` | `#B91C1C` / `#FEF2F2` | `#FCA5A5` / `#2B1619` | Overdue text, left rail, late pill |
| `--blocked-fg` / `--blocked-bg` | `#9A3412` / `#FFF7ED` | `#FDBA74` / `#291E14` | Blocked status + border |
| `--review-fg` / `--review-bg` | `#1D4ED8` / `#EFF6FF` | `#93C5FD` / `#162033` | Client review status + dashed border |
| `--progress-fg` / `--progress-bg` | `#0F766E` / `#F0FDFA` | `#5EEAD4` / `#132626` | In progress status |
| `--todo-fg` / `--todo-bg` | `#475569` / `#F1F5F9` | `#CBD5E1` / `#232834` | To do status |
| `--done-fg` / `--done-bg` | `#15803D` / `#F0FDF4` | `#86EFAC` / `#14261C` | Done status |

### Computed WCAG 2.1 Contrast Ratios

**Light mode:**
- `--text-primary` (`#0F172A`): `17.06:1` on `--bg-page`, `17.85:1` on `--bg-surface`, `16.30:1` on `--bg-subtle`
- `--text-secondary` (`#334155`): `9.90:1` on `--bg-page`, `10.35:1` on `--bg-surface`, `9.45:1` on `--bg-subtle`
- `--text-muted` (`#526071`): `6.14:1` on `--bg-page`, `6.42:1` on `--bg-surface`, `5.86:1` on `--bg-subtle`
- `--late-fg` (`#B91C1C`): `6.47:1` on `--bg-surface`, `5.91:1` on `--late-bg`, `6.18:1` on `--bg-page`
- `--blocked-fg` (`#9A3412`): `7.31:1` on `--bg-surface`, `6.88:1` on `--blocked-bg`
- `--review-fg` (`#1D4ED8`): `6.70:1` on `--bg-surface`, `6.16:1` on `--review-bg`
- `--progress-fg` (`#0F766E`): `5.47:1` on `--bg-surface`, `5.25:1` on `--progress-bg`
- `--todo-fg` (`#475569`): `6.92:1` on `--todo-bg`
- `--done-fg` (`#15803D`): `5.02:1` on `--bg-surface`, `4.79:1` on `--done-bg`

**Dark mode:**
- `--text-primary` (`#F1F5F9`): `17.25:1` on `--bg-page`, `15.89:1` on `--bg-surface`, `14.53:1` on `--bg-subtle`
- `--text-secondary` (`#CBD5E1`): `12.73:1` on `--bg-page`, `11.73:1` on `--bg-surface`, `10.72:1` on `--bg-subtle`
- `--text-muted` (`#94A3B8`): `7.37:1` on `--bg-page`, `6.79:1` on `--bg-surface`, `6.21:1` on `--bg-subtle`
- `--late-fg` (`#FCA5A5`): `9.17:1` on `--bg-surface`, `8.98:1` on `--late-bg`, `9.96:1` on `--bg-page`
- `--blocked-fg` (`#FDBA74`): `10.32:1` on `--bg-surface`, `9.65:1` on `--blocked-bg`
- `--review-fg` (`#93C5FD`): `9.66:1` on `--bg-surface`, `9.04:1` on `--review-bg`
- `--progress-fg` (`#5EEAD4`): `11.77:1` on `--bg-surface`, `10.65:1` on `--progress-bg`
- `--todo-fg` (`#CBD5E1`): `9.93:1` on `--todo-bg`
- `--done-fg` (`#86EFAC`): `12.40:1` on `--bg-surface`, `11.30:1` on `--done-bg`

---

## 6. Type & Spacing Scales

### Type Scale
- `--font-sans: "Inter", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;`
- `--font-mono: "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;`
- `font-variant-numeric: tabular-nums` on due dates, counts, and KPI numerals.
- `--text-2xs: 11px` (group headers, filter labels; uppercase, `0.08em` tracking)
- `--text-xs: 12px` (status/priority pills, relative due tags, IDs)
- `--text-sm: 13px` (`client · brand · type` line, owners, filter controls)
- `--text-base: 14px` (job title, primary row copy)
- `--text-lg: 18px` (summary card totals)
- `--text-xl: 24px` (`All work` page title)

### Spacing Scale (`4px` / `8px` dense rhythm)
- `--space-1: 4px` (inline badge/icon gap)
- `--space-2: 8px` (pill gaps, compact vertical spacing)
- `--space-3: 12px` (row vertical padding, card padding)
- `--space-4: 16px` (toolbar gaps, mobile page gutter)
- `--space-5: 20px` (group spacing)
- `--space-6: 24px` (laptop page gutter, expanded row inset)
- `--space-8: 32px` (header/section separation)
- Minimum interactive target size on mobile (`375px`): `44px` height on filter triggers, summary cards, and row expand toggles.
