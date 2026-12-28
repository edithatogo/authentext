import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

test('weekly renders refresh proposals without replacing maintainer decisions', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'authentext-weekly-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const renderer = 'scripts/render-self-improvement-issue.js';
  for (const file of [
    renderer,
    'scripts/lib/repo-config.js',
    'scripts/lib/upstream-triage.js',
    'package.json',
  ]) {
    fs.cpSync(file, path.join(root, file));
  }
  const dir = path.join(root, 'conductor/self-improvement');
  fs.mkdirSync(dir, { recursive: true });
  const log = path.join(dir, 'upstream-decision-log.md');
  const history = '## Historical archive\n\n- upstream #1: Reviewed\n  Decision: ADOPT\n';
  fs.writeFileSync(log, history);
  fs.writeFileSync(
    path.join(root, 'offline.mjs'),
    'globalThis.fetch = async () => Response.json([]);'
  );

  const issues = { analysis: { total: 0 } };
  for (const number of [2, 3]) {
    const snapshot = {
      gathered_at: '2026-12-28',
      local_repository: { name: 'example/local', issues, pull_requests: { raw: [] } },
      upstream_repository: {
        name: 'example/upstream',
        issues,
        pull_requests: { analysis: { total: 1 }, raw: [{ number, title: 'Example' }] },
      },
    };
    fs.writeFileSync(path.join(dir, 'repo-data.json'), JSON.stringify(snapshot));
    execFileSync(process.execPath, ['--import', './offline.mjs', renderer], { cwd: root });
    assert.equal(fs.readFileSync(log, 'utf8'), history);
    const suggestions = fs.readFileSync(path.join(dir, 'upstream-suggestions.md'), 'utf8');
    assert.ok(suggestions.includes(`upstream #${number}: Example`));
    assert.ok(!suggestions.includes(`upstream #${number - 1}:`));
  }
  const draft = fs.readFileSync(
    path.join(root, '.github/generated/self-improvement-pr-body.md'),
    'utf8'
  );
  assert.ok(draft.includes('/conductor/self-improvement/upstream-suggestions.md)'));
  assert.ok(draft.includes('/conductor/self-improvement/upstream-decision-log.md)'));
  assert.ok(!draft.includes('/.github/generated/'));
});
