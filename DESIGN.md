---
name: Nexus Employee Portal
description: A familiar workspace for everyday tasks and operational decisions.
colors:
  nexus-blue: "#2563eb"
  action-blue: "#1d4ed8"
  deep-blue: "#1e40af"
  blue-wash: "#eff6ff"
  blue-line: "#dbeafe"
  sky-accent: "#38bdf8"
  success-ink: "#15803d"
  success-wash: "#dcfce7"
  warning-ink: "#b45309"
  warning-wash: "#fef3c7"
  danger-ink: "#b91c1c"
  danger-wash: "#fee2e2"
  violet-ink: "#7c3aed"
  violet-wash: "#ede9fe"
  body-canvas: "#f3f6fb"
  shell-canvas: "#f8fafc"
  white-surface: "#ffffff"
  border: "#e3e9f2"
  border-strong: "#d3dde9"
  slate-ink: "#0f172a"
  slate-text: "#1e293b"
  slate-soft: "#475569"
  slate-muted: "#94a3b8"
  logo-navy: "#060a18"
typography:
  display:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 4.5cqi, 2.375rem)"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.5
  chart-label:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.2
  metric-weekly-hours:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.04em"
  metric-leave-balance:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.04em"
  metric-leave-balance-narrow:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.04em"
  metric-team-coverage:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  capsule: "99px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.white-surface}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  button-primary-hover:
    backgroundColor: "{colors.deep-blue}"
  button-secondary:
    backgroundColor: "{colors.white-surface}"
    textColor: "{colors.deep-blue}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.blue-wash}"
  button-icon:
    textColor: "{colors.slate-soft}"
    rounded: "{rounded.sm}"
    size: "44px"
  button-disabled:
    backgroundColor: "{colors.shell-canvas}"
    textColor: "{colors.slate-soft}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
    height: "32px"
  field-readonly:
    backgroundColor: "{colors.shell-canvas}"
    textColor: "{colors.slate-text}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  status-positive:
    backgroundColor: "{colors.success-wash}"
    textColor: "{colors.success-ink}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  nav-current:
    backgroundColor: "{colors.blue-wash}"
    textColor: "{colors.deep-blue}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  dashboard-card:
    backgroundColor: "{colors.white-surface}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.lg}"
    padding: "16px 24px"
  shift-summary:
    backgroundColor: "{colors.blue-wash}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
---

# Design System: Nexus Employee Portal

## Overview

**Creative North Star: "The Workday Desk"**

Nexus feels familiar, practical, and organized around everyday tasks. White navigation and work surfaces sit on a quiet, cool canvas. Clear headings, aligned figures and a restrained blue accent make it easy to find the next item and its status.

The Employee Dashboard is the visual reference. It pairs the current shift with a compact hours comparison, shows leave by type with its period, and gives tasks and requests distinct lists with dates and statuses. Keep links next to their subject. The other dashboards share the shell and primitives and organize content around their own decisions.

**Key Characteristics:**

- Grouped navigation with a clear current location.
- Compact and familiar controls with generous separation between tasks.
- Quiet surfaces with measured borders, subtle card shadows and stronger overlay shadows.
- Comparisons with readable units and dates, plus nearby links to genuine destinations.

## Colors

Cool slate neutrals make the content easy to scan. Blues guide attention and status colors reinforce written labels.

See [PRODUCT.md](PRODUCT.md) for the brand commitments this palette serves.

### Primary

- **Nexus Blue** marks brand actions, focus and chart emphasis. **Action Blue** pairs with white on filled workspace actions. **Deep Blue** handles links, selected navigation text and hover on filled workspace actions.
- **Blue Wash** and **Blue Line** mark the current navigation item and scheduled shift. The wash also backs workspace icons and quiet hover states.

### Secondary

- **Sky Accent** supplies the bright detail in the Nexus mark and its existing brand treatment. **Logo Navy** is the mark’s backing. Keep it scoped to the [Nexus logo](client/src/components/NexusLogo/NexusLogo.jsx) and [favicon](client/public/favicon.svg).

### Tertiary

- **Success**, **Warning**, **Danger** and **Violet** pair stronger ink with a pale wash. Put a written state in each badge. Chart series and calendar categories can draw from the existing palette and carry a visible legend when needed.

### Neutral

- **Shell Canvas** frames the white navigation, header and cards. It also fills quiet read-only controls. **Body Canvas** is the global page background.
- **Slate Ink** and **Slate Text** carry headings and core information. **Slate Soft** carries supporting copy. Use **Slate Muted** for low-emphasis details that pass contrast for their use.
- Use **Border** for dividers and **Strong Border** for fields, Employee Dashboard cards and disclosure edges.

