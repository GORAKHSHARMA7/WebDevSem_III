# Experiment 5: HTTP CRUD Routes (`GET`, `POST`, `PUT`, `DELETE`) in Node.js

Implements `GET`, `POST`, `PUT`, and `DELETE` routes using Node.js's built-in `http` module without any external frameworks.

## Run

```bash
npm start
```

Server starts at: `http://localhost:3001`

## Routes

| Method | Route        | Action         |
|--------|--------------|----------------|
| GET    | `/items`     | List all items |
| POST   | `/items`     | Create an item |
| PUT    | `/items/:id` | Update an item |
| DELETE | `/items/:id` | Delete an item |
