# Merge-conflict observer adoption — 2 December 2026

## Scope and ownership

Quality Harness and Feature Matrix; existing issue #280. This scoped task record leaves
the shared track plan and generated skill sources unchanged.

The allowed files are `.github/workflows/merge-conflict-reconcile.yml` and this record. The target caller was absent
from the complete default-branch tree and the complete current open-PR path
inventory. Existing files and other owners' source are preserved.

## Exact source

- Repository base: `fcefc0838cbceb514d127386f3eb986a8c4c1ce4`.
- Actual base tree: `c1275d6ca8db13846592b519edc2b01afb256bac`.
- Shared receiving revision: `815472862ddc38564816363f1d7d98a9a83306dd`.
- Selected central implementation source: `521a9fdce31ffec7995f66caf545c18e4e472024`.
- Reviewed shared-workflow Git blob: `8f05c4e0f48445c1c45da0027a9f3541a2dd49f2`.

The caller uses the canonical renderer output for `main` with an explanatory
comment on its read-only PR permission.
Both `uses` and `standards_revision` select the same immutable revision:
[shared observer](https://github.com/edithatogo/repository-standards/blob/815472862ddc38564816363f1d7d98a9a83306dd/.github/workflows/reusable-merge-conflict-reconcile.yml).
The called job has a 12-minute timeout and checks out only the selected central
repository source with persisted credentials disabled.

## Behavior and authority

PR metadata, default-branch pushes, workflow notifications, manual invocation
and the daily fallback wake this observer. It serializes runs and excludes its
own workflow notifications. The shared implementation reads repository and PR
metadata and prepares at most two bounded proposals per invocation. Its artifact
contains observations and candidate evidence.

The caller grants only `contents: read` and `pull-requests: read`. It passes no
inherited secrets and executes no PR checkout. It grants no remote branch write,
automatic merge, model execution, scientific admission or publication authority.
Private inputs and existing explicit holds remain outside this source change.

The skill editing, self-compliance, host validation, coverage and dependency audit gates
remain applicable. No adapter bundle or model service is installed.

## Task plan and verification

Preparation records the exact base, reviews path ownership and renders the
immutable caller. Focused workflow syntax and boundary checks are then run on
the prepared bytes, followed by the applicable repository validation. Their
actual results are retained with the candidate payload; unexecuted native gates
remain pending and are not inferred from a historical base check.

This source proposal may be published for review while central qualification is
pending. Promotion requires the selected central source and all applicable
consumer checks on the actual published head, followed by receiving-main
readback. This local record does not claim that publication or execution has
already occurred.

Rollback is a reviewed removal of this caller and its scoped adoption record.
No existing workflow, source branch, task state or scientific receipt needs to
be reset to remove the observer.

## Observed local checks

Actionlint 1.7.12 and Zizmor 1.31.1 in offline pedantic mode passed the new caller.
Sixteen negative controls rejected mutable or unknown source pins, mismatched inputs,
write permissions, inherited secrets, local execution, invalid caller timeout overrides,
weakened concurrency, missing loop guards, wrong branches, duplicate permission mappings
and altered shared timeout or checkout boundaries. The shared source was verified
against the exact provider Git blob and SHA-256 before inspecting its 12-minute bound.

Node 24.22.3 ran the locked `npm ci` with `CI=true`; the existing prepare hook therefore
did not install hooks. `npm run sync`, `npm run validate`, `npm run validate:hosts`,
`npm test` and `npm run test:coverage` passed. The final Node test group contains 396
passes, zero failures and zero skips; the aggregate command also runs its maintained
compatibility and integration groups. Coverage is 91.56% lines, 94.72% functions and
82.59% branches. The sync command changed only the generated AGENTS synchronization
date; those bytes were retained separately and that unrelated generated-date delta was
removed from this proposal.

`npm run lint:all` passed its Markdown stage and stopped because Vale is unavailable.
`npm audit --audit-level=moderate` failed on the unchanged lock with 8 findings: 4 low,
3 moderate and 1 critical. No audit fix, dependency update or gate exception is
included. The remaining lint stages and the dependency audit must pass through the
existing owners before promotion. The task-summary Git note is prepared separately for
attachment to the exact published source commit.

Repository Prettier formatting was applied to the new caller. Its parsed YAML
is identical to the canonical renderer output; the final caller passes Prettier,
Actionlint and offline pedantic Zizmor.
