const test = require("node:test");
const assert = require("node:assert/strict");
const { startApi } = require("./helpers/api");

test("POST without a title returns 400 without storing a task", async (t) => {
  const url = await startApi(t, {
    create() {
      assert.fail("Invalid task reached storage");
    },
  });
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ priority: "high" }),
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: "Title must be a nonempty string of at most 200 characters", fields: { title: "Title must be a nonempty string of at most 200 characters" },
  });
});

test("POST trims the title, applies defaults, and returns 201", async (t) => {
  const task = { id: "test-id", createdAt: "2026-12-16T00:00:00.000Z" };
  const url = await startApi(t, {
    async create(input) {
      assert.deepEqual(input, {
        title: "Write tests",
        description: "",
        status: "pending",
        priority: "medium",
      });
      return { ...input, ...task };
    },
  });
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: " Write tests " }),
  });
  assert.equal(response.status, 201);
  assert.equal(response.headers.get("location"), "/api/tasks/test-id");
  assert.deepEqual(await response.json(), {
    ...task,
    title: "Write tests",
    description: "",
    status: "pending",
    priority: "medium",
  });
});

test("malformed JSON returns a JSON error", async (t) => {
  const url = await startApi(t, {});
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"title":',
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Invalid JSON body" });
});

test("POST reports all invalid fields together", async (t) => {
  const url = await startApi(t, { create() { assert.fail("Invalid task reached storage"); } });
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: " ", description: 42, status: "invalid", priority: "urgent" }) });
  assert.equal(response.status, 400);
  const result = await response.json();
  assert.deepEqual(Object.keys(result.fields), ["title", "description", "status", "priority"]);
  assert.equal(result.error, result.fields.title);
});
