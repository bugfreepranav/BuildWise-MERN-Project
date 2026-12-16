---
version: "1.0"
name: BuildWise Architectural Editorial Design System
inspiredBy: "VoltAgent/awesome-design-md (claude, retool, sanity)"
description: >
  A warm editorial + architectural planning aesthetic for BuildWise. Anchored on
  tinted drafting-paper cream (#faf9f5), warm stone surface bands (#f5f0e8 / #efe9de),
  1px hairline structural rules (#e6dfd8), terracotta-copper primary CTAs (#cc5b2b),
  and deep obsidian product chrome (#181715) reserved for live estimation cockpits,
  AI advisory panels, featured comparisons, and footer anchors.
---

# BuildWise DESIGN.md

## 1. Visual Theme & Atmosphere

BuildWise rejects generic SaaS blue/slate templates in favor of an **architectural studio & financial-planning ledger**:

- **Warm Drafting-Paper Canvas (`#faf9f5`)**: Tinted cream base with subtle 1px hairline drafting lines (`#e6dfd8`).
- **Obsidian Product Chrome (`#181715`)**: High-contrast dark surfaces reserved deliberately for interactive engineering workbenches (Hero Quick Estimator, AI Scope & Budget Advisor, featured tier cards, and Footer).
- **Editorial Serif + Precision Sans + Monospace Numbers**:
  - **Display (`Newsreader`)**: Weight `400–500`, tight tracking (`-0.025em`), calm architectural authority.
  - **UI / Body (`Inter`)**: Weight `400–600`, clean readability (`1.55` line height).
  - **Numeric / Technical (`JetBrains Mono`)**: `tabular-nums` for every rupee figure (`₹`), built-up `sq.ft`, BOQ quantity, and uppercase category eyebrow.
- **Terracotta Copper Primary (`#cc5b2b`)**: Warm brick/terracotta accent reserved strictly for primary conversion CTAs, active tabs, and focus highlights.

---

## 2. Color Tokens

| Token | Hex | Role |
|---|---|---|
| `--bw-canvas` | `#faf9f5` | Primary page canvas |
| `--bw-surface-soft` | `#f5f0e8` | Alternating section bands & soft panels |
| `--bw-surface-card` | `#efe9de` | Elevated warm stone cards & active tab fills |
| `--bw-white` | `#ffffff` | Crisp form cards, BOQ tables & charts |
| `--bw-dark` | `#181715` | Obsidian product workbenches, footer, dark bands |
| `--bw-dark-elevated` | `#24221f` | Inputs & nested cards inside dark surfaces |
| `--bw-ink` | `#141413` | Display headings & primary dark ink |
| `--bw-body` | `#3d3d3a` | Standard paragraph copy |
| `--bw-muted` | `#6c6a64` | Secondary descriptions & labels |
| `--bw-hairline` | `#e6dfd8` | Structural 1px borders on light canvas |
| `--bw-hairline-dark` | `#2e2c29` | Structural 1px borders on dark surfaces |
| `--bw-accent` | `#cc5b2b` | Primary terracotta CTA & brand voltage |
| `--bw-accent-hover` | `#b2491d` | Hover/active state for terracotta actions |
| `--bw-accent-soft` | `#faece6` | Soft terracotta pill & badge wash |
| `--bw-success` | `#2f6f4e` | Verified estimates, savings & within-budget pills |
| `--bw-warning` | `#b7791f` | Tight budget warnings |
| `--bw-error` | `#c0392b` | Validation errors & over-budget alerts |

---

## 3. Component & Layout Rules

- **Border Radius Discipline:**
  - Inputs & primary/secondary buttons: `8px–10px` (`rounded-lg` / `rounded-xl`)
  - Cards & structural workbenches: `14px–16px` (`rounded-2xl`) — avoid oversized `rounded-3xl` bubble cards
  - Filter tabs & status badges: `9999px` (`rounded-full`)
- **Shadows vs. Hairlines:** Prefer `1px` structural hairline borders (`border-[#e6dfd8]`) with restrained elevation (`shadow-xs` / `shadow-sm`) rather than heavy blurred drop shadows.
- **Numeric Discipline:** Apply `font-mono tabular-nums` on monetary totals, rates, areas, and BOQ table columns so numbers align vertically.
- **Chart Palette:** Terracotta (`#cc5b2b`), Deep Ink (`#252523`), Architectural Sage (`#2f6f4e`), Steel Blue (`#3b6e8c`), Ochre (`#c98a2c`), Warm Stone (`#8e8b82`).
