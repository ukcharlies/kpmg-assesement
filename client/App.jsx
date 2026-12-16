import React, { useEffect, useState } from "react";
import TaskSelect from "./TaskSelect";
import { requestTasks } from "./task-api";

const emptyForm = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    requestTasks("", { signal: controller.signal })
      .then((data) => {
        if (!Array.isArray(data))
          throw new Error("The API returned an invalid task list.");
        if (!controller.signal.aborted) setTasks(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    // Ignore requests from an old render or a page that has closed.
    return () => controller.abort();
  }, [refresh]);

  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setFieldErrors((fields) => ({ ...fields, [event.target.name]: undefined }));
  }

  async function mutate(path, method, body, successMessage, fromForm = false) {
    setFieldErrors({});
    setBusy(method);
    setError("");
    setMessage("");
    try {
      await requestTasks(path, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (fromForm || (method === "DELETE" && path === `/${editingId}`)) {
        setForm(emptyForm);
        setEditingId(null);
      }
      setMessage(successMessage);
      setLoading(true);
      // Fetch the saved list rather than guessing the result locally.
      setRefresh((value) => value + 1);
    } catch (error) {
      if (fromForm) setFieldErrors(error.fields || {});
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  function saveTask(event) {
    event.preventDefault();
    const fields = {};
    if (!form.title.trim()) fields.title = "Enter a task title.";
    else if (form.title.trim().length > 200) fields.title = "Keep the title under 201 characters.";
    if (form.description.length > 500) fields.description = "Keep the description under 501 characters.";
    if (Object.keys(fields).length) {
      setFieldErrors(fields);
      setError("Please check the highlighted fields.");
      setMessage("");
      document.getElementById(Object.keys(fields)[0])?.focus();
      return;
    }
    mutate(editingId ? `/${editingId}` : "", editingId ? "PUT" : "POST", form, editingId ? "Task updated." : "Task created.", true);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setFieldErrors({});
    setError("");
  }

  function editTask(task) {
    setEditingId(task.id);
    setForm({ title: task.title, description: task.description ?? "", status: task.status, priority: task.priority });
    setFieldErrors({});
    setError("");
    setMessage("");
    document.getElementById("title")?.focus();
    document.getElementById("create-heading")?.scrollIntoView({ block: "start" });
  }

  function completeTask(task) {
    mutate(
      `/${task.id}`,
      "PUT",
      {
        title: task.title,
        description: task.description,
        status: "completed",
        priority: task.priority,
      },
      "Task completed.",
    );
  }

  const disabled = busy || loading;
  const completed = tasks.filter((task) => task.status === "completed").length;

  return (
    <main>
      <div className="topbar">
        <img
          className="brand-logo"
          src="/kpmg-logo.svg"
          alt="KPMG"
          width="112"
          height="46"
        />
        <span className="assessment-label">Developer assessment</span>
      </div>
      <header className="page-heading">
        <p className="eyebrow">Your workspace</p>
        <h1>Task Manager</h1>
        <p>Create tasks and keep track of what needs doing.</p>
      </header>

      <div className="summary" aria-label="Task summary">
        <div>
          <span>Total tasks</span>
          <strong>{loading ? "—" : tasks.length}</strong>
        </div>
        <div>
          <span>Pending</span>
          <strong>{loading ? "—" : tasks.length - completed}</strong>
        </div>
        <div>
          <span>Completed</span>
          <strong>{loading ? "—" : completed}</strong>
        </div>
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <p className="message" role="status">
        {message}
      </p>

      <div className="layout">
        <section className="panel" aria-labelledby="create-heading">
          <h2 id="create-heading">{editingId ? "Edit task" : "New task"}</h2>
          <form onSubmit={saveTask} noValidate>
            <fieldset disabled={disabled}>
              <label htmlFor="title">Title <span className="required-label">(required)</span></label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={changeField}
                required
                maxLength={200}
                aria-invalid={!!fieldErrors.title}
                aria-describedby={fieldErrors.title ? "title-error" : undefined}
              />
              {fieldErrors.title && <p id="title-error" className="field-error">{fieldErrors.title}</p>}
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={changeField}
                maxLength={500}
                aria-invalid={!!fieldErrors.description}
                aria-describedby={fieldErrors.description ? "description-error" : undefined}
                rows={4}
              />
              {fieldErrors.description && <p id="description-error" className="field-error">{fieldErrors.description}</p>}
              <TaskSelect id="status" label="Status" error={fieldErrors.status} value={form.status} disabled={disabled}
                options={[{ value: "pending", label: "Pending" }, { value: "completed", label: "Completed" }]}
                onChange={(value) => setForm({ ...form, status: value })} />
              <TaskSelect id="priority" label="Priority" error={fieldErrors.priority} value={form.priority} disabled={disabled}
                options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]}
                onChange={(value) => setForm({ ...form, priority: value })} />
              <button type="submit">{(busy === "POST" || (busy === "PUT" && editingId)) ? <><span className="spinner" aria-hidden="true" /> Saving task…</> : editingId ? "Save changes" : "Create task"}</button>
              {editingId && <button type="button" className="secondary cancel-edit" onClick={cancelEdit}>Cancel editing</button>}
            </fieldset>
          </form>
        </section>

        <section
          className="panel"
          aria-labelledby="tasks-heading"
          aria-busy={loading}
        >
          <div className="list-heading">
            <h2 id="tasks-heading">Tasks</h2>
            <button
              className="secondary"
              disabled={disabled}
              onClick={() => setRefresh((value) => value + 1)}
            >
              {loading ? <><span className="spinner" aria-hidden="true" /> Refreshing…</> : "Refresh tasks"}
            </button>
          </div>
          {loading && <div className="loading-state">
            <p role="status"><span className="spinner" aria-hidden="true" /> Loading tasks…</p>
            {tasks.length === 0 && <div className="skeleton-list" aria-hidden="true">
              {[0, 1, 2].map((item) => <div className="skeleton-card" key={item}>
                <div className="skeleton skeleton-title" /><div className="skeleton skeleton-description" />
                <div className="skeleton skeleton-badges" /><div className="skeleton skeleton-button" />
              </div>)}
            </div>}
          </div>}
          {!loading && !error && tasks.length === 0 && (
            <p>No tasks yet. Add your first task using the form.</p>
          )}
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task">
                <h3>{task.title}</h3>
                {task.description && (
                  <p className="description">{task.description}</p>
                )}
                <div className="details">
                  <span className={`badge ${task.status}`}>
                    Status: {task.status}
                  </span>
                  <span className={`badge priority-${task.priority}`}>
                    Priority: {task.priority}
                  </span>
                </div>
                <div className="actions">
                  <button className="secondary" disabled={disabled} onClick={() => editTask(task)}>Edit task</button>
                  {task.status !== "completed" && (
                    <button
                      disabled={disabled}
                      onClick={() => completeTask(task)}
                    >
                      Mark completed
                    </button>
                  )}
                  <button
                    className="delete"
                    disabled={disabled}
                    onClick={() =>
                      mutate(
                        `/${task.id}`,
                        "DELETE",
                        undefined,
                        "Task deleted.",
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
