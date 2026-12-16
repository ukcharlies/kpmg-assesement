const test = require("node:test");
const assert = require("node:assert/strict");
const { countPendingTasks, getCompletedTasks } = require("../task-utils");

test("counts pending tasks in a mixed list", () => {
  const tasks = [{ status: "completed" }, { status: "pending" }, { status: "completed" }, { status: "pending" }];
  assert.equal(countPendingTasks(tasks), 2);
});

test("pending count is zero for an empty or completed list", () => {
  assert.equal(countPendingTasks([]), 0);
  assert.equal(countPendingTasks([{ status: "completed" }]), 0);
});

test("completed filter excludes pending tasks without changing their status", () => {
  const pending = Object.freeze({ status: "pending" });
  const completed = Object.freeze({ status: "completed" });
  assert.deepEqual(getCompletedTasks([pending, completed]), [completed]);
  assert.equal(pending.status, "pending");
});

test("high priority, summary, and alphabetical sorting match the sample", () => {
  const { getHighPriorityTasks, sortTasksByTitle, summarizeTasks } = require("../task-utils");
  const tasks = Object.freeze([
    Object.freeze({ id: 1, title: "Fix login bug", status: "completed", priority: "high" }),
    Object.freeze({ id: 2, title: "Build dashboard", status: "pending", priority: "medium" }),
    Object.freeze({ id: 3, title: "Update API", status: "completed", priority: "high" }),
    Object.freeze({ id: 4, title: "Write tests", status: "pending", priority: "low" }),
  ]);
  assert.deepEqual(getHighPriorityTasks(tasks).map((task) => task.id), [1, 3]);
  assert.deepEqual(summarizeTasks(tasks), { total: 4, completed: 2, pending: 2 });
  const sorted = sortTasksByTitle(tasks);
  assert.deepEqual(sorted.map((task) => task.id), [2, 1, 3, 4]);
  assert.notEqual(sorted, tasks);
  assert.deepEqual(tasks.map((task) => task.id), [1, 2, 3, 4]);
  assert.deepEqual(summarizeTasks([]), { total: 0, completed: 0, pending: 0 });
});
