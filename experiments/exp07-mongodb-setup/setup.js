// Run in mongosh: mongosh --file setup.js
// Switches to (and creates) studentDB database and creates students collection

use('studentDB');

const existing = db.getCollectionNames();
if (!existing.includes('students')) {
  db.createCollection('students');
  print('Created collection "students" in database "studentDB".');
} else {
  print('Collection "students" already exists in database "studentDB".');
}

print('Current databases:');
printjson(db.adminCommand({ listDatabases: 1 }).databases.map((d) => d.name));

print('Collections in studentDB:');
printjson(db.getCollectionNames());
