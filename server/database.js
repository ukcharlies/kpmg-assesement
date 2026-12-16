const { Pool } = require("pg");

function createPool() {
  for (const name of ["POSTGRES_DB", "POSTGRES_USER", "POSTGRES_PASSWORD"]) {
    if (!process.env[name]) throw new Error(`${name} must be set in .env`);
  }
  const port = Number(process.env.POSTGRES_PORT || 55432);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("POSTGRES_PORT must be an integer between 1 and 65535");
  }
  // Reuse connections instead of opening one for each request.
  const pool = new Pool({
    host: process.env.POSTGRES_HOST || "127.0.0.1",
    port,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    connectionTimeoutMillis: 5000,
    query_timeout: 5000,
    max: 10,
  });
  pool.on("error", (error) => {
    console.error("Database connection error:", error.message);
  });
  return pool;
}

module.exports = { createPool };
