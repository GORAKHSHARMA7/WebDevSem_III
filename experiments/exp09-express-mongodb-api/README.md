# Experiment 9: REST API using Express and MongoDB

Implements a Student CRUD REST API using Express.js and Mongoose connected to `studentDB`.

## Setup & Run

```bash
npm install
cp .env.example .env
npm start
```

## Endpoints

| Method | Route           | Description             |
|--------|-----------------|-------------------------|
| POST   | `/students`     | Add a new student       |
| GET    | `/students`     | Retrieve all students   |
| PUT    | `/students/:id` | Update a student by ID  |
| DELETE | `/students/:id` | Delete a student        |
