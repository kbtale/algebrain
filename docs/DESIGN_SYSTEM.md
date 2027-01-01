# Algebrain Design System

This document is the single source of truth for Algebrain's visual language, spatial rhythm, component primitives, and information architecture. Every view consumes tokens from `src/styles/tokens.css`, component styles from `src/styles/design-system.css`, and React primitives from `src/components/ui/`.

## 1. Guiding UX Principles

- **Air Rule (Negative Space):** Macro air (`32px` to `48px`) separates distinct page regions. Active air isolates the single primary call to action on each screen. Micro air (`4px` to `12px`) groups tightly related items by proximity so heavy nested boxes are unnecessary. Container nesting stays at most two levels deep.
- **Self-Explanatory Navigation:** Navigation labels match page `<h1>` headings 1:1 (`Home`, `Courses`, `Practice`, `Review`). Learners never need explanatory paragraphs or tutorial banners to understand where they are or what happens when they click.
- **Recognition Over Recall:** Current location is always visible via `aria-current="page"` in the top bar, breadcrumb links in lessons, and a persistent syllabus rail beside desktop lessons.
- **Hick's Law & Choice Clarity:** The workspace consolidates overlapping tools into four strictly non-overlapping top-level destinations with one obvious primary action per screen.
- **Norman Signifiers & Congruence:** One cobalt-sapphire accent, one button primitive, one segmented switcher, one filter chip treatment, and one full-row clickable list row apply uniformly across every screen and interactive lab.
- **Accessibility Floor:** Semantic `<button>` and `<a href>` elements, `>= 4.5:1` body text contrast, `>= 3:1` UI boundary contrast in both Light and Dark modes, `>= 44px` minimum interactive hit targets, visible `:focus-visible` outlines, zoom enabled, and full `prefers-reduced-motion` support.

## 2. Three-Tier Token Architecture

1. **Token Layer (`src/styles/tokens.css`):** Semantic color, surface, border, typography, spacing, radius, elevation, graph, and motion custom properties for Light, High-Clarity Light, Dark, and High-Clarity Dark modes.
2. **Stylesheet Layer (`src/styles/design-system.css`):** Imports Tailwind v4, KaTeX, and `tokens.css`, defining the congruent `.ds-*` component classes and `@ui-sdk` overlay/control states.
3. **Component Layer (`src/components/ui/`):** Reusable primitives wrapping `@ui-sdk/react` with enforced accessibility, spacing, and active states.

## 3. Color & Surface Tokens

### Brand & Semantic Accents
| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--ds-accent` | `#0058d6` | `#67cfff` | Active navigation, graph primary curve, links |
| `--ds-accent-deep` | `#0046ad` | `#96e0ff` | High-contrast accent text on tinted fills |
| `--ds-primary-bg` | `#0b74f5` to `#0054d1` | `#0d79f8` to `#0058d6` | Single cobalt Aero gradient for primary CTAs and active pills |
| `--ds-primary-ink` | `#ffffff` | `#ffffff` | Text on primary gradient buttons |
| `--ds-success-text` | `#0d6259` | `#6ee7d8` | Proficient/mastered states and positive feedback |
| `--ds-warning-text` | `#7a3b00` | `#fcd34d` | Due reviews, hints, and common pitfalls |
| `--ds-danger-text` | `#8f1537` | `#fda4af` | Incorrect answers and destructive feedback |

### Elevation Planes
- **Backdrop:** Translucent sky wash over `aero_bg.webp` (`body::before`).
- **Floating Bar (`--ds-bar-bg`):** Rounded glass top navigation bar on desktop and compact top header + opaque frosted bottom tab bar (`0.96` opacity) on mobile.
- **Workspace Sheet (`--ds-sheet-bg`):** Primary frosted sheet framing the active destination.
- **Inner Surfaces:** `--ds-surface` (cards and rows), `--ds-surface-subtle` (segmented tracks and formula strips), and `--ds-surface-tinted` (core identity highlights and active syllabus selection).

## 4. Spatial Rhythm (8pt Grid)

