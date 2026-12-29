# Experiment 7: MongoDB Setup (`studentDB.students`)

Sets up MongoDB locally (or via MongoDB Atlas) and creates a new database named `studentDB` with a collection named `students`.

## Option 1: Local MongoDB (`mongosh`)

1. Start MongoDB service (`mongod`).
2. Run the setup script:
   ```bash
   mongosh --file setup.js
   ```
   Or manually in `mongosh`:
   ```javascript
   use studentDB
   db.createCollection("students")
   show dbs
   show collections
   ```

## Option 2: MongoDB Atlas

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add your IP address under **Network Access** and create a database user.
3. Connect with `mongosh "<your-atlas-connection-string>"` and run the commands above.
