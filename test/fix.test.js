import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../src/cli.js';
import { parseEnv } from '../src/parse.js';
import { formatValue } from '../src/format.js';

let dir;
before(() => {
  dir = mkdtempSync(join(tmpdir(), 'envmatch-fix-'));
});
after(() => {
  rmSync(dir, { recursive: true, force: true });
});

const path = (name) => join(dir, name);
function capture(argv) {
  let out = '';
  let err = '';
  const code = run(argv, {
    stdout: { write: (s) => (out += s), isTTY: false },
    stderr: { write: (s) => (err += s) },
  });
  return { code, out, err };
}

test('--fix appends missing keys with example values', () => {
  writeFileSync(path('a.env'), 'A=1');
  writeFileSync(path('a.example'), 'A=\nB=changeme\nC=');
  const r = capture(['-e', path('a.env'), '-x', path('a.example'), '--fix']);
  assert.equal(r.code, 0);
  assert.match(r.out, /Added to .*\(2\)/);
  const text = readFileSync(path('a.env'), 'utf8');
  assert.match(text, /^A=1\n\n# Added by envmatch/);
  assert.deepEqual(Object.fromEntries(parseEnv(text).vars), { A: '1', B: 'changeme', C: '' });
});

test('--fix creates the env file when it does not exist', () => {
  writeFileSync(path('b.example'), 'PORT=3000\nSECRET=');
  const r = capture(['-e', path('b.env'), '-x', path('b.example'), '-f']);
  assert.equal(r.code, 0);
  assert.match(r.out, /Created/);
  assert.equal(existsSync(path('b.env')), true);
  const vars = parseEnv(readFileSync(path('b.env'), 'utf8')).vars;
  assert.deepEqual(Object.fromEntries(vars), { PORT: '3000', SECRET: '' });
});

test('--fix leaves a matching file untouched', () => {
  writeFileSync(path('c.env'), 'A=1\n');
  writeFileSync(path('c.example'), 'A=');
  const r = capture(['-e', path('c.env'), '-x', path('c.example'), '--fix']);
  assert.equal(r.code, 0);
  assert.equal(readFileSync(path('c.env'), 'utf8'), 'A=1\n');
});

test('--fix round-trips values that need quoting', () => {
  writeFileSync(path('d.env'), '');
  writeFileSync(path('d.example'), 'MSG="hello # world"\nKEY="line1\\nline2"\nPATHV="C:\\\\tmp"');
  capture(['-e', path('d.env'), '-x', path('d.example'), '--fix']);
  const vars = parseEnv(readFileSync(path('d.env'), 'utf8')).vars;
  assert.equal(vars.get('MSG'), 'hello # world');
  assert.equal(vars.get('KEY'), 'line1\nline2');
  assert.equal(vars.get('PATHV'), 'C:\\tmp');
});

test('--fix with --strict still fails on extra keys', () => {
  writeFileSync(path('e.env'), 'A=1\nOLD=x');
  writeFileSync(path('e.example'), 'A=\nB=');
  const r = capture(['-e', path('e.env'), '-x', path('e.example'), '--fix', '--strict']);
  assert.equal(r.code, 1);
  assert.match(readFileSync(path('e.env'), 'utf8'), /B=/);
});

test('--fix --json reports fixed keys', () => {
  writeFileSync(path('f.env'), 'A=1');
  writeFileSync(path('f.example'), 'A=\nB=');
  const r = capture(['-e', path('f.env'), '-x', path('f.example'), '--fix', '--json']);
  const data = JSON.parse(r.out);
  assert.equal(data.ok, true);
  assert.deepEqual(data.fixed, ['B']);
  assert.deepEqual(data.missing, []);
});

test('without --fix a missing env file is still an error', () => {
  writeFileSync(path('g.example'), 'A=');
  assert.equal(capture(['-e', path('g.env'), '-x', path('g.example')]).code, 2);
});

test('formatValue quotes only when needed', () => {
  assert.equal(formatValue('plain'), 'plain');
  assert.equal(formatValue(''), '');
  assert.equal(formatValue('has space'), '"has space"');
  assert.equal(formatValue('say "hi"'), '"say \\"hi\\""');
});
