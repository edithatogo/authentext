import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { sentencesWithLines } from '../../scripts/lib/epistemic-discourse.js';
import { extractProtectedSpans } from '../../scripts/lib/ast-shield.js';

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');
const digest = (value) => createHash('sha256').update(value, 'utf8').digest('hex');
const fixtureText = read('./fixtures.json');
const fixtures = JSON.parse(fixtureText);
const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

// Use the maintained shield in both arms. This local projection is an
// experiment adapter, not a replacement tokenizer or a supported runtime API.
function nativeSentences(source) {
  let projected = '';
  let previous = 0;
  for (const span of extractProtectedSpans(source, 'md')) {
    projected += source.slice(previous, span.start);
    projected += source.slice(span.start, span.end).replace(/[^\r\n]/gu, ' ');
    previous = span.end;
  }
  projected += source.slice(previous);
  const lineAt = (offset) => 1 + (projected.slice(0, offset).match(/\n/gu) ?? []).length;
  const result = [];
  for (const { segment, index } of segmenter.segment(projected)) {
    const prefix = segment.search(/\S/u);
    if (prefix < 0) continue;
    const text = segment.trim();
    result.push({
      text,
      startLine: lineAt(index + prefix),
      endLine: lineAt(index + prefix + text.length - 1),
    });
  }
  return result;
}

const cases = fixtures.map(({ id, source, expected }) => {
  const current = sentencesWithLines(source, 'md').map(({ text, startLine, endLine }) => ({
    text,
    startLine,
    endLine,
  }));
  assert.deepEqual(
    current.map(({ text }) => text),
    expected,
    `current fixture contract: ${id}`
  );
  const native = nativeSentences(source);
  return { id, matches: JSON.stringify(current) === JSON.stringify(native), current, native };
});
const differences = cases.filter(({ matches }) => !matches).map(({ id }) => id);
const receipt = {
  schema_version: 'authentext.native-segmentation-comparison.v1',
  source_revision: execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: new URL('../../', import.meta.url),
    encoding: 'utf8',
  }).trim(),
  source_sha256: {
    'scripts/lib/epistemic-discourse.js': digest(read('../../scripts/lib/epistemic-discourse.js')),
    'scripts/lib/ast-shield.js': digest(read('../../scripts/lib/ast-shield.js')),
    'fixtures.json': digest(fixtureText),
  },
  runtime: {
    node: process.versions.node,
    icu: process.versions.icu,
    unicode: process.versions.unicode,
  },
  native_configuration: segmenter.resolvedOptions(),
  scope: 'synthetic sentence-text and line-range compatibility only',
  excluded: [
    'paragraph identifiers',
    'clinical accuracy',
    'entailment',
    'authorship',
    'performance',
    'corpus accuracy',
  ],
  decision: differences.length ? 'retain_current_implementation' : 'further_qualification_required',
  fixture_count: cases.length,
  matching_cases: cases.length - differences.length,
  differences,
  cases,
};
process.stdout.write(`${JSON.stringify(receipt, null, 2)}\n`);
