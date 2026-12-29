require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Root info route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Student Records REST API (MongoDB + Mongoose)',
    endpoints: {
      createStudent: 'POST /students',
      getAllStudents: 'GET /students (optional: ?minAge=20)',
      getStudentById: 'GET /students/:id',
      updateStudent: 'PUT /students/:id',
      deleteStudent: 'DELETE /students/:id'
    }
  });
});

// Student routes
app.use('/students', studentRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Invalid JSON & general error handler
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

// Connect to MongoDB then start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Student Records API running at http://localhost:${PORT}`);
  });
});
