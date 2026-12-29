// Run in mongosh: mongosh --file crud.js
// Performs CRUD operations on studentDB.students

use('studentDB');

// 1. Insert 5 student records
print('--- 1. INSERT 5 STUDENTS ---');
db.students.insertMany([
  { name: 'Aarav Sharma', email: 'aarav@example.com', age: 21, course: 'Computer Science' },
  { name: 'Priya Verma', email: 'priya@example.com', age: 19, course: 'Information Technology' },
  { name: 'Rohan Mehta', email: 'rohan@example.com', age: 22, course: 'Data Science' },
  { name: 'Sneha Gupta', email: 'sneha@example.com', age: 20, course: 'AI & ML' },
  { name: 'Vikram Singh', email: 'vikram@example.com', age: 23, course: 'Cybersecurity' }
]);

// 2. Find all students older than 20
print('--- 2. FIND STUDENTS OLDER THAN 20 ---');
printjson(db.students.find({ age: { $gt: 20 } }).toArray());

// 3. Update a student's age using $set
print('--- 3. UPDATE AGE USING $set ---');
db.students.updateOne(
  { email: 'priya@example.com' },
  { $set: { age: 21 } }
);
printjson(db.students.findOne({ email: 'priya@example.com' }));

// 4. Delete one student
print('--- 4. DELETE ONE STUDENT ---');
db.students.deleteOne({ email: 'sneha@example.com' });

// Verify remaining documents
print('--- REMAINING STUDENTS ---');
printjson(db.students.find().toArray());
