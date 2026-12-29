const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'sample.txt');
const renamedPath = path.join(__dirname, 'sample-updated.txt');

// 1. CREATE (Write a new file)
fs.writeFileSync(filePath, 'Line 1: Hello from Node.js fs module!\n', 'utf8');
console.log('[CREATE] Created sample.txt');

// 2. READ (Read file contents)
const initialContent = fs.readFileSync(filePath, 'utf8');
console.log('[READ] Initial content:\n' + initialContent);

// 3. UPDATE (Append new data)
fs.appendFileSync(filePath, 'Line 2: File updated using appendFileSync.\n', 'utf8');
const updatedContent = fs.readFileSync(filePath, 'utf8');
console.log('[UPDATE] Updated content:\n' + updatedContent);

// 4. RENAME (Move/rename file)
fs.renameSync(filePath, renamedPath);
console.log('[RENAME] Renamed sample.txt -> sample-updated.txt');

// 5. READ after rename
console.log('[READ] Exists after rename:', fs.existsSync(renamedPath));

// 6. DELETE (Remove file)
fs.unlinkSync(renamedPath);
console.log('[DELETE] Deleted sample-updated.txt');
console.log('[CHECK] Exists after delete:', fs.existsSync(renamedPath));
