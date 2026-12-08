export function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  });
  res.end(payload);
}

export async function readJson(req, res) {
  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > 1_048_576) {
    sendJson(res, 413, { error: 'Request body too large' });
    return null;
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    chunks.push(chunk);
    if (size > 1_048_576) {
      sendJson(res, 413, { error: 'Request body too large' });
      return null;
    }
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON body' });
    return null;
  }
}

export function bearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}
