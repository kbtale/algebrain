const path = require('node:path');
const { createDatabase } = require('../electron/database.cjs');

const dbPath = path.resolve(__dirname, '..', 'algebrain.db');
const store = createDatabase(dbPath);
const branches = store.listBranches();
store.close();
console.log(`Initialized SQLite database at ${dbPath} with ${branches.length} branches.`);