| Token | Value | Usage |
| --- | --- | --- |
| `--ds-space-1` | `4px` | Micro label-to-control gaps |
| `--ds-space-2` | `8px` | Chip gaps, icon-to-label spacing |
| `--ds-space-3` | `12px` | Inline toolbar spacing, compact padding |
| `--ds-space-4` | `16px` | Standard card padding, row padding, grid gaps |
| `--ds-space-5` | `20px` | Dense stack gaps |
| `--ds-space-6` | `24px` | Section inner gaps, dialog padding |
| `--ds-space-8` | `32px` | Macro separation between page columns and sections |
| `--ds-space-10` | `40px` | Desktop sheet inner horizontal margin |
| `--ds-space-12` | `48px` | Focal hero air |

## 5. Typography Scale (`Plus Jakarta Sans`)

| Role | Size / Line-Height | Weight | Usage |
| --- | --- | --- | --- |
| Display / Hero | `clamp(28px, 3vw, 44px)` / `1.12` | `800` | Home resume lesson title, interactive cube prompt |
| Page Title (`h1`) | `clamp(24px, 2.2vw, 32px)` / `1.2` | `800` | Primary destination headings and lesson titles |
| Section Heading (`h2`) | `18px` to `20px` / `1.3` | `700` | Column headers, card titles, major lesson sections |
| Subheading (`h3`) | `15px` to `16px` / `1.35` | `700` | Sub-panels, syllabus chapters, callout titles |
| Body | `15px` to `16px` / `1.6` | `500` | Lesson prose (`max-width: 68ch`), inputs (`>= 16px` on mobile) |
| Meta / UI | `12px` to `14px` / `1.4` | `600` | Labels, chips, breadcrumbs, counts (`tabular-nums`) |

## 6. Motion & Micro-Interaction Rules

- Easing curve: `--ds-ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- Transitions animate compositor-friendly properties (`transform`, `opacity`, `background-color`, `border-color`, `color`, `box-shadow`).
- Enter duration: `180ms` for dialogs and drawers; exit duration: `130ms` (always faster than enter).
- Press feedback: `transform: scale(0.97)` on `:active`.
- Hover styles are gated behind `@media (hover: hover) and (pointer: fine)`.
- All motion respects `prefers-reduced-motion: reduce` and the app's Display Settings toggle (`[data-reduced-motion='true']`).

## 7. Information Architecture (4 Destinations)

1. **Home (`?tab=home`):** First-time learners choose from 4 clear starter tracks (`Foundations`, `Algebra & Geometry`, `Calculus`, `Linear Algebra & Stats`), run the placement check, or open the interactive cube lesson. Returning learners see one dominant `Continue lesson` hero, `Up next` sequential lessons, and `Needs review`.
2. **Courses (`?tab=courses`):** Switch cleanly between `Catalog` (29 branches filtered by 6 pathway chips) and `Skill map` (interactive prerequisite graph). Opening any branch enters a master-detail Course Workspace with a persistent desktop syllabus rail (drawer on mobile), `Courses / {Branch}` breadcrumb, and unified `Lesson | Practice | {Interactive lab}` tabs.
3. **Practice (`?tab=practice`):** Three focused active-recall modes in one segmented bar: `Mental math`, `Flashcards (36)`, and `Mock exams`.
4. **Review (`?tab=review`):** Two personal review tabs: `Queue & mistakes` (due spaced reviews and mistake journal with retry and clear actions) and `Bookmarks & notes`.

Global utility controls sit on the right of the floating top bar: `Search` (`Ctrl K`), `Formulas`, and `Display settings` (Light/Dark/System, High-Clarity glass, Reduce motion, JSON backup).

## 8. Component Primitives (`src/components/ui/`)

- `ActionButton`: Single button API (`primary`, `secondary`, `ghost`, `icon`).
- `SegmentedGroup` / `SegmentedTabs`: Unified cobalt pill switcher for view toggles and tab hubs.
- `FilterChips`: Scrollbar-free horizontal chip strip for pathways, categories, and topics.
- `PageHeader`: Consistent `<h1>`, optional meta summary, and right-aligned actions.
- `Surface`: Shared container planes (`card`, `subtle`, `tinted`, `formula`, `success`, `warning`, `danger`).
- `ActionRow`: Full-row clickable navigation row (`>= 52px` tall) with optional thumbnail/icon, badge, and trailing chevron.
- `EmptyState`: Calm zero-data state with optional single action.
