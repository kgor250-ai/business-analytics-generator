const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const config = require('../config/config');

let dbInstance = null;
let SQLModule = null;
let saveTimeout = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  if (!SQLModule) {
    SQLModule = await initSqlJs();
  }

  // Ensure directory exists
  const dbDir = path.dirname(config.DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(config.DB_PATH)) {
    const fileBuffer = fs.readFileSync(config.DB_PATH);
    dbInstance = new SQLModule.Database(fileBuffer);
  } else if (config.SEED_DB_PATH && fs.existsSync(config.SEED_DB_PATH)) {
    fs.copyFileSync(config.SEED_DB_PATH, config.DB_PATH);
    const fileBuffer = fs.readFileSync(config.DB_PATH);
    dbInstance = new SQLModule.Database(fileBuffer);
  } else {
    dbInstance = new SQLModule.Database();
    if (fs.existsSync(config.SCHEMA_PATH)) {
      const schemaSql = fs.readFileSync(config.SCHEMA_PATH, 'utf-8');
      dbInstance.run(schemaSql);
      saveDbSync();
    }
  }

  return dbInstance;
}

function saveDbSync() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(config.DB_PATH, buffer);
  } catch (err) {
    console.error('Error saving SQLite database to disk:', err);
  }
}

// Debounce saveDb so bulk inserts don't write to disk on every single record
function saveDb() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveDbSync();
  }, 100);
}

// Helper methods with standard param mapping
async function all(sql, params = []) {
  const db = await getDb();
  const stmt = db.prepare(sql);
  if (params && params.length > 0) {
    stmt.bind(params);
  }
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

async function get(sql, params = []) {
  const results = await all(sql, params);
  return results.length > 0 ? results[0] : null;
}

async function run(sql, params = []) {
  const db = await getDb();
  db.run(sql, params);
  saveDb();
  return true;
}

async function exec(sql) {
  const db = await getDb();
  db.run(sql);
  saveDb();
  return true;
}

module.exports = {
  getDb,
  saveDb,
  saveDbSync,
  all,
  get,
  run,
  exec
};
