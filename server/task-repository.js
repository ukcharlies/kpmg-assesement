const { randomUUID } = require("node:crypto");

function createTaskRepository() {
  const tasks = new Map();
  return {
    async findAll() {
      return [...tasks.values()].map((task) => ({ ...task }));
    },
    async findById(id) {
      const task = tasks.get(id);
      return task ? { ...task } : null;
    },
    async create(input) {
      const task = {
        ...input,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
      };
      tasks.set(task.id, task);
      return { ...task };
    },
    async update(id, input) {
      const task = tasks.get(id);
      if (!task) return null;
      const updated = { ...task, ...input };
      tasks.set(id, updated);
      return { ...updated };
    },
    async delete(id) {
      return tasks.delete(id);
    },
  };
}

module.exports = { createTaskRepository };
