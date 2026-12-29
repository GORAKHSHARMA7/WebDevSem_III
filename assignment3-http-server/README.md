# Assignment 3: Static File & Custom Header Server in Node.js

An HTTP server built purely with Node.js's built-in `http` module (`http.createServer()`), serving plain text, HTML, and JSON responses with proper HTTP status codes and custom headers.

## Requirements Covered

- Built-in `http` module (zero external dependencies)
- Proper HTTP status codes (`200`, `404`)
- Response headers via `res.setHeader()` and `res.writeHead()` (`Content-Type`, `Cache-Control`, `X-Powered-By`, `X-Server-Name`, `X-Custom-Header`, `X-Route-Type`)
- Clean response termination using `res.end()`
- Logs server URL and port on startup

## Routes

| Method | Route    | Status | Content-Type       | Description                            |
|--------|----------|--------|--------------------|----------------------------------------|
| GET    | `/`      | 200    | `text/plain`       | Plain text greeting                    |
| GET    | `/about` | 200    | `text/html`        | Simple HTML page with custom headers   |
| GET    | `/info`  | 200    | `application/json` | Server & request metadata in JSON      |
| ANY    | `/*`     | 404    | `application/json` | 404 Not Found with error message       |

## Setup & Run

```bash
cd assignment3-http-server
npm start
```

Server starts at: `http://localhost:3000`

## Testing Headers with curl

```bash
curl -i http://localhost:3000/
curl -i http://localhost:3000/about
curl -i http://localhost:3000/info
curl -i http://localhost:3000/unknown
```
