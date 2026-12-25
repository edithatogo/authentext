import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { buildDistributionPackage } from '../scripts/lib/distribution-builder.js';
import { invariants, metrics, parseArgs } from '../scripts/lib/frontier-text.js';
import { inspectRewrite } from '../scripts/verify-rewrite.js';

test('literal code checks retain Unicode composition and line endings', () => {
  assert.notDeepEqual(
    invariants('\x60cafe\u0301\x60').inlineCode,
    invariants('\x60caf\u00e9\x60').inlineCode
  );
  assert.notDeepEqual(
    invariants('~~~js\r\nlet n=1;\r\n~~~').codeBlocks,
    invariants('~~~js\nlet n=1;\n~~~').codeBlocks
  );
});

test('explicit display and TeX maths are excluded from prose counts', () => {
  assert.equal(metrics('Two words.\n\n$$x+y=z$$\n\n\\[ f(x) = x^2 \\]\n\n').wordCount, 2);
});

test('strict CLI parser rejects unknown and duplicate options', () => {
  assert.throws(() => parseArgs(['--mdoe', 'deep'], ['mode']), /Unknown option/);
  assert.throws(
    () => parseArgs(['--mode', 'deep', '--mode', 'light'], ['mode']),
    /Duplicate option/
  );
});

test('explicit numeric profile cap is validated and cannot report checks-passed on failure', () => {
  const text = 'One\u2014two.';
  const profile = { schemaVersion: '1.0.0', constraints: { emDashPer1000Max: 0 } };
  const result = inspectRewrite(text, text, { profile });
  assert.equal(result.passed, false);
  assert.equal(result.verificationStatus, 'blocked');
  assert.throws(
    () =>
      inspectRewrite(text, text, {
        profile: { schemaVersion: '1.0.0', constraints: { emDashPer1000Max: -1 } },
      }),
    /numeric profile constraint/
  );
});

test('voice calibration refuses corpus overwrite and unknown CLI options', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'authentext-voice-guard-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const input = path.join(dir, 'author.txt');
  const text = 'I wrote a sentence. But I prefer this ending.';
  fs.writeFileSync(input, text);
  const run = (args) =>
    spawnSync(process.execPath, ['scripts/calibrate-voice.js', ...args], { encoding: 'utf8' });
  assert.equal(run(['--corpus', input, '--output', input]).status, 2);
  assert.equal(fs.readFileSync(input, 'utf8'), text);
  assert.equal(
    run(['--corpus', input, '--output', path.join(dir, 'profile.json'), '--flattend', input])
      .status,
    2
  );
});

test('installed local CLIs execute through directory aliases without running on import', (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'authentext-path-alias-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const { packageRoot } = buildDistributionPackage({
    root: process.cwd(),
    output: temp,
    target: 'portable',
    sourceCommit: 'f'.repeat(40),
  });
  const skill = fs.realpathSync(path.join(packageRoot, 'skills', 'authentext'));
  const alias = path.join(temp, 'alias');
  fs.symlinkSync(skill, alias, process.platform === 'win32' ? 'junction' : 'dir');
  const source = path.join(temp, 'source.md');
  fs.writeFileSync(source, 'The study may suggest a benefit [12].\n');
  const masked = path.join(temp, 'masked.md');
  const lock = path.join(temp, 'source.ast-lock.json');
  const restored = path.join(temp, 'restored.md');
  const profile = path.join(temp, 'voice-profile.json');
  const commands = [
    ['mask-ast.js', ['--input', source, '--output', masked, '--lockfile', lock]],
    ['unmask-ast.js', ['--input', masked, '--lockfile', lock, '--output', restored, '--json']],
    ['verify-rewrite.js', ['--original', source, '--rewrite', restored, '--json']],
    ['calibrate-voice.js', ['--corpus', source, '--output', profile]],
  ];
  for (const [command, args] of commands) {
    const script = path.join(alias, 'scripts', command);
    const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, command + ': ' + result.stderr);
    assert.doesNotThrow(() => JSON.parse(result.stdout), command);
    const imported = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        'import { pathToFileURL } from "node:url"; await import(pathToFileURL(' +
          JSON.stringify(script) +
          '));',
      ],
      { encoding: 'utf8' }
    );
    assert.equal(imported.status, 0, command + ': ' + imported.stderr);
    assert.equal(imported.stdout, '', command + ' must not execute on import');
    assert.equal(imported.stderr, '', command + ' must not report CLI errors on import');
  }
  assert.equal(fs.readFileSync(restored, 'utf8'), fs.readFileSync(source, 'utf8'));
  assert.equal(JSON.parse(fs.readFileSync(profile, 'utf8')).schemaVersion, '1.0.0');
});
