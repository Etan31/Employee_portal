# Nexus role and interface specification

**Finalized 21 December 2026.** Use this contract with the [route and permission index](execution-roadmap.md#flow-inventory), [design system](../DESIGN.md), [current control inventory](ui-control-inventory.md) and [page briefs](prompt/frontend-first-ui-completion-prompts.md). The redesign is planned. The source still contains operational business features.

## Identity, routing and navigation

1. Keep F01–F03 as implemented. The signed-in account, access context and permitted links are real. Use the existing session and `get_access_context` only for identity and access, including refresh and recovery. Preserve the separate F02 callback and account setup. Do not extend it into invitation delivery.
2. [App.jsx](../client/src/App.jsx) guards the application, then guards the requested route. Preserve [canAccess](../client/src/utils/access.js), [the registry](../client/src/data/nav.js) and workspace checks. Unknown hashes retain the existing 404 path. A denied route must never mount its child, show a sample row or flash a dashboard.
3. Use the current `#/dashboard` workspace selection. Render one of five distinct compositions. Keep `#/my-dashboard` as a direct employee shortcut. Show the selector only for multiple permitted choices. Never introduce a new role root, synthetic permissions or a persona selector.
4. Group permitted primary links by task, for example Home, My work, People and Resources. Group workspace tools by their existing workspace. Preserve active indicators, expanded current group, breadcrumbs, skip link, branded home, drawer, profile menu, Settings link and sign-out. Hidden registry entries remain reachable through the appropriate gated surfaces. Omit empty groups.
5. Apply target permissions to every widget, shortcut, search example and action, even when disabled. With partial grants, omit the affected content, then reflow the remaining layout. If no tools are assigned, keep the permitted shell and show a concise explanation. Role names never substitute for checks.

## Interaction contract

| Surface | Allowed in the redesign | Keep inactive |
|---|---|---|
| F01–F03 | Existing sign-in, sign-out, session refresh, invitation setup, access recovery, routes, authorized workspace selection and navigation storage | Additional authentication flows, fabricated grants, role switching outside the account |
| Shell | Sidebar sections, drawer, menus, permitted links and responsive states | Saving new user preferences |
| F04 search | Open or close a panel with fixed, permitted page and fictional work-contact examples, including a no-results layout | Typing, query matching, result execution, indexing, lookups and directory calls on focus |
| F05 notifications | Open or close the bell panel, show fixed timestamps, read styles, count, empty state and a permitted Settings link | Fetching, marking read, changing counts, sending, scheduling or polling |
| E12 Settings | Switch sections and inspect fixed switch, format and delivery examples | Toggle changes, preference reads or writes, storage, applying formats and save feedback |
| Tabs, accordions, dropdowns | Switch prepared panels, expand sections, inspect choices and dismiss | Business selections, cascades, changing values or rows |
| Tables, lists and calendars | Open a corresponding static detail, close it or switch prepared layout tabs | Sorting, paging, filtering, live month calculations, printing or exporting |
| Charts | Static Chart.js series, focus or pointer descriptions and visible text equivalents | Filtering via legend, recomputing statistics, live timers or updates |
| Forms and confirmations | A permitted opener reveals the corresponding fixed form, reason, example errors or confirmation. Close, Back and Cancel dismiss it | Data entry, validation, temporary drafts, upload, submission by any input method, changes and success messages |
| Visual states | Show populated, empty, skeleton, error and unavailable variants using isolated examples | Artificial waits, retry requests, test personas and state controls in the product |

Only temporary presentation state is needed, such as the open panel, expanded section or visible detail. Treat primary action launchers and final commands separately. For example, **Review request** opens an approval dialog with the employee, hours and a fixed reason. **Approve** and **Reject** in the dialog stay disabled. Closing it leaves the original status unchanged. Never mount hidden live controls. Preserve functional retry for genuine access errors.

## Dashboard composition

For each widget below, apply the gate of the listed card as well as the workspace entry permission. All summaries use a fixed period. A link goes only to an existing permitted hash. Secondary content should support the main question on each dashboard.

| Card | Primary region | Supporting detail | Cross-check |
|---|---|---|---|
| E01 | Shift, punch status and weekly hours (E05), balances by leave type (E07) | Assigned deadlines (E09), pending correction and leave requests (E06–E07) | Both employee URLs render one component. The four subjects take priority over announcements and shortcuts |
| M00 | Team coverage (M01–M02) and pending decisions (M03) | Exceptions (M04), workload (M05), recent trend (M06) | Direct reports only. No fallback approvals |
| H00 | Headcount by department (H01) and lifecycle distribution (H04) | Attendance issues (H03), leave distribution (H10), open HR requests (H09) | Distinguish employee totals from account totals |
| S00 | Queue volume (S01) and SLA risks (S03) | Assigned work (S02) and resolution trend (S05) | Scope counts by queue and period |
| A00 | Account states (A01) and role distribution (A02) | Recent security examples (A06) and a clearly fictional system summary (A07) | Keep administration separate from HR. Never claim a live service status |

## Shared fictional content

Use ordinary static imports of small domain modules under `client/src/data/`. Reuse safe constants where useful, organize by subject and keep business rows out of component bodies. The examples below describe data to prepare during implementation. They do not require a schema, data service, public JSON asset or runtime simulator.

| Subject | Shared facts | Consumers |
|---|---|---|
| People and organization | Fictional person ID, work display name, title, team, department, manager ID, example-domain work email and employment status | E02–E04, M01, H01–H04, H10, A03 |
| Attendance and shifts | Business date, period, scheduled hours, paired punches, total hours, exception label, proposed correction and status | E01, E05–E06, M00, M01, M04, M06, H00, H03 |
| Leave and holidays | Type, paid status, rule, balance in hours, start/end, ledger movement, review path, decision status, holiday and date | E01, E07–E08, M02–M03, M06, H05–H07, H10, A08 |
| Tasks | Task ID, creator, assignee, due date, description, status and critical/high/medium/low priority | E01, E09, M00, M05–M06 |
| Tickets and support | Ticket ID, requester, category, queue, owner, urgent/high/normal priority, public thread, example SLA classification, articles and FAQs | E10, S00–S05 |
| HR and policies | Employment stages, request category, owner, history, published policy text, version, effective date, audience and acknowledgment counts | E11, H00, H01–H04, H08–H10 |
| Access and system examples | Fictional account statuses, display roles, action labels, audit events, configuration examples, services, jobs and dated status series | A00–A07. Never used as authorization inputs |
| Shell and preferences | Prewritten search examples, notification text and fixed count, time labels, switch and date format examples | F04–F05, E12 |
| Reporting | Period, units, scope, labeled values, numerator and denominator where applicable, matching text summary | All dashboards, M06, H10, S05, A07 |

### Consistency and privacy

- Reuse stable fictional IDs, version labels, periods and a stated time zone. Author chart series, counts and display-ready examples together. Missing values are unavailable. Zero is a measured value. Never use the current clock to age these examples.
- Use a restrained **Sample data** indicator beside fictional content, including details, role examples, service health and audit views. Keep the real account in the shell separate from the example subject. Do not associate fictional records with real session IDs or pass them to a service.
- Assume that anyone can inspect bundled content. Use invented, public-safe examples only. No copied personnel data, credentials, private notes, actual audit events, real recipients, attachments or secrets. Restrict employee directory and organization views to work information.
- Keep task and ticket identifiers distinct. The employee ticket thread excludes staff-only material. Ordinary manager approvals and fallback approvals have separate examples. Keep HR request cases distinct from support tickets. Check shared balances, policy versions and dates by comparing pages at review time.
- H01 editing requires `employee.update_employment` in addition to the page gate. A01 invitation and access controls require `account.invite` and `account.deactivate` respectively, with matching example states. S04 edit requires `knowledge.manage`. Retain any stronger existing restrictions. Do not use a sample flag to authorize an action.

## State and review matrix

Each card includes its main layout and every applicable detail, creation or edit form, confirmation, empty, loading, error, unavailable and responsive view. Show a no-results layout where a search control exists. An access denial remains the real protected-route response. For purely visual variants use isolated component renders or local review fixtures during development, without runtime switches, simulated requests or artificial delays.

Record one row per card and viewport in implementation evidence. Include the role used, URL, state examined, keyboard and focus result, sample consistency, absence of business traffic and storage changes, and an observed result or explicit gap. Use separate existing authorized accounts. Never include credentials or private records. See [verification](prompt/frontend-first-ui-completion-prompts.md#completion-checks).
