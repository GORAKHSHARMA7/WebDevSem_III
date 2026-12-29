const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─────────────────────────────────────────────
//  In-memory Book Data Store
// ─────────────────────────────────────────────
let books = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    genre: 'Programming',
    year: 2008,
    status: 'Available'
  },
  {
    id: 2,
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    genre: 'Programming',
    year: 1999,
    status: 'Issued'
  },
  {
    id: 3,
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-Help',
    year: 2018,
    status: 'Available'
  },
  {
    id: 4,
    title: 'Wings of Fire',
    author: 'A. P. J. Abdul Kalam',
    genre: 'Biography',
    year: 1999,
    status: 'Available'
  },
  {
    id: 5,
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    year: 1988,
    status: 'Issued'
  }
];

let nextId = 6;
const VALID_STATUSES = ['Available', 'Issued'];

// ─────────────────────────────────────────────
//  ROUTE 1: GET /books — Display all books
// ─────────────────────────────────────────────
app.get('/books', (req, res) => {
  res.json({
    success: true,
    count: books.length,
    data: books
  });
});

// ─────────────────────────────────────────────
//  ROUTE 2: GET /books/:id — Display a single book
// ─────────────────────────────────────────────
app.get('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find((b) => b.id === id);

  if (!book) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found`
    });
  }

  res.json({
    success: true,
    data: book
  });
});

// ─────────────────────────────────────────────
//  ROUTE 3: POST /books — Add a new book
// ─────────────────────────────────────────────
app.post('/books', (req, res) => {
  const { title, author, genre, year, status } = req.body;

  if (!title || !author || !genre || year === undefined || year === '') {
    return res.status(400).json({
      success: false,
      message: 'Title, author, genre, and year are required.'
    });
  }

  const parsedYear = Number(year);
  if (!Number.isInteger(parsedYear) || parsedYear < 1000 || parsedYear > 2100) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid publication year (1000–2100).'
    });
  }

  const bookStatus = status && VALID_STATUSES.includes(status) ? status : 'Available';

  const newBook = {
    id: nextId++,
    title: String(title).trim(),
    author: String(author).trim(),
    genre: String(genre).trim(),
    year: parsedYear,
    status: bookStatus
  };

  books.push(newBook);

  res.status(201).json({
    success: true,
    message: 'Book added successfully',
    data: newBook
  });
});

// ─────────────────────────────────────────────
//  ROUTE 4: PUT /books/:id — Update book details
// ─────────────────────────────────────────────
app.put('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found`
    });
  }

  const { title, author, genre, year, status } = req.body;

  if (year !== undefined && year !== '') {
    const parsedYear = Number(year);
    if (!Number.isInteger(parsedYear) || parsedYear < 1000 || parsedYear > 2100) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid publication year (1000–2100).'
      });
    }
    books[index].year = parsedYear;
  }

  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`
      });
    }
    books[index].status = status;
  }

  if (title !== undefined && String(title).trim() !== '') {
    books[index].title = String(title).trim();
  }
  if (author !== undefined && String(author).trim() !== '') {
    books[index].author = String(author).trim();
  }
  if (genre !== undefined && String(genre).trim() !== '') {
    books[index].genre = String(genre).trim();
  }

  res.json({
    success: true,
    message: 'Book updated successfully',
    data: books[index]
  });
});

// ─────────────────────────────────────────────
//  ROUTE 5: DELETE /books/:id — Delete a book
// ─────────────────────────────────────────────
app.delete('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found`
    });
  }

  const deletedBook = books.splice(index, 1)[0];

  res.json({
    success: true,
    message: 'Book deleted successfully',
    data: deletedBook
  });
});

// 404 handler for unknown API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload provided'
    });
  }
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Library Management System running at http://localhost:${PORT}`);
});
