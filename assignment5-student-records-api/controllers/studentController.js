const mongoose = require('mongoose');
const Student = require('../models/Student');

// Helper: Validate MongoDB ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper: Centralized error response for Mongoose errors
const handleError = (res, error) => {
  // Duplicate email error (MongoDB error code 11000)
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'email';
    return res.status(400).json({
      success: false,
      message: `Duplicate value for '${field}'. A student with this ${field} already exists.`
    });
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; ')
    });
  }

  // Cast error (invalid ObjectId)
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ID format: '${error.value}'`
    });
  }

  console.error(error);
  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
};

// ─────────────────────────────────────────────
//  POST /students — Add a new student (201 Created)
// ─────────────────────────────────────────────
const createStudent = async (req, res) => {
  try {
    const { name, email, age, course, enrollmentDate } = req.body;

    const student = await Student.create({
      name,
      email,
      age,
      course,
      ...(enrollmentDate !== undefined && { enrollmentDate })
    });

    return res.status(201).json({
      success: true,
      message: 'Student record created successfully',
      data: student
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ─────────────────────────────────────────────
//  GET /students — Get all students (optional ?minAge=20)
// ─────────────────────────────────────────────
const getAllStudents = async (req, res) => {
  try {
    const filter = {};

    if (req.query.minAge !== undefined) {
      const minAge = Number(req.query.minAge);
      if (Number.isNaN(minAge)) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter minAge must be a valid number.'
        });
      }
      filter.age = { $gte: minAge };
    }

    const students = await Student.find(filter).sort({ enrollmentDate: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ─────────────────────────────────────────────
//  GET /students/:id — Fetch a student by ID
// ─────────────────────────────────────────────
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId: '${id}'`
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student with ID '${id}' not found`
      });
    }

    return res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ─────────────────────────────────────────────
//  PUT /students/:id — Update student details (using $set)
// ─────────────────────────────────────────────
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId: '${id}'`
      });
    }

    const { name, email, age, course, enrollmentDate } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (age !== undefined) updates.age = age;
    if (course !== undefined) updates.course = course;
    if (enrollmentDate !== undefined) updates.enrollmentDate = enrollmentDate;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one field to update: name, email, age, course, or enrollmentDate.'
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: `Student with ID '${id}' not found`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student record updated successfully',
      data: updatedStudent
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ─────────────────────────────────────────────
//  DELETE /students/:id — Delete a student
// ─────────────────────────────────────────────
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId: '${id}'`
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: `Student with ID '${id}' not found`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student record deleted successfully',
      data: deletedStudent
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
