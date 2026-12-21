require('dotenv').config();

const fs = require('node:fs/promises');
const path = require('node:path');
const { closePool, getPool } = require('../config/database');

async function migrate() {
  const pool = await getPool();
  const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.request().batch(schema);
  console.log('Database schema is up to date.');
}

migrate()
  .catch((error) => {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
  })
  .finally(closePool);
