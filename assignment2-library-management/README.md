# Assignment 2: Library Management System

A full-stack **Library Management System** built with **HTML, CSS, JavaScript**, **Node.js**, and **Express.js**. All CRUD operations are performed directly through the web interface using `fetch()` calls to the Express backend.

## Features

- Display all books with live statistics (Total, Available, Issued, Genres)
- Add a new book (`POST /books`)
- Edit/update existing book details (`PUT /books/:id`)
- Delete books with confirmation (`DELETE /books/:id`)
- Search by title, author, or genre and filter by availability status
- Toast notifications and client + server-side validation

## Folder Structure

```
assignment2-library-management/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── server.js
├── package.json
└── README.md
```

## Setup & Run

```bash
cd assignment2-library-management
npm install
npm start
```

Open `http://localhost:3000` in your browser.

## API Endpoints

| Method | Route        | Description         |
|--------|--------------|---------------------|
| GET    | `/books`     | Display all books   |
| GET    | `/books/:id` | Get a single book   |
| POST   | `/books`     | Add a new book      |
| PUT    | `/books/:id` | Update book details |
| DELETE | `/books/:id` | Delete a book       |
