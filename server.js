const path = require('node:path');

// Resolve .env from the application root. IISNode's working directory can
// differ from the folder containing the startup file on Plesk Windows.
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = require('./src/app');
const { closePool, getPool } = require('./src/config/database');
const config = require('./src/config/env');

let server;

function start() {
  // Start listening immediately. IISNode expects the named pipe in PORT to be
  // opened promptly; waiting for SQL here makes every route return IIS 500
  // whenever the database is slow or temporarily unavailable.
  server = app.listen(config.port, () => {
    console.log(`Node.js runtime ${process.version}`);
    console.log(`Thakor Online API listening on port ${config.port}`);
  });

  getPool()
    .then(() => console.log('SQL Server connection established.'))
    .catch((error) => {
      console.error('Initial SQL Server connection failed:', error.message);
      console.error(
        'The API remains online; verify DB_SERVER, firewall access, credentials, and database permissions.',
      );
    });
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully.`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closePool();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
