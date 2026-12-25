import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSize, newId, saveError, withDefaults } from './content.js';

test('built-in items fill in until they are saved or deleted', () => {
  const defaults = [{ id: 'react', name: 'Old' }, { id: 'vite' }];
  assert.deepEqual(withDefaults([{ id: 'react', name: 'New' }], defaults), [{ id: 'react', name: 'New' }, { id: 'vite' }]);
  assert.deepEqual(withDefaults([], defaults, ['react']), [{ id: 'vite' }]);
});
test('a new item never replaces another one', () => {
  assert.equal(newId('My App 2!', []), 'my-app-2');
  assert.throws(() => newId('Lovi', [{ id: 'lovi' }]), /already exists/);
  assert.throws(() => newId('你好', []), /at least one letter/);
});
test('explains why a save failed', () => {
  assert.throws(() => checkSize({ images: ['x'.repeat(1_100_000)] }), /too large/);
  assert.doesNotThrow(() => checkSize({ images: ['x'.repeat(500_000)] }));
  assert.match(saveError({ code: 'permission-denied' }), /UID/);
  assert.match(saveError(new Error('Odd')), /^Not saved. Odd/);
});
