const express = require("express");
const { createTaskRepository } = require("./task-repository");

function validateTask(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }
  const {
    title,
    description = "",
    status = "pending",
    priority = "medium",
  } = body;
  if (typeof title !== "string" || !title.trim() || title.trim().length > 200) {
    return {
      error: "Title must be a nonempty string of at most 200 characters",
    };
  }
  if (typeof description !== "string" || description.length > 500) {
    return { error: "Description must be a string of at most 500 characters" };
  }
  if (!["pending", "completed"].includes(status)) {
    return { error: "Status must be pending or completed" };
  }
  if (!["low", "medium", "high"].includes(priority)) {
    return { error: "Priority must be low, medium, or high" };
  }
  return { value: { title: title.trim(), description, status, priority } };
}

function createApp(repository = createTaskRepository()) {
  const app = express();
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/tasks", async (req, res) => {
    res.json(await repository.findAll());
  });

  app.get("/api/tasks/:id", async (req, res) => {
    const task = await repository.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  });

  app.post("/api/tasks", async (req, res) => {
    const result = validateTask(req.body);
    if (result.error) return res.status(400).json({ error: result.error });
    const task = await repository.create(result.value);
    res.location(`/api/tasks/${task.id}`).status(201).json(task);
  });

  // PUT replaces editable fields; title is required, other fields use defaults.thid is used only whjen the system goes through some type of update inthe system and i want it all alive
  app.put("/api/tasks/:id", async (req, res) => {
    if (!(await repository.findById(req.params.id))) {
      return res.status(404).json({ error: "Task not found" });
    }
    const result = validateTask(req.body);
    if (result.error) return res.status(400).json({ error: result.error });
    const task = await repository.update(req.params.id, result.value);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    if (!(await repository.delete(req.params.id))) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(204).end();
  });

  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
    if (err.type === "entity.too.large") {
      return res.status(400).json({ error: "Request body too large" });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}

module.exports = { createApp };
