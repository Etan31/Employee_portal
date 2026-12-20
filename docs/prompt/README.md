# Working on Nexus

**One card per session.** Start with the [roadmap](../execution-roadmap.md), check the [current controls](../ui-control-inventory.md), then open the matching [prompt card](frontend-first-ui-completion-prompts.md). The filename is retained for existing links. Only the current cards define execution.

## When planning or replanning

Read the repository first. Ask **at least five distinct clarification questions** about unresolved decisions before finalizing the plan. Tailor them to the change. Preserve previous answers and locked constraints. These prompts give a starting point.

1. Who needs the flow and what outcome should they reach?
2. Which existing route, capabilities and denied states apply?
3. Which data comes from an existing service, the fictional snapshot or neither?
4. Which controls work, which allow an unsaved draft, and which should be unavailable?
5. What evidence proves completion, and what would block removal of an old dependency?

Wait for answers, record decisions and open questions, present the revised plan, then stop for approval. Applying an already approved card does not reopen planning. If new requirements change scope, return to planning.

## Source of truth

1. The latest user instructions and approved roadmap set scope. A later card is never automatic permission to proceed.
2. Current code, migrations 006–010 and retained tests establish actual behavior and security boundaries. Preserve stronger checks. Surface any conflict before changing behavior.
3. The [permission glossary](../permission-matrix-and-glossary.md), [RBAC](../RBAC.md), [identity](../identity-foundation.md) and [attendance and leave](../attendance-leave-slice-contract.md) explain terms and intent. Check claims against code.
4. [PRODUCT.md](../../PRODUCT.md) and [DESIGN.md](../../DESIGN.md) guide existing UI conventions. Earlier plans and activity entries are historical.

## Execution

> Work on card [ID] only. Read the shared rules and that card. Follow its scope and acceptance checks. Report changed files, evidence, unverified items and blockers. Stop for review.

Use pnpm and existing dependencies. No demo layer, persona switcher, simulated saves, backend work, grant changes, redesign, animation, new automated tests or unsolicited commits. Keep every security assertion. Wire first, delete second, only within an approved cleanup scope. Preserve `docs/notes/` and everything in it.

P0 is documentation plus disabling the unconditional Stop hook. Do not run a build or tests for P0. For later UI work, use the [browser and verification requirements](frontend-first-ui-completion-prompts.md#completion-checks) before marking a card complete.
