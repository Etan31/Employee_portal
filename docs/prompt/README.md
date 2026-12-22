# Working on the Nexus frontend

**P0 is documentation only.** Both clarification rounds are complete. The [final roadmap](../execution-roadmap.md#execution-order) sets the approved direction. The next phase is a P1 audit when requested. No implementation starts automatically.

## Choose the work

1. Use the [phase sequence](../execution-roadmap.md#execution-order). Select the requested [shared task](frontend-first-ui-completion-prompts.md#phase-prompts) or [page card](../execution-roadmap.md#flow-inventory).
2. Read the [current control inventory](../ui-control-inventory.md), [interaction contract](../frontend-role-ui-spec.md#interaction-contract), [product priorities](../../PRODUCT.md) and [design brief](../../DESIGN.md). Verify current code before editing. The historical activity log and previous P1 baseline predate the redesign.
3. Include the [shared instructions](frontend-first-ui-completion-prompts.md#shared-instructions) and [completion checks](frontend-first-ui-completion-prompts.md#completion-checks) with the selected prompt. Work on one unit per session. Report observed results and stop.

## Reusable request

> Work on **[phase or card ID]** only. Follow the current roadmap, shared instructions, matching control inventory, applicable interaction rules and completion checks. Preserve F01–F03, existing guards and underlying business code. Use static fictional domain content for redesigned business views. Report changed files, visual and permission evidence, network and storage observations, and failing or unavailable checks in the final response. Append significant changes only to `docs/activity-log.md`, then stop. Do not create separate report files.

## Change records

Use [activity-log.md](../activity-log.md) as the only routine change record. Append a dated heading and 1–3 short bullets explaining what changed, how it was fixed, and why it mattered. Keep material blockers; omit routine test reports, command lists, repeated details and filler. Skip prompts that produce no significant change. Create standalone review, audit or completion Markdown files only when explicitly requested.

The [control inventory](../ui-control-inventory.md) is a planning reference. Update affected rows only when documented control behavior, permissions, data sources, routes or component paths change. Leave it unchanged for styling, spacing, copy, test evidence, progress reports and fixes that preserve the documented behavior. Keep change history in the activity log.

## Reading the cards

Each card has twelve fields covering the intended user, route and grants, source files, layout, components, data, permitted interactions, prohibited behavior, responsiveness, accessibility, visual acceptance and verification. A card can describe a shared route or panel. Its identifier never creates a URL.

- **F01–F03** are complete according to the owner. Use their cards for regression review only. Existing invitation acceptance remains part of account setup.
- **F04–F05 and E12** are visual. Prepared panels can open and close. Do not query the directory, mutate read flags or access preference storage.
- **E01** establishes the redesign in P2. Extract components in P3 and apply the new shell styling in P4. Continue with Employee pages in P5 and the remaining dashboards and modules in P6–P9.
- **P10–P12** close gaps and verify the result. Preserve existing security assertions even when an old business-flow check conflicts with visual-only behavior.

## Scope changes

Use the latest explicit user decisions and current code for the real permission boundaries. If a later request changes the scope, preserve settled answers, identify specific conflicts and clarify new decisions before revising the plan. An approved card does not reopen planning. Keep `docs/notes/` intact.
