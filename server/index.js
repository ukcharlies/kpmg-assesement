const { createApp } = require("./app");
const { createPool } = require("./database");
const { createTaskRepository } = require("./task-repository");

async function start() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  const pool = createPool();
  try {
    // Fail early if the database or table is missing.
    await pool.query("SELECT TaskID FROM Tasks LIMIT 1");
  } catch (error) {
    await pool.end();
    throw error;
  }
  const server = createApp(createTaskRepository(pool)).listen(port, () => {
    console.log(`Task API listening on http://localhost:${port}`);
  });
  server.on("error", async (error) => {
    console.error(`Unable to start Task API: ${error.message}`);
    await pool.end();
    process.exitCode = 1;
  });
  function shutdown() {
    server.close(async () => {
      await pool.end();
    });
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error(`Unable to start Task API: ${error.message}`);
  process.exitCode = 1;
});
