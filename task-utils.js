function getCompletedTasks(tasks) {
  // Use === to compare; = would change the status and include every task.
  return tasks.filter((task) => task.status === "completed");
}

function countPendingTasks(tasks) {
  return tasks.filter((task) => task.status === "pending").length;
}

function getHighPriorityTasks(tasks) {
  return tasks.filter((task) => task.priority === "high");
}

function sortTasksByTitle(tasks) {
  // Copy before sorting because Array.prototype.sort mutates its array.
  return [...tasks].sort((a, b) => a.title.localeCompare(b.title));
}

function summarizeTasks(tasks) {
  return {
    total: tasks.length,
    completed: getCompletedTasks(tasks).length,
    pending: countPendingTasks(tasks),
  };
}

module.exports = {
  getCompletedTasks,
  countPendingTasks,
  getHighPriorityTasks,
  sortTasksByTitle,
  summarizeTasks,
};
