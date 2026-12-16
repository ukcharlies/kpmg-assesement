const { randomUUID } = require("node:crypto");

// Keep database column names out of the API response.
const columns = `TaskID AS id, Title AS title, Description AS description,
  Status AS status, Priority AS priority, CreatedAt AS "createdAt"`;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Routes handle HTTP; this file handles storage.
function createTaskRepository(pool) {
  return {
    async findAll() {
      const result = await pool.query(
        `SELECT ${columns} FROM Tasks ORDER BY CreatedAt DESC, TaskID DESC`,
      );
      return result.rows;
    },
    async findById(id) {
      if (!uuidPattern.test(id)) return null;
      const result = await pool.query(
        `SELECT ${columns} FROM Tasks WHERE TaskID = $1`,
        [id],
      );
      return result.rows[0] || null;
    },
    // Pass values separately so user input is never treated as SQL.
    async create({ title, description, status, priority }) {
      const result = await pool.query(
        `INSERT INTO Tasks (TaskID, Title, Description, Status, Priority)
         VALUES ($1, $2, $3, $4, $5) RETURNING ${columns}`,
        [randomUUID(), title, description, status, priority],
      );
      return result.rows[0];
    },
    async update(id, { title, description, status, priority }) {
      if (!uuidPattern.test(id)) return null;
      const result = await pool.query(
        `UPDATE Tasks SET Title = $2, Description = $3, Status = $4, Priority = $5
         WHERE TaskID = $1 RETURNING ${columns}`,
        [id, title, description, status, priority],
      );
      return result.rows[0] || null;
    },
    async delete(id) {
      if (!uuidPattern.test(id)) return false;
      const result = await pool.query("DELETE FROM Tasks WHERE TaskID = $1", [
        id,
      ]);
      return result.rowCount > 0;
    },
  };
}

module.exports = { createTaskRepository };
