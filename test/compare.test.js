import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareEnv } from '../src/compare.js';

const m = (obj) => new Map(Object.entries(obj));

test('reports nothing when files match', () => {
  assert.deepEqual(compareEnv(m({ A: '1', B: '2' }), m({ A: '', B: 'x' })), {
    missing: [],
    extra: [],
    empty: [],
  });
});

test('finds missing keys', () => {
  assert.deepEqual(compareEnv(m({ A: '1' }), m({ A: '', B: '' })).missing, ['B']);
});

test('finds extra keys', () => {
  assert.deepEqual(compareEnv(m({ A: '1', Z: '9' }), m({ A: '' })).extra, ['Z']);
});

test('flags empty values only when the example has a value', () => {
  const r = compareEnv(m({ A: '', B: '' }), m({ A: 'placeholder', B: '' }));
  assert.deepEqual(r.empty, ['A']);
});
