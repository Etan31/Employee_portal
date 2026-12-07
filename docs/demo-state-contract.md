# F03 shared demo state contract

This frontend contract is for the isolated development demo only. Records are fictional.
It simulates presentation and workflow authorization; it provides no backend security.
The existing live provider and service adapters remain separate.

## Consumption

Page cards should use `useAppData().demo` only when it is present:

```js
const { demo } = useAppData();
const requests = demo.select('leave_requests', { scope: 'approvals' });
const result = demo.execute({
  type: 'leave.decide',
  payload: { id: selectedId, status: 'approved', reason },
});
if (!result.ok) {
  setError(result.error.message);
  setFieldErrors(result.error.fieldErrors);
  return; // Retain the draft, selected record, and open form.
}
// Clear or close the form only after success; describe tab-session storage accurately.
```

`demo.select(entity, options)` returns detached records. It throws on storage/read errors,
invalid personas, unsupported entities, or invalid scope names. An empty authorized result
is `[]`. Pages must distinguish a read error from an empty result. Restore/read is synchronous;
there is no simulated request, upload, email, server loading delay, or persistence service.

`demo.execute(command)` returns `{ ok, data, error }`. On failure, `data` is null and error is
`{ code, message, fieldErrors }`. Codes include `validation`, `denied`, `not_found`, `routing`,
`conflict`, `invalid_transition`, `invalid_session`, and `storage`. Operations use a cloned
transaction and commit once after validation. A failed operation never writes partial records,
notifications, ledger entries, or history, and does not modify its input object.

Non-React consumers can import `readDemoEntities`, `executeDemoOperation`, and the throwing
`dispatchDemoOperation` from `client/src/data/demoStore.js`, passing a fictional persona key
before the other arguments. `applyDemoOperation(state, persona, command, now)` is a pure
transaction for targeted tests; its optional timestamp makes tests deterministic.

The provider subscribes to the persisted JSON snapshot with `useSyncExternalStore`. Operations
called outside a component update mounted consumers. Persona/provider remounts reconstruct
the same graph from `sessionStorage`, rather than initializing a second per-person dataset.

## Identity, units, and lifecycle

- Root envelope: `version: 1`, `contracts_version: 1`, and a persisted monotonic `sequence`.
- Every stored entity ID starts with `demo-`. Operations allocate IDs; forms do not supply new IDs.
- Foreign keys use snake_case and reference canonical employee/entity IDs, never display names.
- Employment names are distinct from the self-service display `profiles` map, as in F02.
- `department_id` is authoritative. The legacy employment `department` label is synchronized
  by department/employment operations for existing staff adapters.
- Dates are `YYYY-MM-DD`; timestamps include a timezone and normalize to UTC ISO strings.
  Company attendance dates use `Asia/Manila` (UTC+08:00).
- Leave quantities and ledger deltas are numeric hours in quarter-hour increments. Opening
  balances of 120 annual / 80 sick hours are fictional examples, not a production policy.
- Demo working hours are 8 per weekday, excluding shared company holidays. A request may specify
  fewer hours for a partial day, but cannot exceed its date range. This is a deliberately simple
  demo calculation, not an accrual/shift/legal rules engine. `demoWorkingHours` is exported.
- Leave/corrections: `pending`, `approved`, `rejected`, `cancelled` (correction cancellation
  is reserved; this card exposes correction review, not a cancellation operation).
- Tasks: `open`, `in_progress`, `blocked`, `done`; priority `critical/high/medium/low`.
- Tickets: `open`, `in_progress`, `waiting`, `escalated`, `resolved`; priority `urgent/high/normal`.
- Policies: `draft`, `published`, `archived`; integer content versions start at 1.
- All views must render text labels for statuses; UI casing belongs in the view adapter.

`nx:demoSession:v1` is the only canonical demo entity envelope. It lasts for the tab session,
survives refresh and persona changes, and is restored by the existing manual **Reset demo**
control. Live `localStorage`, auth tokens, navigation keys, and live preferences are not used
for entity writes. A new independent tab session starts from seeds. Browser duplication or
session restoration follows browser `sessionStorage` behavior; no server persistence is claimed.

F02 identity/preferences and compatible self-created tasks/pending leave upgrade atomically.
`legacy_id_map` preserves old-to-new references, then obsolete per-person `appData` buckets
become empty. Unknown legacy identities, recipient overrides, unsupported states, attachments,
or malformed records fail visibly and preserve the original saved bytes until manual reset.
Corrupt or newer incompatible envelopes also fail closed; they are never silently reseeded.

## Entity shapes

The source modules are `demoEntities.js` (fictional seed), `demoContracts.js` (validation and
vocabularies), `demoSelectors.js` (scope/projections), `demoOperations.js` (transactions),
`demoSession.js` (tab storage/subscriptions), and `demoStore.js` (page-facing boundary).

- `employees`: F02 employment fields plus `department_id`, `manager_id`, and
  `fallback_approver_id`. Manager references must resolve and form an acyclic graph.
