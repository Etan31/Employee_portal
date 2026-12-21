# Nexus Employee Portal

## Register
product

## Purpose and users

Nexus is an internal portal for employees, managers, HR administrators, support agents and system administrators. Each person signs in with an existing account and sees only the workspaces and pages their current permissions allow.

The [frontend roadmap](docs/execution-roadmap.md) defines this redesign. The [product blueprint](docs/Nexus_Employee_Portal_Blueprint.md) provides longer-term context. Its service and workflow requirements are outside this release.

## What each dashboard should answer

| Workspace | First question | Supporting information |
|---|---|---|
| Employee | What needs my attention today? | Shift and attendance, available leave, assigned tasks and request status |
| Manager | Where does my team need support? | Coverage, workload, approvals and attendance trends |
| HR Administrator | What is changing in the workforce? | Headcount, lifecycle stages, attendance and leave distribution |
| Support Agent | Which tickets need attention first? | Volume, SLA risk, assignments and resolution trends |
| System Administrator | What needs access or system review? | Account states, roles, security events and system overview |

## Experience principles

- Establish the redesign on the Employee Dashboard. Keep the Nexus name, logo and primary colors. Combine clear data comparisons and compact tables with generous separation between tasks.
- Use a shared shell with grouped, collapsible navigation. A workspace choice changes the view within existing grants. Keep the five dashboard compositions distinct.
- Give a number its unit, period and context. Keep fictional examples consistent between related pages, and label them **Sample data** close to the content.
- Keep the signed-in identity separate from fictional records. Use real access checks even for visual examples. Preserve the completed F01–F03 flows, including existing invitation acceptance.
- Let people explore tabs, details, forms and confirmations. Show unavailable final actions clearly. No new business operations, searches, saved preferences, notification changes or simulated successes.
- Make the whole portal reviewable with keyboard, touch and assistive technology on desktop, tablet and mobile.

See [design guidance](DESIGN.md), the [role specification](docs/frontend-role-ui-spec.md) and the [implementation guide](docs/prompt/README.md).
