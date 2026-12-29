# Experiment 8: MongoDB CRUD Operations on `studentDB.students`

Performs the required MongoDB shell operations on `studentDB.students`:

1. Insert 5 student records (`insertMany`)
2. Find all students older than 20 (`find({ age: { $gt: 20 } })`)
3. Update a student's age using `$set` (`updateOne`)
4. Delete one student (`deleteOne`)

## Run

```bash
mongosh --file crud.js
```
