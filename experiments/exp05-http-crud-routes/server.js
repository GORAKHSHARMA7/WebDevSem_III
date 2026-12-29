const http = require('http');

const PORT = process.env.PORT || 3001;

let items = [
  { id: 1, name: 'Notebook' },
  { id: 2, name: 'Pen' }
];
let nextId = 3;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const parts = url.pathname.split('/').filter(Boolean);
  const method = req.method.toUpperCase();

  try {
    // GET /items
    if (method === 'GET' && url.pathname === '/items') {
      return sendJson(res, 200, { success: true, count: items.length, data: items });
    }

    // POST /items
    if (method === 'POST' && url.pathname === '/items') {
      const { name } = await readBody(req);
      if (!name) {
        return sendJson(res, 400, { success: false, message: 'Field "name" is required.' });
      }
      const newItem = { id: nextId++, name };
      items.push(newItem);
      return sendJson(res, 201, { success: true, message: 'Item created', data: newItem });
    }

    // PUT /items/:id
    if (method === 'PUT' && parts[0] === 'items' && parts.length === 2) {
      const id = Number(parts[1]);
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return sendJson(res, 404, { success: false, message: `Item ${id} not found` });
      }
      const { name } = await readBody(req);
      if (!name) {
        return sendJson(res, 400, { success: false, message: 'Field "name" is required.' });
      }
      items[index].name = name;
      return sendJson(res, 200, { success: true, message: 'Item updated', data: items[index] });
    }

    // DELETE /items/:id
    if (method === 'DELETE' && parts[0] === 'items' && parts.length === 2) {
      const id = Number(parts[1]);
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return sendJson(res, 404, { success: false, message: `Item ${id} not found` });
      }
      const [deleted] = items.splice(index, 1);
      return sendJson(res, 200, { success: true, message: 'Item deleted', data: deleted });
    }

    return sendJson(res, 404, {
      success: false,
      message: `Route ${method} ${url.pathname} not found`
    });
  } catch (err) {
    return sendJson(res, 400, {
      success: false,
      message: 'Invalid JSON body'
    });
  }
});

server.listen(PORT, () => {
  console.log(`HTTP CRUD routes server running at http://localhost:${PORT}`);
});
