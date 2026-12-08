import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

let server;
let baseUrl;
let db;
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'boutique-security-'));

before(async () => {
  process.env.DATABASE_PATH = path.join(tempDir, 'test.sqlite');
  process.env.JWT_SECRET = 'test-security-secret';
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

async function post(url, body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${url}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}

test('une route administrateur refuse un client', async () => {
  const registration = await post('/api/auth/register', {
    name: 'Client',
    email: 'client@example.com',
    password: 'Password123!'
  });
  const response = await post('/api/products', {
    name: 'Secret',
    price_cents: 100,
    stock: 1
  }, registration.body.token);
  assert.equal(response.status, 403);
});

test('une commande refuse une quantité de stock excessive', async () => {
  const dbModule = await import('../../apps/backend/src/db.js');
  dbModule.run('INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)', ['Limité', 100, 1]);
  const login = await post('/api/auth/login', {
    email: 'client@example.com',
    password: 'Password123!'
  });
  const response = await post('/api/orders', {
    items: [{ product_id: 1, quantity: 2 }]
  }, login.body.token);
  assert.equal(response.status, 409);
});
