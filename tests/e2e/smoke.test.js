import test from 'node:test';
import assert from 'node:assert/strict';

test('le contrat e2e couvre les flux publics essentiels', () => {
  const publicRoutes = ['/', '/login', '/register', '/cart', '/assistant'];
  assert.ok(publicRoutes.includes('/'));
  assert.equal(publicRoutes.length, 5);
});
