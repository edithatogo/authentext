# Plan

## 1. Reconcile the completed source move

- [x] Record canonical builder, source/distribution revisions and current release
  distinction in [the specification](spec.md).
- [x] Retain existing registry receipts and archived implementation evidence.
- [x] Independent source review and existing local documentation/Conductor checks
  passed on 29 November 2026; current hosted checks remain an integration gate.
- [ ] Inventory actual host installation URLs, versions and downstream callers;
  unknown adoption is not evidence that a delivery surface is unused.

## 2. Qualify generated packages and CLI operations

- [ ] Reuse existing distribution builder/CLI/package-contract/runtime tests.
- [ ] Build twice from the same clean source and compare normalized file digests,
  exclusion rules, licence, source revision and host metadata.
- [ ] Fill [the action and host matrix](test-matrix.md) with actual commands,
  expected outputs/exit codes, test evidence and unresolved gaps.
- [ ] Run complete Node 24 validation against the selected current source.
- [ ] Install outside the source tree into each supported host and exercise
  intended functionality and failure controls; preserve user permissions.
- [ ] Reconcile #327 and other active owners before adopting their runtime changes.

## 3. Transition only qualified consumers

- [ ] For each current URL, test clean install, update, uninstall and restoration
  of the previous exact generated package/configuration.
- [ ] Identify which existing workflow owns each artifact, provenance receipt,
  release tag and registry/marketplace entry; remove redundant execution only
  after replacement execution is observed.
- [ ] Change one disposable consumer first, with the old URL and package retained.
- [ ] Record accepted receiving-host results before proposing wider adoption.
- [ ] Decide whether a minimal compatibility delivery surface is still needed.
  Any release or repository retirement remains a separately qualified action.

## Validation status for this candidate

Documentation only. No builder, runtime or distribution artifact was modified.
After the execution environment returned, an isolated checkout of
`b3211a416be19d444bf700084588fb9007418cc2` passed on Node 24.22.3:

- `npm run validate:conductor`: 35 mapped tracks.
- `npm run validate:distribution`: 8 channels.
- `npm run validate:docs`.
- `node --test test/conductor-handshake.test.js test/registry-distribution-validation.test.js test/distribution-package-contract.test.js`: 10 tests.
- Changed-file JSON, 49 local Markdown links and `git diff --check`.

This evidence-only follow-up requires the same affected validators to be rerun
before acceptance. Current hosted checks, a complete package/release qualification
and actual native host install/update/CLI/rollback acceptance remain open.
Earlier receipts do not establish a new host installation. Rollback is a
documentation revert.