**The Readable Status Rule.** Pair status color with text. On solid colors, Slate Soft on white is 7.58:1, Action Blue on white is 6.70:1, Success Ink on Success Wash is 4.57:1 and Warning Ink on Warning Wash is 4.51:1. Slate Muted on white is 2.56:1. Reserve that pairing for decorative details and verify actual rendered combinations for WCAG AA.

## Typography

Use Plus Jakarta Sans Variable, bundled locally, with system fallbacks. At a 16px root the shared size scale is 12, 13, 14, 16, 18, 22 and 28px. Dashboard page titles step from 28 to 38px (700) as their container grows. The shared heading utility is 22px (600). Dashboard section titles are 18px (700), dropping to 16px on a narrow Employee Dashboard. Use 14px for compact workspace copy, 13px for metadata and navigation, and 12px for short labels and statuses.

When the dashboard is narrower than 13rem at the user's text size, the title can scale down to the section heading size to keep words together. Use the chart label size from `--nx-fs-xs`. Canvas labels, units and tooltips follow the bundled family and the user's text size. Keep the full category names and values available beside the chart when space limits an axis label.

Use the `--nx-fs-metric-*` tokens for the Employee weekly hours and leave balance and the Manager coverage count. The leave balance has a compact size for narrow dashboards. Keep units and comparison totals smaller than the main figure.

**The Aligned Figures Rule.** Set comparable figures with tabular numerals. Right-align amounts in labeled rows and table columns. Give each page one h1 and order section headings by meaning.

## Layout

Give the shell a 252px sidebar, a 72px collapsed rail and a 72px header in a typical desktop window. Group entries by task, keep a breadcrumb below the header and let main content scroll within the shell. The main inset steps from 24 to 16px at tablet widths. Center dashboards in up to 1360px of available space.

The Employee Dashboard uses twelve columns with a 16px gap. Shift and leave span seven and five columns, and tasks and requests sit side by side underneath. At a dashboard width of 740px the cards stack. At 460px card padding and headings tighten, and at 340px a row’s status can sit below its label. Other workspaces use their own composition and container queries within the shared shell.

The main viewport thresholds are 1200px for wide page layouts, 900px for tablet shell behavior and 560px for phone layouts. At 900px the sidebar becomes a modal 280px drawer capped at 90vw. At 560px header disclosures become bottom sheets. At heights of 450px or less, shorten the shell header and inset disclosures so their sticky close controls remain reachable. Wrap action groups and use single-column forms and contained table scrollers on narrow screens.

Allow the shift status to wrap below the schedule. Stack the clock values when the inset has less than 13rem of content width. Keep weekdays, ticket counts and hours intact. Give wide comparisons a named, keyboard-scrollable region inside the card. In the Support trend table, let row headings scroll with the values when the region is 8.5rem wide or narrower.

**The Task Rhythm Rule.** Use the 4, 8 and 12px steps inside a task. Use 16, 24 and 32px to separate related blocks and keep priority content close to the top.

## Elevation & Depth

Let the canvas, surfaces and 1px borders establish the hierarchy. Use ambient lift on white cards and structural lift where a panel crosses the workspace. Modal dialogs and the navigation drawer dim the background with a slate scrim.

- **Card** (`0 1px 2px 0 rgba(0, 0, 0, 0.05)`) gives a white surface a slight edge.
- **Raised panel** (`0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)`) separates local overlays such as settings and queue details.
- **Overlay** (`0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)`) lifts header disclosures and the Employee Dashboard detail.

**The Measured Depth Rule.** Use the surface and its border to define ordinary sections. Use stronger shadows for overlaps that need a visible boundary.

## Shapes

Use small corners (8px) for controls, icon wells and shared status chips, medium corners (12px) for insets and disclosure panels, and larger corners (18px) for dashboard cards. Narrow Employee Dashboard cards use the medium radius. Width-spanning workspace dialogs and the navigation drawer have square edges. Phone header sheets round the top corners only. Reserve capsules for short signals such as Sample data and shift status.

## Components

Use the existing React, Vite, CSS and pnpm setup with the root package manifest. The active primitives are in [PreviewUI.jsx](client/src/components/PreviewUI.jsx) and [PreviewUI.css](client/src/components/PreviewUI.css). The Employee Dashboard adapts their headings, statuses, chart frame and dialog with page styles. Use [theme.css](client/src/styles/theme.css) as the source for shared `--nx-*` values and [global.css](client/src/styles/global.css) for base styles, focus and reduced motion. The [generated CSS](design-system/nexus-employee-portal/tokens.css) is also imported in [App.jsx](client/src/App.jsx) and has its own namespace. Keep shared primitives, semantic aliases and component aliases distinct. Record new tokens with their consumers. Put page-specific rules under their own prefixes and check for style leakage across lazy routes.

### Buttons, fields and selection

