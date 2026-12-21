# Nexus design system

**Redesign direction · 21 December 2026.** This is the brief for future frontend work. Existing CSS and components still reflect the earlier design. Use [PRODUCT.md](PRODUCT.md) for priorities and the [interaction contract](docs/frontend-role-ui-spec.md#interaction-contract) for behavior.

## Start with the Employee Dashboard

P2 establishes the reference screen against the existing shell. Let an employee find shift status, leave balance, the next task and a pending request at a glance. Lead with the current shift and a compact hours comparison. Pair leave by type with the relevant period. Give tasks and requests distinct lists with dates and status. Keep links next to their subject. Omit any module the account cannot access.

Use a quiet canvas, clear headings, readable numbers and aligned columns. Reserve visual emphasis for the most urgent information. Use one coherent plot for a comparison and a list for named items. Avoid a wall of identical tiles, decorative charts and large welcome banners. Keep the primary content near the top on every device.

In P3 extract only the patterns that work in this composition. Compare the extracted version against P2 before applying them across the portal. P4 applies the system to the shared shell. The four later dashboards share the components and each has its own content hierarchy.

## Identity and implementation

- Preserve the Nexus name, [logo](client/src/components/NexusLogo/NexusLogo.jsx), favicon and primary blue family including `--nx-primary` (#2563eb), deep blue (#1e40af) and sky accent (#38bdf8). Keep the dark logo background scoped to the mark.
- Typography, spacing, sidebar styling, shape, elevation and secondary colors can evolve. Start with the current Plus Jakarta Sans and review legibility with real-length labels and tabular numbers. Decide and record the final type scale in P3. Use one h1 per page, descriptive h2 sections and meaningful heading order.
- Use **Lucide** via `lucide-react` for redesigned interface icons. Import the needed names, maintain consistent size and stroke, hide decorative glyphs from assistive technology and name icon-only buttons. Preserve the custom brand mark. The package is planned for implementation, absent from the root manifest at P0.
- Use **Chart.js** with the existing `react-chartjs-2` integration for charts. Choose a line for a dated trend, bars for group comparisons and text for a single measure. Specify axes, units and period. Keep tooltips visual and provide a readable summary or table for the same data. No live updates, interactive legend filtering or animated chart reveals.
- Keep React, Vite, CSS and pnpm. Use the root package manifest. Retain working legacy components for existing consumers during migration. No second UI framework is planned.

## Tokens and CSS

Inspect [theme.css](client/src/styles/theme.css), [global.css](client/src/styles/global.css), [generated tokens](design-system/nexus-employee-portal/tokens.css) and the imports in [App.jsx](client/src/App.jsx). Trace which variables actually win. Preserve the primary Nexus colors across both systems. Do not hand-edit generated output or introduce a competing palette.

| Layer | Purpose | Example in the redesign |
|---|---|---|
| Primitives | Shared raw color, size, weight, radius and duration scales | Existing blue and slate scales, 4 px spacing base |
| Semantic aliases | Meaning across the interface | Primary action, focus, surface, border, ink, muted text, success, warning, danger |
| Component aliases | Local uses of semantic choices | Selected sidebar background, table header text, disabled button fill, chart series |

Reuse `--nx-*` names where possible. Define raw values centrally and use variables in page CSS. Document each addition and its consumers. Start with the current spacing scale of 4, 8, 12, 16, 24, 32 and 48 px. Keep a shared scale for text, radii and shadows. Use page prefixes for global selectors and `nx-` for shared primitives. Test for leakage after visiting several lazy-loaded pages.

## Component contracts

| Pattern | Appearance and states | Interaction |
|---|---|---|
| Sidebar, drawer and breadcrumb | Group by task, show a labeled current location and expand the group containing the active page | Collapse groups, open and dismiss the drawer, follow permitted links, preserve workspace selection |
| Header and action row | Title, context, subtle **Sample data** text near fictional content, relevant actions | Real navigation stays distinct from preview openers |
| Metric and chart | Value, unit, time window, comparison and a text equivalent for the plot | Tooltip only. Show unknown values as unavailable |
| Table and list | Caption, aligned headers, tabular figures, text statuses, right-aligned amounts and clear detail affordance | A labeled row action opens fixed detail. Sort and pagination remain disabled |
| Tabs and accordions | Selected section is evident by text and shape as well as color | Keyboard selection reveals a prepared panel |
| Filter bar and search | Clear labels, fixed examples, closed and expanded states, empty example | Options can be inspected. No typing, selection effects or query processing |
| Form and settings | Persistent labels, read-only fields, static choices, help and example error text | Open, inspect and dismiss. Disable changes, upload, export and submission |
| Details, dialogs and confirmations | Clear title, context, consequence, disabled final action and reachable close control | Move focus inside modal surfaces, contain it, dismiss with Escape and restore focus |
| Feedback | Populated, empty, skeleton, error, unavailable and access-denied states as applicable | No artificial waits or simulated requests. Real access recovery stays functional |

Use visible hover, pressed, selected and keyboard focus treatments for active controls. Disabled actions have no active hover effect. Pair them with a short nearby explanation such as “Saving is unavailable in this preview.” Gate controls before rendering. A disabled control still requires its permission.

## Responsive behavior

Use the existing 1200, 900 and 560 px breakpoints as starting points. Check intermediate widths and short windows.

- **Desktop** — align the primary chart, compact summaries and tables on a consistent grid. Use a grouped collapsible sidebar. A detail view can use a side panel.
- **Tablet** — reduce columns, wrap action bars and switch the sidebar to a drawer as space requires. Keep the comparison labels legible.
- **Mobile** — prioritize the next item and status, stack summaries, and use labeled rows or a contained table scroller for genuine comparisons. Use a single-column form and a scrollable full-width dialog with reachable close controls. Avoid whole-page horizontal scrolling.

## Accessibility and motion

Target WCAG AA contrast. Use text and icon cues as well as color. Keep visible focus, logical tab order, skip links, labeled regions, native controls, touch-friendly targets and alternatives to hover. Preserve loading and access announcements. Verify keyboard-only use, 200% zoom, a short viewport and reduced motion.

Use subtle hover feedback and short dropdown, dialog, drawer and sidebar transitions. Reuse named duration and easing tokens. Transition specific properties only. Under `prefers-reduced-motion` remove nonessential movement and make the final state immediately available. No motion should gate reading or keyboard access.
