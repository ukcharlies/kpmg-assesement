const { createApp } = require("./app");

const port = Number(process.env.PORT || 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const server = createApp().listen(port, () => {
  console.log(`Task API listening on http://localhost:${port}`);
});
server.on("error", (error) => {
  console.error(`Unable to start Task API: ${error.message}`);
  process.exitCode = 1;
});