- `employee_private`: `id`, `employee_id`, `personal_email`, `phone`, `address`,
  `emergency_name`, `emergency_relationship`, `emergency_phone`. Kept separate from work views.
- `departments`: `id`, `name`. `scopes[persona].department_ids` defines demo HR coverage.
- `queues`: `id`, `name`, `member_ids`, `category_ids`. All employee demo tickets route to
  the fictional Support queue; HR has no implicit access to its contents.
- `attendance_events`: `id`, `employee_id`, `kind` (`clock_in/clock_out`), `occurred_at`,
  `timezone`, `supersedes_id`. Corrections append a replacement; original punches remain.
- `attendance_corrections`: `id`, `employee_id`, `kind`, `occurred_at`, nullable `event_id`,
  `approver_id`, `reason`, `status`, `created_at`; review adds `decision_reason` and, when
  approved, `applied_event_id`. Only current direct-report managers review them. If there is
  no eligible manager, submission reports `routing`; System Admin fallback is for leave.
- `leave_types`: `id`, `name`, `allow_negative`.
- `leave_requests`: `id`, `employee_id`, `leave_type_id`, `start_date`, `end_date`, `hours`,
  `reason`, `message`, `approver_id`, `approval_route` (`manager/fallback`), `status`,
  `created_at`; decisions add `decision_reason` and `updated_at`.
- `leave_entries`: `id`, `employee_id`, `leave_type_id`, signed `hours`, `kind`
  (`opening/adjustment/usage/reversal`), nullable `leave_request_id`, `reason`, `created_at`.
  Entries are append-only through shared operations. Balances are sums, never mutable counters.
- `holidays`: `id`, `name`, `date`, `paid`. The seed contains a fictional company day.
- `tickets`: `id`, `requester_id`, `queue_id`, nullable `assignee_id`, `subject`,
  `description`, `category_id`, `priority`, `status`, `created_at`, `updated_at`.
- `ticket_messages`: `id`, `ticket_id`, `author_id`, `body`, `visibility` (`public/internal`),
  `created_at`. Requesters cannot read internal notes or their change history.
- `tasks`: `id`, `title`, `description`, `creator_id`, `reporter_id`, `assignee_id`,
  `priority`, `status`, `due_date`, `labels`, `issue_type`, `created_at`.
- `policies`: `id`, `title`, `body`, `version`, `audience_department_ids` (empty means all),
  `effective_date`, `acknowledgement_required`, `status`, `created_at`.
- `policy_acknowledgments`: `id`, `policy_id`, `version`, `employee_id`, `created_at`.
  One acknowledgment per person/policy/version; older acknowledgments survive new versions.
- `notifications`: `id`, `employee_id`, `type`, `title`, `message`, `is_read`, nullable
  `entity_type/entity_id`, `created_at`. Targets are IDs, not unchecked URLs or private content.
- `change_history`: `id`, `actor_id`, `entity_type`, `entity_id`, `action`, `reason`,
  `before`, `after`, `created_at`. Operations append history alongside the related mutation.
  This client-side history is inspectable demo data, not a tamper-proof production audit log.

## Selectors and scope

`selectDemo(state, persona, entity, { scope = 'self', id, employee_id })` is the pure selector.
`id` selects a record after authorization; `employee_id` filters employee-owned collections.
`employee_id` resolves the employee record, leave/private/attendance owner, task assignee,
ticket requester, or history subject. Use `id` to select a specific ticket, message, or task.
Unsupported or unauthorized scope/entity combinations yield no rows; invalid scope names throw.

- `employees` always projects allowlisted public work fields, including for `directory`,
  `self`, `team`, and `hr`. `demoWorkFields` is reused by the existing directory adapter.
  Never spread raw employment/private objects into directory or organization views.
- `self` resolves the current employee ID. Private details are self or scoped HR only.
- `team` resolves current direct reports on every selection/operation; self is excluded.
- `hr` requires HR workspace plus the relevant content capability and assigned department scope.
  The HR persona covers all seeded departments; Multi-role HR covers Operations and People.
  Its Manager scope is additive, so direct-report work edits may extend beyond its HR scope.
- `approvals` returns only requests addressed to the actor. Manager leave decisions also
  require current team scope; fallback requires designated routing and fallback capability.
  Self-approval is always denied. Pending requests reroute when employment/reporting changes.
- `queue` returns tickets/messages only for a Support queue member; requesters use `self`.
  Queue Analytics permission alone grants no ticket contents.
- Tasks use `self` (creator or assignee) or `team` (current direct-report assignee).
- `attendance_events` selects effective punches; `effectiveDemoEvents` is also exported.
  The raw event collection retains replaced punches for correction/history evidence.
- `leave_balances` derives rows with employee ID, type ID, and numeric `hours`.
- Policies in `self` are published and match the employee department. HR policy management
  requires the entire audience within HR scope. Company-wide policies/settings/holidays require
  company-wide HR scope. Acknowledgments are self or HR-scoped employee records.
- Notifications are always own. History is filtered through the related entity's current scope;
  general directory access grants no history. Private notes and unpublished policy history
  remain withheld from public/self policy projections.

