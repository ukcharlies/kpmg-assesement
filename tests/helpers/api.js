const { once } = require("node:events");
const { createApp } = require("../../server/app");

async function startApi(t, repository) {
  const server = createApp(repository).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}/api/tasks`;
}

module.exports = { startApi };
