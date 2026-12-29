# Assignment 5: Student Records REST API with MongoDB

A persistent **Student Record Management REST API** built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** following a clean MVC folder structure.

## Folder Structure

```
assignment5-student-records-api/
├── config/
│   └── db.js
├── controllers/
│   └── studentController.js
├── models/
│   └── Student.js
├── routes/
│   └── studentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Student Schema

| Field            | Type   | Constraints          |
|------------------|--------|----------------------|
| `name`           | String | Required             |
| `email`          | String | Required, Unique     |
| `age`            | Number | Required, min: `18`  |
| `course`         | String | Required             |
| `enrollmentDate` | Date   | Default: `Date.now`  |

## Setup & Run

1. **Install dependencies**
   ```bash
   cd assignment5-student-records-api
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your local MongoDB or MongoDB Atlas connection string:
   ```bash
   cp .env.example .env
   ```
   Example `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/student_records_db
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   Server runs at: `http://localhost:5000`

## API Endpoints

| Method | Route             | Description                                        | Status Codes    |
|--------|-------------------|----------------------------------------------------|-----------------|
| POST   | `/students`       | Add a new student record                           | 201, 400        |
| GET    | `/students`       | Get all students (optional query: `?minAge=20`)    | 200, 400        |
| GET    | `/students/:id`   | Fetch a student by MongoDB ID                      | 200, 400, 404   |
| PUT    | `/students/:id`   | Update student's age or details (uses `$set`)      | 200, 400, 404   |
| DELETE | `/students/:id`   | Delete a student from the database                 | 200, 400, 404   |

## Sample Requests

### POST `/students`
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "age": 20,
  "course": "Computer Science"
}
```

### GET `/students?minAge=20`
Returns all students aged 20 or above.

### PUT `/students/:id`
```json
{
  "age": 21,
  "course": "Data Science"
}
```

### DELETE `/students/:id`
Removes the student record matching the given MongoDB ObjectId.

## Error Handling

- **Duplicate Email**: Returns `400 Bad Request` with a descriptive error message.
- **Invalid MongoDB ObjectId**: Returns `400 Bad Request`.
- **Validation Errors** (e.g., `age < 18`, missing required fields): Returns `400 Bad Request`.
- **Student Not Found**: Returns `404 Not Found`.
