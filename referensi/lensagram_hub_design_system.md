---
name: "Lensagram Hub"
description: "Tactile, spacious operational hub for creative and marketing agencies, pairing calm indigo accents with crisp status badges and dual-theme slate surfaces."
---

## Overview

Lensagram Hub is an internal agency operational workspace designed to feel calm, tactile, and immediately approachable for non-tech-savvy creative, production, and marketing staff. Inspired by Trello's visual clarity, Linear's crisp status badges, and Notion's clean hierarchy, the interface prioritizes generous breathing room, scannable card surfaces, and unambiguous status communication.

### Do's and Don'ts
- **Do** use generous card padding (`24px` minimum) and consistent `16px–20px` grid gaps so every view feels open and unhurried.
- **Do** pair every status color with a clear text label and subtle icon or dot indicator.
- **Do** use `tabular-nums` for all metrics, counts, percentages, and dates.
- **Don't** use cramped admin tables, heavy dark borders, generic AI gradients, or glassmorphism/backdrop-blur effects.

## Colors

The dual-theme color system pairs a warm alabaster canvas (`#F8FAFC`) and pure white elevated cards (`#FFFFFF`) in Light Mode with a deep charcoal-slate canvas (`#0B0F19`) and elevated navy-slate cards (`#131A2A`) in Dark Mode. Calm Indigo (`#4F46E5`) anchors primary actions across both themes, while soft pastel status pills in Light Mode shift to deep, legible tinted badges in Dark Mode.

- **Calm Indigo (`#4F46E5`)**: Primary brand accent for active tabs, primary buttons, and progress indicators.
- **Semantic Statuses**: Neutral Slate (Not Started), Sky Blue (In Progress), Warm Amber (Done - Need Review), Coral Rose (Revision), and Emerald Green (Finished / Complete).

```yaml
colors:
  calm-indigo: "#4F46E5"
  on-calm-indigo: "#FFFFFF"
  light:
    canvas: "#F8FAFC"
    on-canvas: "#0F172A"
    surface: "#FFFFFF"
    on-surface: "#0F172A"
    surface-subtle: "#F1F5F9"
    on-surface-subtle: "#475569"
    text-muted: "#475569"
    border: "#E2E8F0"
    primary: "#4F46E5"
    on-primary: "#FFFFFF"
    primary-soft: "#EEF2FF"
    on-primary-soft: "#3730A3"
    status-neutral: "#F1F5F9"
    on-status-neutral: "#475569"
    status-progress: "#E7F2FF"
    on-status-progress: "#004B73"
    status-review: "#FFEDE3"
    on-status-review: "#6E3900"
    status-revision: "#FFEDEC"
    on-status-revision: "#920028"
    status-complete: "#DCFCE7"
    on-status-complete: "#005137"
    board-surface: "#FAF9F6"
    on-board-surface: "#0F172A"
    board-surface-alt: "#F3F2EE"
    board-border: "#E4E2DC"
  dark:
    canvas: "#0B0F19"
    on-canvas: "#F1F5F9"
    surface: "#131A2A"
    on-surface: "#F1F5F9"
    surface-subtle: "#1A2235"
    on-surface-subtle: "#94A3B8"
    text-muted: "#94A3B8"
    border: "#1E293B"
    primary: "#4F46E5"
    on-primary: "#FFFFFF"
    primary-soft: "#1E1B4B"
    on-primary-soft: "#C7D2FE"
    status-neutral: "#1E293B"
    on-status-neutral: "#CBD5E1"
    status-progress: "#0C2D48"
    on-status-progress: "#93CCFF"
    status-review: "#3B1D06"
    on-status-review: "#FFB77D"
    status-revision: "#3B0A16"
    on-status-revision: "#FFB3B6"
    status-complete: "#052E1E"
    on-status-complete: "#68DBA9"
    board-surface: "#151D2E"
    on-board-surface: "#F1F5F9"
    board-surface-alt: "#1B2438"
    board-border: "#253147"
    board-column: "#17171A"
    board-column-border: "#27272A"
    board-card: "#222227"
    on-board-card: "#F4F4F5"
    board-muted: "#A1A1AA"
    board-dock: "#1E1F24"
```

## Typography

**Plus Jakarta Sans** provides friendly, geometric warmth and high legibility for headings, navigation tabs, card titles, and interactive controls. **Inter** handles body copy, descriptions, and `tabular-nums` metric figures with crisp neutrality.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  metric-xl:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  metric-xl-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
```

## Layout & Spacing

Designed for a 1440px desktop canvas with a centered max-width container (`1360px`) and `32px` horizontal page gutters. A top horizontal navigation bar (`64px` height) and clean secondary tab bar replace heavy multi-level sidebars. Cards maintain a minimum `24px` internal padding (`2xl`) and sit in balanced grids with `16px–20px` gaps (`lg` to `xl`).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  section: 36px
  page-x: 32px
  header-h: 64px
```

## Elevation & Depth

Hierarchy relies on tonal contrast between the alabaster canvas (`#F8FAFC`) and pure white cards (`#FFFFFF`), reinforced by a crisp `1px` border (`#E2E8F0`) and a whisper-soft ambient shadow (`0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)`). In Dark Mode, `#131A2A` cards sit cleanly over `#0B0F19` with `#1E293B` `1px` borders. Interactive board cards gently lift on hover without heavy drop shadows.

## Shapes

Friendly, approachable corner radii soften the operational interface without feeling toy-like: `16px` (`lg`) for primary cards and boards, `12px` (`md`) for nested panels and search inputs, `10px` (`DEFAULT`) for buttons and controls, and `9999px` (`full`) for status pills, workspace switchers, and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, tactile, and restrained. Hover states and theme switches respond in `150ms` using `ease-out`, while panels and dropdowns enter smoothly over `220ms`. Only `transform`, `opacity`, `background-color`, and `border-color` are animated.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone**: Warm, plain-spoken, and supportive—never bureaucratic or overly technical.
- **Capitalisation**: Title Case for workspace names, board titles, and navigation tabs; sentence case for descriptions and helper text.
- **Numbers & Dates**: Use `tabular-nums` everywhere. Dates follow `Friday, Dec 11, 2026` or `December 2026` for period filters.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
