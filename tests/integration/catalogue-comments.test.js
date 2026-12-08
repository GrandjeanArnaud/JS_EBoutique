import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

let server;
let baseUrl;
let db;
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'boutique-catalogue-'));

before(async () => {
  process.env.DATABASE_PATH = path.join(tempDir, 'test.sqlite');
  process.env.JWT_SECRET = 'test-catalogue-secret';
  process.env.ADMIN_EMAIL = 'admin@example.com';
  process.env.ADMIN_PASSWORD = 'AdminPassword123!';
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
  return { status: response.status, body };
}

test("le catalogue initial est vide dans une nouvelle base", async () => {
  const response = await request('/api/products');
  assert.equal(response.status, 200);
  assert.equal(response.body.length, 0);
});

test("l'administrateur peut créer puis modifier un produit", async () => {
  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', password: 'AdminPassword123!' })
  });
  assert.equal(login.status, 200);

  const created = await request('/api/products', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${login.body.token}`
    },
    body: JSON.stringify({
      name: 'Produit QA',
      description: 'Produit de test',
      price_cents: 1200,
      stock: 5,
      category: 'Test'
    })
  });
  assert.equal(created.status, 201);

  const updated = await request(`/api/products/${created.body.id}`, {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${login.body.token}`
    },
    body: JSON.stringify({
      name: 'Produit QA modifié',
      description: 'Produit modifié',
      price_cents: 1500,
      stock: 4,
      category: 'Test'
    })
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.name, 'Produit QA modifié');
});

test("l'assistant catalogue retourne les produits disponibles", async () => {
  db.prepare(
    'INSERT INTO products (name, description, price_cents, stock, category) VALUES (?, ?, ?, ?, ?)'
  ).run('Hub USB-C', 'Hub 7-en-1', 5900, 10, 'Accessoires');
  const response = await request('/api/assistant/recommend', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: 'USB' })
  });
  assert.equal(response.status, 200);
  assert.ok(response.body.recommendations.length >= 1);
});
