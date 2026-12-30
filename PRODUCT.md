# Nexus Employee Portal

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Nexus serves employees, managers, HR administrators, support agents and system administrators.

## Product Purpose

Help people see what needs their attention and find the page or record where they can follow up.

## Positioning

Employee self-service and specialist workplace operations share one internal portal. Each workspace has a dashboard organized around the decisions its users make.

## What each dashboard should answer

| Workspace | First question | Supporting information |
|---|---|---|
| Employee | What needs my attention today? | Shift and attendance, available leave, assigned tasks and request status |
| Manager | Where does my team need support? | Coverage, workload, approvals and attendance trends |
| HR Administrator | What is changing in the workforce? | Headcount, lifecycle stages, attendance and leave distribution |
| Support Agent | Which tickets need attention first? | Volume, SLA risk, assignments and resolution trends |
| System Administrator | What needs access or system review? | Account states, roles, security events and system overview |

## Operating Context

People with grants for multiple workspaces can switch between them from the shared dashboard. Dashboard links can open the matching sample record in its feature page.

## Capabilities and Constraints

- Sign-in, work email password recovery, session refresh, sign-out and acceptance of existing invitations use the real work account.
- Business records and workflows are previews. People can explore tabs, details, forms and confirmations. Final actions that would change records, submit requests, update notifications or save preferences are unavailable. Show success only for actions that actually completed.
- The header search shows fixed examples. Page filters that accept input narrow local sample data.

## Brand Commitments

Preserve the Nexus name, logo and primary colors. See [DESIGN.md](DESIGN.md) for the visual system.

## Evidence on Hand

- Fictional records and prepared page states are available for review. [Sample data](client/src/data/) · [Preview fixtures](tests/fixtures/preview-states.jsx)
- The access source files show how account grants apply to routes. [Account access](client/src/hooks/auth.hooks.jsx) · [Route registry](client/src/data/nav.js)

## Product Principles

- Give every number a unit, a period and enough context to interpret it.
- Keep fictional examples consistent across related pages. Label them **Sample data** beside the content and keep the signed-in identity distinct from fictional records.
- Apply real permission checks to preview routes and links. Explain unavailable actions where people encounter them.

## Accessibility & Inclusion

Make the portal usable with a keyboard, touch and assistive technology across desktop, tablet and mobile.
