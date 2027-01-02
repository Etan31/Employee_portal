# Extending the employee portal

Expect new roles and features. One account can hold several roles at the same time. Apply SOLID when writing or changing any function, component, service or database operation. Keep the implementation as small as the current behavior allows.

## Design rules

| Principle | Apply it in this portal |
|---|---|
| Single responsibility | Give each function one job. Keep rendering, timing, persistence and authorization separate. A change to banner styling should leave the database operation untouched. |
| Open/closed | Extend a role through grants. Register new destinations in the route registry. Add a reversible action by supplying callbacks to the shared banner. Avoid role-name branches in existing functions. |
| Liskov substitution | Keep adapters interchangeable. A test save and a live save must report success, conflicts and failure with the same meaning. A preview must never simulate a successful account write. |
| Interface segregation | Give consumers the smallest API they need. The banner reads the duration. Only the Settings editor needs a command to change it. |
| Dependency inversion | Pass operations into components as callbacks. Keep HTTP and database details in adapters so a new service or test double can implement the same contract. |

## Add a role or feature

1. Identify the capability and record scope. Reuse existing grants where the behavior is identical. Assign a stable role code and grant the intended capabilities explicitly through a migration or authorized administration flow.
2. Include `preferences.self` for every new staff role that should have shared Settings. A user with several active assignments gets the union of their grants. Removing one role leaves access intact while another effective assignment still grants it. A workspace selection only changes navigation.
3. Use the [route registry](../client/src/data/nav.js) and [access helpers](../client/src/utils/access.js) for links and navigation. An existing feature needs no new page for another role. For a new destination, register its grants, page and coverage tests. Introduce a workspace only when the work needs a separate navigation group.
4. Recheck grants and ownership at the API or database operation. Derive the actor from the authenticated session. Apply company, team, queue and workflow constraints where applicable. Keep role names, numeric IDs, role counts and selected workspaces out of shared feature logic.
5. Test a custom role, overlapping assignments, removal of each grant, an inactive user and unauthorized access. Include keyboard, touch, failure and recovery checks. To make a new role available as an initial invitation choice, review the separate [invitation allowlist](../shared/invitationRoles.js) and database rules.

## Testing for contributors and coding agents

- Use Playwright Test (`@playwright/test`) for browser and end-to-end scenarios. Add active `*.browser.mjs` files under `tests/browser/`, the directory configured in [playwright.config.mjs](../playwright.config.mjs). Run `pnpm test:browser` for live terminal logs and `pnpm test:browser:report` to review the results in a browser.
- Use Jest for unit and integration coverage. Add `*.test.mjs` files under `tests/unit/` and import `test`, `expect`, and any hooks you need from `@jest/globals`. Run `pnpm test:unit` for terminal results or `pnpm test:report` for terminal results and an HTML report. The package scripts enable Jest's ESM runtime.

See the [verification commands](../README.md#verification) for test reports and production build prerequisites.

## Reuse the Undo banner

The [UndoBanner](../client/src/components/UndoBanner/UndoBanner.jsx) reads the signed-in account's duration through [useUndoSeconds](../client/src/hooks/useUndoCountdown.js). It takes a snapshot when it mounts. The default outside the account provider is five seconds. The [shared configuration](../shared/undoCountdown.js) defines the allowed choices.

Mount the banner after a reversible operation succeeds. Give each completed action a unique key and keep the previous value or a server-issued revision with the operation.

```jsx
{offer && (
  <UndoBanner
    key={offer.id}
    message={offer.message}
    busy={restoring}
    onUndo={() => restore(offer)}
    onDismiss={() => setOffer(null)}
  />
)}
```

The feature owns restoration and reports its result. Dismissal and expiry only clear the offer. Pause the countdown during restoration with `busy`. Use a persistent status region to announce success once and show an actionable error on failure. Avoid announcing each second. Put the owner above route content if the offer should survive navigation. Clear it on sign-out or loss of permission.

The [account countdown](../client/src/components/UndoBanner/UndoCountdownProvider.jsx) is the first integration. Its save adapter accepts the authenticated account ID, seconds and expected revision. Only seconds and the revision go over the wire. [Migration 012](../supabase/migrations/012_undo_countdown.sql) checks `preferences.self`, targets `auth.uid()` and atomically checks the revision. A conflict returns the latest value with `saved: false`. An older offer cannot overwrite a newer edit on another device.

Verify changes with [database tests](../tests/unit/identity.test.mjs), [gateway tests](../tests/unit/identity-gateway.test.mjs) and the [two-device browser test](../tests/browser/undo-countdown.browser.mjs).
