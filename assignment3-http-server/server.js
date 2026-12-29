const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;
const HOST = 'localhost';

// ─────────────────────────────────────────────
//  Create HTTP Server using built-in http module
// ─────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${HOST}:${PORT}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // Common custom header set via res.setHeader()
  res.setHeader('X-Powered-By', 'Node.js Built-in HTTP Module');
  res.setHeader('X-Server-Name', 'WebDevSem3-Assignment3');

  // ── Route 1: GET / — Plain Text Greeting (200) ──
  if (method === 'GET' && pathname === '/') {
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.setHeader('X-Route-Type', 'plain-text');
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8'
    });
    res.end(
      'Welcome to the Node.js Static File & Custom Header Server!\n\n' +
      'Available Routes:\n' +
      '  GET /      - Plain text greeting (200 OK)\n' +
      '  GET /about - Simple HTML page with custom headers (200 OK)\n' +
      '  GET /info  - Server & request metadata in JSON (200 OK)\n' +
      '  ANY /*     - 404 Not Found error response\n'
    );
    return;
  }

  // ── Route 2: GET /about — Simple HTML Page with Custom Headers (200) ──
  if (method === 'GET' && pathname === '/about') {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About | Node.js HTTP Server</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      display: grid;
      place-items: center;
      min-height: 100vh;
      padding: 24px;
    }
    .card {
      background: #ffffff;
      max-width: 620px;
      width: 100%;
      padding: 32px;
      border-radius: 14px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 12px 30px -12px rgba(15, 23, 42, 0.15);
    }
    h1 { color: #1e293b; margin-bottom: 12px; font-size: 1.6rem; }
    p { color: #475569; line-height: 1.6; margin-bottom: 18px; }
    h2 { font-size: 1rem; color: #334155; margin-bottom: 10px; }
    ul { list-style: none; display: grid; gap: 8px; margin-bottom: 20px; }
    li {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 0.9rem;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #4f46e5;
      font-weight: 600;
    }
    .links a {
      color: #4f46e5;
      text-decoration: none;
      margin-right: 14px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .links a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <h1>About This HTTP Server</h1>
    <p>
      This page is served directly by Node.js's built-in <code>http.createServer()</code>
      without any external frameworks. It demonstrates HTTP status codes,
      <code>Content-Type</code>, <code>Cache-Control</code>, and custom response headers.
    </p>
    <h2>Custom Response Headers Included</h2>
    <ul>
      <li><code>Content-Type:</code> text/html; charset=utf-8</li>
      <li><code>Cache-Control:</code> public, max-age=300</li>
      <li><code>X-Powered-By:</code> Node.js Built-in HTTP Module</li>
      <li><code>X-Custom-Header:</code> Assignment-3-About-Page</li>
    </ul>
    <div class="links">
      <a href="/">← Home (Text)</a>
      <a href="/info">Server Info (JSON) →</a>
    </div>
  </div>
</body>
</html>`;

    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Custom-Header': 'Assignment-3-About-Page',
      'X-Route-Type': 'html'
    });
    res.end(html);
    return;
  }

  // ── Route 3: GET /info — Server & Request Metadata in JSON (200) ──
  if (method === 'GET' && pathname === '/info') {
    const infoPayload = {
      status: 'ok',
      message: 'Server and request metadata',
      server: {
        nodeVersion: process.version,
        platform: os.platform(),
        architecture: os.arch(),
        hostname: os.hostname(),
        uptimeSeconds: Math.floor(process.uptime()),
        port: Number(PORT),
        timestamp: new Date().toISOString()
      },
      request: {
        method,
        url: req.url,
        pathname,
        query: Object.fromEntries(parsedUrl.searchParams.entries()),
        httpVersion: req.httpVersion,
        headers: {
          host: req.headers.host || null,
          userAgent: req.headers['user-agent'] || null,
          accept: req.headers.accept || null
        }
      }
    };

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Custom-Header': 'Assignment-3-Server-Info',
      'X-Route-Type': 'json'
    });
    res.end(JSON.stringify(infoPayload, null, 2));
    return;
  }

  // ── Route 4: ANY /* — 404 Not Found ──
  const errorPayload = {
    error: 'Not Found',
    statusCode: 404,
    message: `Cannot ${method} ${pathname}. The requested resource does not exist.`
  };

  res.writeHead(404, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Route-Type': 'error'
  });
  res.end(JSON.stringify(errorPayload, null, 2));
});

// Start listening
server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
  console.log(`Listening on port ${PORT}`);
  console.log('Routes: GET / | GET /about | GET /info | ANY /* (404)');
});
