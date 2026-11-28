# Sagar Kumar — Design System

**Reference:** [jameschugh.com](https://www.jameschugh.com/) (quality / interaction — not artwork clone)  
**Evidence:** DevTools font audit — Unbounded 900 OFL (see store `docs/james-font-audit.md`)  
**Implementation:** CSS variables in `src/app/globals.css` + Tailwind `@theme`

---

## 1. Font identification (evidence-based)

| Role | Face | Evidence | License |
|------|------|----------|---------|
| Display / hero H1 | **Unbounded** 900 | James computed `font-family: Unbounded…`, `@font-face` 900 from `/v2/f/unbounded-900.woff2`, ~60px @1440, LH ~1.04, tracking ~`-0.045em` | SIL OFL (Google Fonts) |
| Fallback display | Bricolage Grotesque | Declared in James stack | SIL OFL |
| Body / UI / nav | **Inter** (variable) | Existing Sagar stack (Maël-inspired body scale) | OFL |

Loaded via `next/font/google` in `src/app/layout.tsx` → `--font-unbounded`, `--font-inter`.

**Strike:** warm orange blotch + SVG path (`--hero-strike` / `#FFA726`–`#FFD23F` range). Plux red (`#DC1618`) reserved for brand accent, not the strike.

Do **not** guess other proprietary faces without DevTools evidence.

---

## 2. Colour tokens

### Day (default)
| Token | Value | Use |
|-------|-------|-----|
| `--surface-secondary` | `#FFFFFF` | Page ground |
| `--surface-primary` | `#F3F4F6` | Soft panels / metric fills |
| `--text-primary` | `#17243A` | Headings / primary copy |
| `--text-secondary` | `#64748B` | Supporting copy |
| `--accent` | `#DC1618` | Plux brand |
| `--hero-strike` | `#FFA726` | Display strike |
| `--nav-glass-day` | warm translucent cream glass | Dock |

### Night (`.dark`)
| Token | Value | Use |
|-------|-------|-----|
| `--surface-secondary` | deep navy `#0B1220` | Page ground |
| `--text-primary` | `#FFFFFF` | Primary |
| `--text-secondary` | restrained slate | Secondary |
| Same `--accent` / strike | | |

### Modal (theme-invariant — **pure white always**)
| Token | Value |
|-------|-------|
| `--modal-bg` | `#FFFFFF` |
| `--modal-text` | `#17243A` |
| `--modal-text-secondary` | `#64748B` |
| `--modal-border` | `#E5E7EB` |
| `--modal-metric` | `#F3F4F6` |
| `--modal-cta` | `#17243A` |

Company chips: dark translucent glass (`--chip-glass`).

---

## 3. Type scale

| Class | Face | Notes |
|-------|------|-------|
| `.type-display` | Unbounded 900 | Marketing / page titles |
| `.type-h2` / `.type-h3` | Inter 600 | Section titles |
| `.type-body-lg` / `.type-body` | Inter | Body |
| `.type-small` / `.type-label` | Inter | Meta / nav / chips |
| `.font-display` | Unbounded 900 | Hero lines |

---

## 4. Spacing, radius, motion

| Token | Example |
|-------|---------|
| `--space-1` … `--space-16` | 4px → 64px |
| `--radius-sm` / `md` / `lg` / `pill` | 8 / 12 / 24 / 9999 |
| `--shadow-dock` / `--shadow-modal` | Soft elevation |
| `--blur-glass` | 24px |
| `--duration-fast` / `base` / `theme` | 200ms / 300ms / **1.5s** |
| `--ease-out` / `--ease-inout` | Product / theme crossfade |

---

## 5. Component inventory

| Primitive | Status | File(s) |
|-----------|--------|---------|
| NavigationPill (dock) | In chrome — tokenizing | `site-chrome.tsx` |
| CompanyChip + HeartbeatMarker | Live | `company-marker.tsx`, `hero-pins.tsx` |
| ProjectModal (hero panel) | Pure-white tokens | `hero-location-panel.tsx` |
| ProjectCard / Showcase | Live | `ui/project-card.tsx` |
| PrimaryButton | `Button variant="dark"` → modal CTA navy | `ui/button.tsx` |
| ThemeToggle | Dock + `ui/theme-toggle.tsx` | consolidate later |
| GlassSurface | Token recipes | CSS vars |
| JourneyTimeline | New | `journey-section.tsx` |

---

## 6. Content rules

- Verified employment only (Infosys → PayU → Jio).
- **Plux Studio** = independent studio — not an employment stop.
- Do not invent metrics, education (e.g. MIT Pune) without confirmation.
- Do not regenerate approved hero artwork.

---

## 7. Open issues (code)

1. Styleguide still claims “Inter only” — drift vs Unbounded display.
2. Dual theme toggles (`ui/theme-toggle` vs chrome).
3. Journey / About / Contact were stubs or Maël leftovers — being rebuilt on tokens.
4. Resume dock CTA currently routes to `/contact` (no dedicated PDF URL in `site.ts`).
5. Some stats in `content.ts` marked placeholder — do not surface as verified.
