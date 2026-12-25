# Native sentence segmentation comparison

Owner: the existing quality harness programme, coordinated with editorial
safety and PRs #327 and #348. This experiment does not extend the supported
skill contract or alter their production files.

## Question

Can the existing Node runtime's `Intl.Segmenter` remove the custom sentence
boundary code while preserving technical abbreviations, protected text and
source line references?

## Acceptance

- Run twelve synthetic fixtures against the maintained implementation and
  native segmentation, recording exact outputs and source/runtime identities.
- Assert the recorded existing contract before interpreting comparisons.
- Compare sentence text and line ranges. Paragraph IDs, multilingual accuracy,
  rewrite safety, performance and corpus-level accuracy require separate
  qualification; this bounded comparison cannot establish them.
- Replace production code only after the required editorial contract is met.
  If a fixture changes the existing contract, retain the current implementation
  and record the concrete difference.
- Do not add a tokenizer dependency, generic logic engine or model runtime.

Status: comparison executed on Node 24.24.0 / ICU 78.3. Twelve existing
fixture assertions and thirteen epistemic-discourse regression tests passed.
Seven native outputs matched and five differed. Retain the current
implementation; direct replacement is rejected. The receipt and decision
note record the local evidence. Publication of the evidence commit, creation
of an associated PR and hosted repository checks remain pending. Record their
URLs and outcomes after publication; the wider programme remains open.
