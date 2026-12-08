import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

let server;
let baseUrl;
let db;
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'boutique-api-'));

before(async () => {
  process.env.DATABASE_PATH = path.join(tempDir, 'test.sqlite');
  process.env.JWT_SECRET = 'test-integration-secret';
  const { createApp } = await import('../../apps/backend/src/app.js');
  db = (await import('../../apps/backend/src/db.js')).db;
  server = createApp();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise(resolve => server.close(resolve));
  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function request(url, options = {}) {
  const response = await fetch(`${baseUrl}${url}`, options);
  const body = response.status === 204 ? null : await response.json();
  return { status: response.status, body, headers: response.headers };
}

test("le healthcheck confirme l'accès à SQLite", async () => {
  const response = await request('/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
});

test("un utilisateur peut s'inscrire puis se connecter", async () => {
  const registration = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Alice', email: 'alice@example.com', password: 'Password123!' })
  });
  assert.equal(registration.status, 201);

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'alice@example.com', password: 'Password123!' })
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.role, 'customer');
  assert.ok(login.body.token);
});

test('une commande décrémente le stock dans une transaction', async () => {
  const dbModule = await import('../../apps/backend/src/db.js');
  dbModule.run(
    'INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)',
    ['Produit test', 2500, 2]
  );
  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'alice@example.com', password: 'Password123!' })
  });
  const order = await request('/api/orders', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${login.body.token}`
    },
    body: JSON.stringify({ items: [{ product_id: 1, quantity: 2 }] })
  });
  assert.equal(order.status, 201);
  assert.equal(dbModule.get('SELECT stock FROM products WHERE id=1').stock, 0);
});
