# Task Management Assessment — Track A

JavaScript, Node.js/Express, React, and SQL assessment, implemented one deliverable at a time.

## Environment setup

Use Node.js 24 and npm. If you use nvm:

```sh
nvm install
nvm use
```

Install dependencies and prepare the local environment:

```sh
npm ci
cp .env.example .env
```

Do not commit credentials or the local `.env` file.

## Current commands

```sh
npm run check
npm start
# Optional: restart the backend automatically after edits
npm run dev
```

`check` validates JavaScript syntax. The API runs at `http://localhost:3001` by default; set `PORT` in `.env` to change it. Automated tests will be added in J5.

## Task API (J2)

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/tasks` | 200, task array |
| GET | `/api/tasks/:id` | 200, task |
| POST | `/api/tasks` | 201, created task |
| PUT | `/api/tasks/:id` | 200, updated task |
| DELETE | `/api/tasks/:id` | 204, empty response |

Example creation:

```sh
curl -i http://localhost:3001/api/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Build dashboard","description":"Show task totals","status":"pending","priority":"medium"}'
```

Title is trimmed, required, and limited to 200 characters. Description defaults to an empty string and allows at most 500 characters. Status defaults to `pending` and accepts `pending` or `completed`; priority defaults to `medium` and accepts `low`, `medium`, or `high`. IDs are generated UUIDs and `createdAt` is a UTC timestamp. PUT replaces all editable fields using these same defaults; send all current fields when marking a task completed. Client-supplied IDs, timestamps, and unknown fields are ignored.

Invalid input and malformed JSON return 400; unknown task IDs return 404. Errors use the JSON shape `{"error":"message"}`.

## Git workflow

The first commit on `main` captures the environment baseline. Work continues on `feature/task-management`. The user handles subsequent commits and the final merge into `main`; the assessment requires at least three meaningful commits.

## Assumptions and limitations

- The workspace contained no supplied starter project, dependencies, database connection, test runner, or seed accounts. Minimal environment setup was explicitly requested.
- The SQL engine has not been selected or configured. PostgreSQL or SQL Server configuration is required for database integration.
- J1 utilities and the J2 Express API are implemented. Frontend, SQL scripts, and automated tests are pending.
- The API currently uses an in-memory repository because no database connection was supplied. Tasks are lost when the server restarts. The app accepts an injected repository for later database integration.
- Authentication is not implemented; no seed accounts were provided.
