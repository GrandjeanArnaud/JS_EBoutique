import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';

const databasePath = process.env.DATABASE_PATH || path.resolve(process.cwd(), 'data', 'boutique.sqlite');
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);
db.exec('PRAGMA foreign_keys = ON');

const schemaPath = new URL('../sql/schema.sql', import.meta.url);
db.exec(fs.readFileSync(schemaPath, 'utf8'));

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
if (adminEmail && adminPassword) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existing) {
    const { hash, salt } = hashPassword(adminPassword);
    db.prepare(
      'INSERT INTO users (name, email, password_hash, password_salt, role) VALUES (?, ?, ?, ?, ?)'
    ).run('Administrateur', adminEmail, hash, salt, 'admin');
  } else {
    db.prepare('UPDATE users SET role = ? WHERE email = ?').run('admin', adminEmail);
  }
}

export function all(sql, params = []) {
  return db.prepare(sql).all(...params);
}

export function get(sql, params = []) {
  return db.prepare(sql).get(...params);
}

export function run(sql, params = []) {
  return db.prepare(sql).run(...params);
}
