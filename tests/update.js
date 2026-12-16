const test = require("node:test");
const assert = require("node:assert/strict");
const { startApi } = require("./helpers/api");

test("PUT marks a task completed and keeps its identity and creation time", async (t) => {
  const task = { id: "test-id", title: "Write tests", description: null, status: "pending", priority: "high", createdAt: "2026-12-16T00:00:00.000Z" };
  const url = await startApi(t, {
    async findById(id) { assert.equal(id, task.id); return task; },
    async update(id, input) { assert.equal(id, task.id); return { ...task, ...input }; },
  });
  const response = await fetch(`${url}/${task.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...task, status: "completed", createdAt: "ignored" }) });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ...task, status: "completed" });
});

test("PUT for an unknown task returns 404", async (t) => {
  const url = await startApi(t, { async findById() { return null; } });
  const response = await fetch(`${url}/missing`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "Missing" }) });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Task not found" });
});

test("PUT rejects invalid status without updating storage", async (t) => {
  const url = await startApi(t, { async findById() { return { id: "test-id" }; }, update() { assert.fail("Invalid update reached storage"); } });
  const response = await fetch(`${url}/test-id`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "Write tests", status: "invalid" }) });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Status must be pending or completed", fields: { status: "Status must be pending or completed" } });
});
