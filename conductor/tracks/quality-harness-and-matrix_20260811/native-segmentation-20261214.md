# Native segmentation and reasoning capability decision

This bounded comparison belongs to the existing quality harness and editorial
safety programmes. It does not complete either programme or take over the
production changes in PR #327 or the property-fuzzing changes in PR #348.

## Implemented assessment

The [experiment](../../../experiments/native-segmentation/README.md) compares
the actual maintained sentence splitter with the existing Node runtime's
`Intl.Segmenter`, using the same protected-span extractor. Its twelve
synthetic fixtures and checked receipt establish that direct replacement
would change technical abbreviations, names and soft-line boundaries.
Retain the existing custom implementation. No dependency is needed.

The Chinese-punctuation fixture also identifies a useful extension: a
separately qualified locale-aware segmentation mode. That is a prospective
capability, not an activated multilingual guarantee. Acceptance requires
source-line and paragraph identity, protected-span preservation, technical
abbreviation fixtures and labelled multilingual material.

## Neurosymbolic extension boundary

The maintained verifier already combines proposed text with deterministic
checks for protected literals, polarity, obligation and epistemic scope.
Those checks remain the authority. A source-bound claim representation could
make dependencies between a claim, a quotation and a source revision explicit,
allow withdrawal of a superseded source, and produce review reasons when
claims conflict. This is useful only when an actual multi-document workflow
requires those relationships; sentence segmentation alone does not justify a
Datalog engine.

Use the shared
[Rust-first standard](https://github.com/edithatogo/repository-standards/blob/main/docs/neurosymbolic-standard.md)
and [capability roadmap](https://github.com/edithatogo/repository-standards/blob/main/docs/neurosymbolic-capability-opportunities.md)
for that decision. A Lemmalog Boolean experiment must qualify independent
supports, source withdrawal and negative premises before its receipts can
control a verifier. Neural suggestions or fuzzy scores cannot certify that a
rewrite preserves meaning. Scallop or a Python training framework would need
a distinct labelled training study and an explicit reason the existing Rust
or Node components cannot supply the required capability.

Historical experimental self-critique modules are outside the supported skill
contract. Their presence is not evidence of an operating neural verifier.
No such module is activated, copied or promoted by this change.

## Evidence and status

- Source comparison: main `433c6eeb32e4ee07de329ba5a2fe135780717c2c`.
- Runtime: Node 24.24.0, ICU 78.3, Unicode 17.0.
- Existing fixture assertions: twelve passed; native compatibility: seven
  matched and five differed. Exact outputs and file hashes are in the receipt.
- Existing epistemic-discourse regression tests: thirteen passed locally.
- Production adoption: rejected for direct replacement; broader capability
  work remains prospective and must be reconciled with the existing owners.