- Use a filled Action Blue button for a primary action, a bordered white button for a secondary action and a quiet icon control for header utilities. Keep active button targets at least 44px where these shared patterns apply. Show hover, pressed and focus states where applicable. Use the global 2px focus outline or the shell’s Deep Blue treatment.
- Use `PreviewField` for labeled read-only values on a soft surface, `PreviewAction` for a disabled final command with adjacent explanation and `PreviewForm` to block submission. Keep focus visible on selectable text. `PreviewOptions` opens disabled alternatives. Prepared panels switch using visibly selected tabs or accordions. Preserve the current account and invitation form behavior.
- Keep header search and fixed page toolbar examples read-only. Where a page already filters in-memory samples, retain that behavior. Examples include Team Tasks by owner or task ID and the TaskBox ticket picker by text or status. Sample view selectors can switch calendar months or dates, leave types and organization departments. Sort, pagination, upload, export and business submission stay unavailable where the preview illustrates them.

### Cards, rows and comparisons

- Give cards descriptive headings and links near their subject. Keep Sample data close to fictional records and distinguish it from account identity. Use compact badges, named dates and plain dividers. Reuse `MetricRow`, `LabeledRows` and `PreviewTable` for aligned values. Caption real comparisons and expose a labeled row action for details.
- Use Chart.js with `react-chartjs-2`. Use lines for dated trends, bars for group comparisons and text for a single measure. Include axes, units, time period and a readable summary or table. Keep chart tooltips visual and make the same information available without hover. Use static chart data and a fixed legend.
- Mount `PreviewDialog` only while open. Label it, keep the close control in view, contain focus, support Escape and restore focus on dismissal. Use [RecordLink](client/src/pages/Workspace/RecordLink.jsx) for permitted links to the same sample record. Use `PreviewFeedback` for empty, skeleton, error and unavailable examples as applicable. Preserve the actual access-denied, recovery and announcement behavior.
- In Employee activity details, keep the record ID and Close button above the scrolling content. Scroll the title with the details so the whole focused record link remains visible.

### Navigation and header disclosures

- Start a newly selected dashboard at the top of the main scroll area. Keep focus on the desktop selector and announce the new workspace. The Employee shortcut selects Employee in the sidebar and marks Dashboard as the current page. Back restores the previous specialist workspace.
- Let Search drop its optional scope and Preview label as text grows or space narrows. Preserve the accessible name and separate hit areas for Search, Notifications and the account menu.
- Expand the group containing the current route and mark the current item with text, shape and `aria-current`. Keep collapsed icons named and preserve native workspace selection. Use Lucide through `lucide-react` for interface icons, hide decorative glyphs from assistive technology and preserve the custom mark.
- [Search](client/src/layouts/DashboardLayout/SearchPreview.jsx) opens a labeled region with a read-only field and plain example rows. Fixed examples come from [sampleSearch.js](client/src/data/sampleSearch.js). Gate page examples through the route registry and show the people section only with `directory.read`. Use normal field and list semantics. Keep searching, keyboard shortcuts and opening examples unavailable.
- [Notifications](client/src/layouts/DashboardLayout/NotificationPreview.jsx) requires `notification.read` for both the bell and panel. Gate the genuine Settings link through the registered route and its `preferences.self` grant. Keep the three unread examples, one read example and fixed PHT dates in [sampleNotifications.js](client/src/data/sampleNotifications.js) aligned with the Employee Dashboard. Make read state available to assistive technology. Use a pale blue read row with a lighter heading. Use 8px vertical and 12px horizontal spacing in the header and body, 8px spacing in rows and 4px above timestamps and action guidance. The bell, close and Settings link retain 44px targets. The disabled mark-all control uses the compact 32px treatment.
- Both panels start focus on the named scroll region and let Tab leave it. Close and Escape restore trigger focus, and outside clicks can transfer focus to the clicked control. Keep sticky 44px close buttons above scrolled content. Use the isolated empty, skeleton, error and unavailable variants in the [browser fixture](tests/fixtures/preview-states.jsx) for review. The notification panel uses the local viewport height to stay reachable at zoom.

## Do's and Don'ts

### Do

- **Do** preserve the Nexus identity and keep blue emphasis tied to navigation, actions and meaningful data.
- **Do** use visible focus, a skip link, logical tab order, native semantics, labeled regions and named icon controls.
- **Do** gate modules, previews and related links through current permissions before displaying them.
- **Do** keep motion short and tied to a specific state change. Honor reduced motion and keep the final state immediately available.
- **Do** review keyboard and touch use, 200% zoom, short viewports and reduced motion.

### Don't

- **Don't** bury priority data under a welcome banner, decorative chart or repeated metrics.
- **Don't** style disabled commands like active controls or imply an unavailable action succeeded.
- **Don't** add chart reveals, live updates or interactive legend filtering to sample comparisons.
- **Don't** hand-edit generated tokens, introduce a competing palette or use ordinary page CSS to redefine shared primitives.