Direct access to browser storage can inspect all fictional records. This is a workflow simulation,
not backend enforcement. Page code must still use scoped selectors and route/control capability checks.

## Operations

All payload field names below are exact. Unknown fields are rejected. Changes requiring a reason
reject blank input. Entity references must be fictional. No operation contacts service URLs,
sends email, uploads files, or changes live grants.

- `private.update`: optional `employee_id` (defaults self), `changes`, optional self `reason`;
  HR edits require a reason. Allowed changes are the six private fields above.
- `employment.update`: `employee_id`, `changes`, `reason`. Changes are `job_title`,
  `department_id`, `manager_id` (nullable). Current direct-report Manager or scoped HR only.
- `department.save`: optional existing `id`, `name`, `reason`; full-company HR only.
- `leave.submit`: `leave_type_id`, `start_date`, `end_date`, optional `hours`, `reason`,
  optional `message`. Own only. Resolves eligible manager, then designated fallback; rejects
  missing routing, overlap, invalid date/hour range, or insufficient current balance.
- `leave.decide`: `id`, `status` (`approved/rejected`), `reason`; pending only, routed actor only.
  Approval appends usage once and rechecks current balance. Rejection does not consume hours.
- `leave.cancel`: `id`, `reason`; requester only, pending/approved only. Approved cancellation
  appends one reversal. Repeating a decision/cancellation returns `invalid_transition`.
- `leave.adjust`: `employee_id`, `leave_type_id`, signed `hours`, `reason`; direct-report
  Manager or scoped HR only. Before/after balances derive from the ledger and history.
- `leave_type.update`: `id`, boolean `allow_negative`, `reason`; full-company HR only.
- `attendance.clock`: `kind`, optional `occurred_at` (defaults current time); own only.
  Enforces alternating, timestamp-ordered punches and blocks clocking during approved leave.
- `attendance.correct`: `employee_id`, `kind`, `occurred_at`, optional `event_id`, `reason`;
  immediate direct-report Manager/scoped HR edit. New effective timeline must remain valid.
- `correction.submit`: `kind`, `occurred_at`, optional `event_id`, `reason`; own request only.
- `correction.decide`: `id`, `status` (`approved/rejected`), `reason`; pending/current manager
  only. Approval applies a replacement/addition atomically; stale event replacements fail.
- `ticket.create`: `subject`, `description`, `category_id`, `priority`; own only, Support route.
- `ticket.update`: `id`, `changes`, `reason`; queue member only. Changes: `assignee_id`
  (queue member or null), `status`, `priority`. Resolve/reopen/escalate are explicit transitions.
- `ticket.message`: `ticket_id`, `body`, `visibility`; requester or queue member. Only agents
  add internal notes. Resolved tickets require reopening before more messages.
- `task.create`: `title`, optional `description`, optional `assignee_id` (defaults self),
  `priority`, `due_date`, optional `labels/issue_type`. Reporter/creator are always the actor.
  Team assignment requires Manager scope. Unknown legacy fixture people are rejected.
- `task.update`: `id`, `changes`, `reason`; creator, assignee, or current team manager.
  Changes: `title`, `description`, `priority`, `due_date`, `status`, `assignee_id`.
  Reassignment requires Manager scope; terminal `done` can only reopen to `open`.
- `holiday.save`: optional existing `id`, `name`, `date`, boolean `paid`, `reason`; full HR scope.
- `policy.save`: optional existing `id`, `title`, `body`, `audience_department_ids`,
  `effective_date`, boolean `acknowledgement_required`, `reason`; scoped HR only. Edits create
  a new draft content version; archived policies cannot be edited. History retains prior content.
- `policy.publish` / `policy.archive`: `id`, `reason`; valid lifecycle and scoped HR only.
- `policy.acknowledge`: `id`; own published, effective, in-audience required policy version only.
- `notification.read`: optional `id`; omitting it marks all own notifications read.

## Compatibility and deferred work

`demoPageAdapters.js` temporarily exposes the existing provider `tasks`, `leaveRequests`, and
`notifications` shapes. The TaskBox's historical `me` alias and uppercase status/priority are
view-only; stored IDs remain canonical. Existing task/leave form callbacks use the shared
operations. They visibly reject unsupported attachments, linked issues, recipient overrides,
and unrelated fixture people, preserving drafts after failure. No file is uploaded.

Subsequent page cards must replace their remaining inline fixtures, complete role-scoped
selectors and form options, apply notification destinations and status labels, show history,
derive attendance summaries/calendars/reports, and finish loading/error/empty/success, focus,
keyboard, and responsive states. F03 verifies the shared-state contract and existing provider
boundary; it does not certify complete Manager/HR/Support/employee page flows. Q01 owns that
verification after the participating page cards are complete.

Production requirements remain deferred: authenticated service contracts, server-side scope and
state validation, transactional writes/concurrency, approval delegation, real queue membership,
task scope policy, immutable audit retention, actual accrual/shift/holiday rules and fallback
identity, versioned policy storage, and notification delivery. No backend/API/schema/migration,
live permission grants, email, uploads, integrations, health checks, deployment, or commits are
part of this card.
