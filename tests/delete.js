const test = require("node:test");
const assert = require("node:assert/strict");
const { startApi } = require("./helpers/api");

test("DELETE returns 204 with no body when storage confirms deletion", async (t) => {
  const url = await startApi(t, { async delete(id) { assert.equal(id, "test-id"); return true; } });
  const response = await fetch(`${url}/test-id`, { method: "DELETE" });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), "");
});

test("DELETE for an unknown task returns 404", async (t) => {
  const url = await startApi(t, { async delete() { return false; } });
  const response = await fetch(`${url}/missing`, { method: "DELETE" });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Task not found" });
});
