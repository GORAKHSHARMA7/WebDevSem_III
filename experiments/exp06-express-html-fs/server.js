const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

function serveHtml(res, fileName) {
  const filePath = path.join(__dirname, 'pages', fileName);

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      res.status(500).type('text/plain').send('Error loading HTML page.');
      return;
    }
    res.status(200).type('text/html').send(data);
  });
}

app.get('/', (req, res) => serveHtml(res, 'index.html'));
app.get('/about', (req, res) => serveHtml(res, 'about.html'));
app.get('/contact', (req, res) => serveHtml(res, 'contact.html'));

app.use((req, res) => {
  res.status(404).type('text/html').send('<h1>404 - Page Not Found</h1><a href="/">Go Home</a>');
});

app.listen(PORT, () => {
  console.log(`Express HTML server running at http://localhost:${PORT}`);
});
