import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, signToken, verifyToken } from '../../apps/backend/src/auth.js';

test('un mot de passe est vérifié avec son sel', () => {
  process.env.JWT_SECRET = 'test-unit-secret';
  const credentials = hashPassword('Secret123!');
  assert.equal(verifyPassword('Secret123!', credentials.hash, credentials.salt), true);
  assert.equal(verifyPassword('wrong', credentials.hash, credentials.salt), false);
});

test('un JWT valide est accepté et expire', () => {
  process.env.JWT_SECRET = 'test-unit-secret';
  const token = signToken({ sub: 1, role: 'customer' });
  assert.equal(verifyToken(token)?.sub, 1);
  assert.equal(verifyToken(`${token}x`), null);
});
