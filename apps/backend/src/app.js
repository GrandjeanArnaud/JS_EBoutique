import http from 'node:http';
import { URL } from 'node:url';
import { all, get, run, db } from './db.js';
import { hashPassword, verifyPassword, signToken, verifyToken } from './auth.js';
import { bearerToken, readJson, sendJson } from './http.js';

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function nonEmpty(value, max = 200) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function integer(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function authenticated(req, res) {
  const payload = verifyToken(bearerToken(req));
  if (!payload) {
    sendJson(res, 401, { error: 'Authentication required' });
    return null;
  }
  const user = get('SELECT id, role FROM users WHERE id = ?', [Number(payload.sub)]);
  if (!user) {
    sendJson(res, 401, { error: 'Authentication required' });
    return null;
  }
  return { sub: user.id, role: user.role };
}

function admin(req, res) {
  const payload = authenticated(req, res);
  if (!payload) return null;
  if (payload.role !== 'admin') {
    sendJson(res, 403, { error: 'Administrator permission required' });
    return null;
  }
  return payload;
}

function productShape(body) {
  return {
    name: body.name?.trim(),
    description: typeof body.description === 'string' ? body.description.trim() : '',
    price_cents: body.price_cents,
    stock: body.stock,
    category: typeof body.category === 'string' ? body.category.trim() : '',
    image_url: typeof body.image_url === 'string' ? body.image_url.trim() : ''
  };
}

export function createApp() {
  return http.createServer(async (req, res) => {
    res.setHeader('access-control-allow-origin', process.env.CORS_ORIGIN || '*');
    res.setHeader('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('access-control-allow-headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }

    const url = new URL(req.url, 'http://localhost');
    const parts = url.pathname.split('/').filter(Boolean);

    try {
      if (req.method === 'GET' && url.pathname === '/health') {
        get('SELECT 1 AS ok');
        return sendJson(res, 200, { status: 'ok' });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/register') {
        const body = await readJson(req, res);
        if (body === null) return;
        if (!nonEmpty(body.name, 100) || !isEmail(body.email) ||
            typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128) {
          return sendJson(res, 400, { error: 'Invalid name, email or password' });
        }
        if (get('SELECT id FROM users WHERE email = ?', [body.email.toLowerCase()])) {
          return sendJson(res, 409, { error: 'Email already registered' });
        }
        const { hash, salt } = hashPassword(body.password);
        const result = run(
          'INSERT INTO users (name, email, password_hash, password_salt, role) VALUES (?, ?, ?, ?, ?)',
          [body.name.trim(), body.email.toLowerCase(), hash, salt, 'customer']
        );
        const user = get('SELECT id, name, email, role FROM users WHERE id = ?', [Number(result.lastInsertRowid)]);
        return sendJson(res, 201, { user, token: signToken({ sub: user.id, role: user.role }) });
      }

      if (req.method === 'POST' && url.pathname === '/api/auth/login') {
        const body = await readJson(req, res);
        if (body === null) return;
        if (!isEmail(body.email) || typeof body.password !== 'string') {
          return sendJson(res, 400, { error: 'Invalid email or password' });
        }
        const user = get('SELECT * FROM users WHERE email = ?', [body.email.toLowerCase()]);
        if (!user || !verifyPassword(body.password, user.password_hash, user.password_salt)) {
          return sendJson(res, 401, { error: 'Invalid email or password' });
        }
        return sendJson(res, 200, {
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
          token: signToken({ sub: user.id, role: user.role })
        });
      }

      if (req.method === 'GET' && url.pathname === '/api/products') {
        const category = url.searchParams.get('category');
        const search = url.searchParams.get('search');
        let sql = 'SELECT * FROM products';
        const params = [];
        const clauses = [];
        if (category) { clauses.push('category = ?'); params.push(category); }
        if (search) { clauses.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
        if (clauses.length) sql += ` WHERE ${clauses.join(' AND ')}`;
        sql += ' ORDER BY id DESC';
        return sendJson(res, 200, all(sql, params));
      }

      if (req.method === 'GET' && parts.length === 3 && parts[0] === 'api' && parts[1] === 'products') {
        const id = Number(parts[2]);
        if (!Number.isInteger(id)) return sendJson(res, 400, { error: 'Invalid product id' });
        const product = get('SELECT * FROM products WHERE id = ?', [id]);
        if (!product) return sendJson(res, 404, { error: 'Product not found' });
        return sendJson(res, 200, product);
      }

      if ((req.method === 'POST' || req.method === 'PUT') &&
          (url.pathname === '/api/products' || (parts.length === 3 && parts[0] === 'api' && parts[1] === 'products'))) {
        if (!admin(req, res)) return;
        const body = await readJson(req, res);
        if (body === null) return;
        const product = productShape(body);
        if (!nonEmpty(product.name, 200) || !integer(product.price_cents, 0) || !integer(product.stock, 0)) {
          return sendJson(res, 400, { error: 'Invalid product data' });
        }
        if (req.method === 'POST') {
          const result = run(
            'INSERT INTO products (name, description, price_cents, stock, category, image_url) VALUES (?, ?, ?, ?, ?, ?)',
            [product.name, product.description, product.price_cents, product.stock, product.category, product.image_url]
          );
          return sendJson(res, 201, get('SELECT * FROM products WHERE id = ?', [Number(result.lastInsertRowid)]));
        }
        const id = Number(parts[2]);
        if (!Number.isInteger(id) || !get('SELECT id FROM products WHERE id = ?', [id])) {
          return sendJson(res, 404, { error: 'Product not found' });
        }
        run(
          'UPDATE products SET name=?, description=?, price_cents=?, stock=?, category=?, image_url=? WHERE id=?',
          [product.name, product.description, product.price_cents, product.stock, product.category, product.image_url, id]
        );
        return sendJson(res, 200, get('SELECT * FROM products WHERE id = ?', [id]));
      }

      if (req.method === 'DELETE' && parts.length === 3 && parts[0] === 'api' && parts[1] === 'products') {
        if (!admin(req, res)) return;
        const id = Number(parts[2]);
        const result = run('DELETE FROM products WHERE id = ?', [id]);
        if (result.changes === 0) return sendJson(res, 404, { error: 'Product not found' });
        res.writeHead(204);
        return res.end();
      }

      if (req.method === 'GET' && parts.length === 4 && parts[0] === 'api' && parts[1] === 'products' && parts[3] === 'comments') {
        const productId = Number(parts[2]);
        const comments = all(
          'SELECT c.id, c.rating, c.content, c.created_at, u.name AS author FROM comments c JOIN users u ON u.id=c.user_id WHERE c.product_id=? ORDER BY c.id DESC',
          [productId]
        );
        return sendJson(res, 200, comments);
      }

      if (req.method === 'POST' && parts.length === 4 && parts[0] === 'api' && parts[1] === 'products' && parts[3] === 'comments') {
        const user = authenticated(req, res);
        if (!user) return;
        const body = await readJson(req, res);
        if (body === null) return;
        const productId = Number(parts[2]);
        if (!get('SELECT id FROM products WHERE id=?', [productId])) return sendJson(res, 404, { error: 'Product not found' });
        if (!integer(body.rating, 1, 5) || !nonEmpty(body.content, 1000)) {
          return sendJson(res, 400, { error: 'Invalid rating or comment' });
        }
        const result = run(
          'INSERT INTO comments (product_id, user_id, rating, content) VALUES (?, ?, ?, ?)',
          [productId, Number(user.sub), body.rating, body.content.trim()]
        );
        return sendJson(res, 201, get(
          'SELECT c.id, c.rating, c.content, c.created_at, u.name AS author FROM comments c JOIN users u ON u.id=c.user_id WHERE c.id=?',
          [Number(result.lastInsertRowid)]
        ));
      }

      if (req.method === 'POST' && url.pathname === '/api/orders') {
        const user = authenticated(req, res);
        if (!user) return;
        const body = await readJson(req, res);
        if (body === null) return;
        if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
          return sendJson(res, 400, { error: 'Order items are required' });
        }
        db.exec('BEGIN');
        try {
          let total = 0;
          const normalized = [];
          for (const item of body.items) {
            if (!integer(item.product_id, 1) || !integer(item.quantity, 1, 100)) {
              throw { status: 400, message: 'Invalid order item' };
            }
            const product = get('SELECT * FROM products WHERE id=?', [item.product_id]);
            if (!product) throw { status: 404, message: 'Product not found' };
            if (product.stock < item.quantity) throw { status: 409, message: 'Insufficient stock' };
            normalized.push({ product, quantity: item.quantity });
            total += product.price_cents * item.quantity;
          }
          const orderResult = run(
            'INSERT INTO orders (user_id, status, total_cents) VALUES (?, ?, ?)',
            [Number(user.sub), 'pending', total]
          );
          const orderId = Number(orderResult.lastInsertRowid);
          for (const item of normalized) {
            run('INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES (?, ?, ?, ?)',
              [orderId, item.product.id, item.quantity, item.product.price_cents]);
            run('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
              [item.quantity, item.product.id, item.quantity]);
          }
          db.exec('COMMIT');
          return sendJson(res, 201, get('SELECT id, status, total_cents, created_at FROM orders WHERE id=?', [orderId]));
        } catch (error) {
          db.exec('ROLLBACK');
          if (error.status) return sendJson(res, error.status, { error: error.message });
          throw error;
        }
      }

      if (req.method === 'GET' && url.pathname === '/api/orders') {
        const user = authenticated(req, res);
        if (!user) return;
        const orders = all(
          'SELECT id, status, total_cents, created_at FROM orders WHERE user_id=? ORDER BY id DESC',
          [Number(user.sub)]
        );
        return sendJson(res, 200, orders);
      }

      if (req.method === 'GET' && url.pathname === '/api/admin/orders') {
        if (!admin(req, res)) return;
        return sendJson(res, 200, all(
          'SELECT o.id, o.status, o.total_cents, o.created_at, u.id AS user_id, u.name, u.email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC'
        ));
      }

      if (req.method === 'PATCH' && parts.length === 4 && parts[0] === 'api' && parts[1] === 'admin' && parts[2] === 'orders') {
        if (!admin(req, res)) return;
        const body = await readJson(req, res);
        if (body === null) return;
        if (!['pending', 'paid', 'shipped', 'cancelled'].includes(body.status)) {
          return sendJson(res, 400, { error: 'Invalid order status' });
        }
        const id = Number(parts[3]);
        if (!get('SELECT id FROM orders WHERE id=?', [id])) return sendJson(res, 404, { error: 'Order not found' });
        run('UPDATE orders SET status=? WHERE id=?', [body.status, id]);
        return sendJson(res, 200, get('SELECT id, status, total_cents, created_at FROM orders WHERE id=?', [id]));
      }

      if (req.method === 'POST' && url.pathname === '/api/assistant/recommend') {
        const body = await readJson(req, res);
        if (body === null) return;
        const search = typeof body.query === 'string' ? body.query.trim().slice(0, 100) : '';
        if (!search) return sendJson(res, 400, { error: 'Query is required' });
        const products = all(
          'SELECT * FROM products WHERE stock > 0 AND (name LIKE ? OR description LIKE ? OR category LIKE ?) ORDER BY stock DESC LIMIT 10',
          [`%${search}%`, `%${search}%`, `%${search}%`]
        );
        return sendJson(res, 200, { recommendations: products });
      }

      return sendJson(res, 404, { error: 'Route not found' });
    } catch (error) {
      console.error(error);
      return sendJson(res, 500, { error: 'Internal server error' });
    }
  });
}
