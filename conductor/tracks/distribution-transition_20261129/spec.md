# Specification: qualify the remaining distribution transition

## Problem and observed source

[authentext](https://github.com/edithatogo/authentext) is the canonical source.
[authentext-distribution](https://github.com/edithatogo/authentext-distribution)
is a generated delivery surface with existing installation URLs and historical
host-install receipts; actual current consumer adoption remains an inventory gap. Both repositories
are public and carry MIT licensing. Preserve the licence, notices, source
revision and per-file digests in every generated package.

At source revision `65c3af09a4ee6699b86e007c66b02c4a9d535b62`, canonical
package generation is already implemented. Source PR #325 and distribution
PR #1 merged on 7 November 2026. The distribution snapshot at
`a57743e09b8beb74158e04e379c2735e51bf5ad8` records v3.2 source revision
`48dbab6b47d7cb06b8ccc6694432957c975bef94`. The observed GitHub releases are
v3.2.0; source metadata saying 3.3.0 does not establish a 3.3 release or host
installation. Existing `conductor/registry-distribution.json` remains the
channel/receipt authority.

## Smallest consolidation

Keep one canonical builder and generated host packages. Stop treating the
distribution repository as an independent implementation, while preserving its
current URLs and installation history until each actual consumer can install,
update and roll back through an accepted replacement.

| Option | Assessment |
| --- | --- |
| Full repository merge | Source already converged; moving history again adds little maintenance value and can break host URLs |
| Shared canonical dependency/build | Preferred: generate the portable skill and host metadata from this source and retain artifact provenance |
| Keep two maintained source implementations | Reject: duplicated fixes and contradictory host metadata |
| Retire only the duplicate delivery repository | Conditional: existing Copilot, Gemini and Claude consumers need proven replacement URLs and rollback first |

Do not add new adapter bundles, install shims, a second builder or speculative
host wrappers. Reuse `scripts/build-distribution-packages.js`,
`scripts/lib/distribution-builder.js`, existing distribution/runtime tests and
the registry receipt format.

## GUI and CLI contract

For every Authentext-owned host action, provide an equivalent documented CLI
invocation with the same selected input, configuration, output, protected-span
policy, permissions and failure behavior. Inventory invocation/routing,
inspection, rewrite proposal, diff review, validation, accept/reject, undo,
configuration and installation/update/removal. GUI navigation, selections and
preferences must be inspectable and settable from the CLI where the integration
owns them. Preserve host approval and logging controls.

Existing Node scripts provide bounded local operations; their existence does
not prove every host UI action is covered. Each external host capability needs
actual command/configuration evidence or an explicit unresolved gap. A prompt,
MCP method, test harness or `--help` response alone is not complete CLI parity.

## Ownership and completion

The archived `agent-registry-plugin-distribution_20260802` track remains
historical. This follow-up owns only its new Conductor directory and discovery
links. Open PR #327 owns protected-edit runtime and builder changes; #348 owns
property fuzzing. Their source, workflows and generated files are untouched.

Completion requires exact-source deterministic packages, clean installation in
each affected host, update from the existing distribution URL, supported CLI
action parity, installed runtime behavior, deliberate failure cases and tested
rollback. Licence/provenance and CI/release ownership must be explicit. No
publication, channel receipt, repository state or consumer pin changes occur in
this documentation increment.
