const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createApp } = require("../server/app");
const { createPool } = require("../server/database");
const { createTaskRepository } = require("../server/task-repository");

async function check() {
  let pool;
  let server;
  let id;
  async function open() {
    pool = createPool();
    server = createApp(createTaskRepository(pool)).listen(0, "127.0.0.1");
    await once(server, "listening");
    return `http://127.0.0.1:${server.address().port}/api/tasks`;
  }
  async function close() {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (pool) await pool.end();
    server = null;
    pool = null;
  }
  let base = await open();
  const request = (path = "", method = "GET", body) =>
    fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  try {
    let response = await request();
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(await response.json()));
    const title = "Database check: O'Brien'; DROP TABLE Tasks; --";
    response = await request("", "POST", {
      title,
      description: null,
      priority: "high",
    });
    assert.equal(response.status, 201);
    const task = await response.json();
    id = task.id;
    assert.equal(task.title, title);
    assert.equal(task.description, null);
    assert.ok(Date.parse(task.createdAt));
    const stored = await pool.query(
      "SELECT Title FROM Tasks WHERE TaskID = $1",
      [id],
    );
    assert.equal(stored.rows[0].title, title);

    await close();
    base = await open();
    response = await request(`/${id}`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), task);
    response = await request(`/${id}`, "PUT", {
      title,
      description: "Updated",
      status: "completed",
      priority: "low",
    });
    assert.equal(response.status, 200);
    const updated = await response.json();
    assert.equal(updated.status, "completed");
    assert.equal(updated.createdAt, task.createdAt);
    assert.equal(
      (await pool.query("SELECT Status FROM Tasks WHERE TaskID = $1", [id]))
        .rows[0].status,
      "completed",
    );
    for (const unknown of [
      "not-a-uuid",
      "ffffffff-ffff-4fff-8fff-ffffffffffff",
    ]) {
      for (const method of ["GET", "PUT", "DELETE"]) {
        response = await request(
          `/${unknown}`,
          method,
          method === "PUT" ? { title: "x" } : undefined,
        );
        assert.equal(response.status, 404);
        assert.deepEqual(await response.json(), { error: "Task not found" });
      }
    }
    for (const body of [
      {},
      { title: " " },
      { title: "x", status: "invalid" },
      { title: "x", priority: "invalid" },
      { title: "x", description: 5 },
    ]) {
      assert.equal((await request("", "POST", body)).status, 400);
    }
    response = await fetch(base, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"title":',
    });
    assert.equal(response.status, 400);
    response = await request(`/${id}`, "DELETE");
    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
    assert.equal(
      (await pool.query("SELECT 1 FROM Tasks WHERE TaskID = $1", [id]))
        .rowCount,
      0,
    );
    assert.equal((await request(`/${id}`)).status, 404);
    console.log(
      "PASS: database-backed CRUD, persistence across app/pool restart, parameterized input, null descriptions, validation, and unknown IDs.",
    );
  } finally {
    if (id && pool)
      await pool.query("DELETE FROM Tasks WHERE TaskID = $1", [id]);
    await close();
  }
}

check().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
