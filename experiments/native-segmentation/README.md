# Native sentence segmentation comparison

**Decision: retain the maintained sentence splitter.** On Node 24.24.0 with
ICU 78.3, direct `Intl.Segmenter('en', { granularity: 'sentence' })` matched
seven of twelve synthetic sentence-text and source-line fixtures. It changed
the other five. These counts measure compatibility, not linguistic accuracy.

Run from the repository root:

```sh
node experiments/native-segmentation/compare.mjs
node --test test/epistemic-discourse.test.js
```

The runner first asserts the recorded existing fixture contract, then prints
both outputs and their comparison. `receipt.json` records the observed run,
source revision, source hashes, fixture hash and runtime identities. No model,
network service, new package or optional skill runtime is used. All fixture
text is synthetic. Production code and dependencies are unchanged.

## Observed differences

| Fixture             | Maintained implementation                    | Native result          | Implication                                                                                |
| ------------------- | -------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------ |
| Title               | Keeps `Dr. Nguyen` together                  | Splits after `Dr.`     | Not a direct replacement for this editorial contract                                       |
| Technical reference | Keeps `Eq. 3` together                       | Splits after `Eq.`     | Changes claim windows around technical references                                          |
| Initial             | Keeps `A. Smith` together                    | Splits after `A.`      | Changes name boundaries                                                                    |
| Wrapped line        | Preserves one sentence across a soft newline | Splits at the newline  | Changes sentence count and source-line ranges                                              |
| Chinese punctuation | Keeps the two clauses in one segment         | Separates them at `。` | Native segmentation has a useful multilingual capability that needs separate qualification |

The native arm reuses the maintained protected-span extractor. Its small
projection adapter is confined to this experiment. It does not implement
abbreviation repairs or a second production parser. Matching the twelve
fixtures would still not qualify paragraph identifiers, other locales,
claim preservation, throughput or corpus-level accuracy.

The thirteen existing epistemic-discourse tests passed in the same local
Node environment. This is bounded local evidence; it is not a claim that the
full repository or future PR #327 behaviour has been qualified.

## Follow-up

A locale-aware segmentation adapter could help multilingual writing, but it
must retain protected spans and source locations and explicitly handle the
existing English technical contract. It should be compared with labelled
multilingual and technical material before production adoption. Keep this
comparison reproducible rather than adding another permanent implementation.

See the [plan](plan.md) and the
[capability decision](../../conductor/tracks/quality-harness-and-matrix_20260811/native-segmentation-20261214.md).
