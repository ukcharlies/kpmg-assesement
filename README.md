# Task Management Assessment — Track A

Task management app for Track A, using JavaScript, Express, React, and PostgreSQL.

## Screenshots

### Desktop

![Task Manager desktop view](docs/screenshots/desktop.png)

### Mobile

<img src="docs/screenshots/mobile.png" alt="Task Manager mobile view" width="390" />

## Environment setup

Requirements: Node.js 24, npm, and Docker Desktop running (or Docker Engine with Compose). No local PostgreSQL installation is needed.

If you use nvm:

```sh
nvm install
nvm use
```

From the repository root, install dependencies and prepare the local environment. Copy the template only on first setup; keep an existing `.env`:

```sh
npm ci
cp .env.example .env
```

Set `POSTGRES_PASSWORD` in `.env` before starting Docker. Keep the database values consistent between Docker and the API. Do not commit credentials or the local `.env` file.

## Run the application

```sh
docker compose up -d --wait db
npm start
```

For automatic backend restarts during development, use `npm run dev` instead of `npm start`.

The API runs at `http://localhost:5000` by default; set `PORT` in `.env` to change it. Run the frontend in a second terminal as shown below.

## React frontend (J4)

Keep the API running, then open another terminal:

```sh
npm run dev:client
```

Open `http://127.0.0.1:3000`. The page lists tasks and includes a controlled form for title, description, status, and priority. Use Edit task to update title, description, status, or priority in the form. Save changes applies the update; Cancel editing returns to creation. You can also mark pending tasks completed or delete tasks. It reloads the task list after each successful change, displays loading and API errors, and keeps form input when creation fails. Use Refresh tasks to retry a failed load.

The Vite development server forwards `/api` requests to the backend using `PORT` from `.env`. Restart Vite if you change that port. Database credentials stay on the server; they are not passed to React.

The layout stacks on smaller screens and includes task totals. The KPMG logo in `client/public/kpmg-logo.svg` comes from [KPMG's website](https://kpmg.com/content/dam/kpmgsites/uk/images/logo.svg).

Build and preview the frontend:

```sh
npm run build
npm run preview
```

The build is written to `dist/`. Preview prints its local URL and forwards API calls to the running backend. A separate production host would also need to forward `/api` to Express.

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
curl -i http://localhost:5000/api/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Build dashboard","description":"Show task totals","status":"pending","priority":"medium"}'
```

Title is required, trimmed, and limited to 200 characters. Description accepts null or up to 500 characters and defaults to an empty string. Status accepts `pending` (default) or `completed`. Priority accepts `low`, `medium` (default), or `high`.

The server generates UUIDs and UTC creation timestamps. PUT replaces editable fields, so send all current fields when marking a task completed. Extra fields are ignored.

Invalid input and malformed JSON return 400; unknown task IDs return 404. Errors use the JSON shape `{"error":"message"}`. Validation errors also include a `fields` object with messages for each invalid field. The form highlights missing titles and displays field errors inline. Description is optional; omitted status and priority use the defaults above.

## SQL scripts (J3)

Use Docker Desktop (or Docker Engine with Compose) for PostgreSQL 16. Node.js runs locally for now.

Copy `.env.example` to `.env` if you have not already, then set a local `POSTGRES_PASSWORD`. Start the database and run the queries:

```sh
docker compose up -d --wait db
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < sql/03-queries.sql
# Stop containers while preserving database data:
docker compose down
```

The five seed tasks produce three pending and two completed tasks. `CreatedAt` defaults to the current time. The newest-task query uses `TaskID DESC` to break timestamp ties.

Compose runs the schema and seed scripts when the database volume is empty. Data survives container restarts; editing SQL files does not update an existing database. The seed script can be rerun without duplicating tasks.

PostgreSQL is available at `127.0.0.1:55432`. Change `POSTGRES_PORT` in `.env` if needed.

The API connects to PostgreSQL using the `pg` connection pool. Configure `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` in `.env`. Host and port default to `127.0.0.1` and `55432`. Credentials must match the Docker database. Changing `.env` does not change credentials in an existing database volume.

Start Docker before the API. Startup checks the connection and Tasks table. API changes persist across server restarts. Queries use parameters for user input and map database columns to API field names. Unknown or malformed UUIDs return 404.

Check the database integration with Docker running:

```sh
npm run check:database
```

This creates a temporary task, checks database-backed CRUD and persistence after recreating the app and connection pool, then removes the task. It also checks invalid input and malformed IDs. Run it against a development database.

## Git workflow

Implementation was developed on `feature/task-management` and merged into `main`. Include the Git history with the submission.

## Assumptions and limitations

- No starter project was supplied, so the environment was set up from scratch.
- PostgreSQL 16 runs in Docker; the Node API runs locally and connects using `.env`.
- `npm test` runs unit tests and HTTP API tests using isolated repository stubs, without Docker. `npm run check:database` separately verifies real PostgreSQL persistence.
- Authentication and per-user task ownership are not implemented.
- There is no production deployment configuration. The API and frontend run as separate local processes.

## Verification

```sh
npm test
npm run check
npm run build
# Requires the Docker database to be running:
npm run check:database
```

To check the full app, create a pending task, mark it completed, reload the page to confirm persistence, then delete it. Check the layout on a narrow screen as well.

`npm test` runs the saved unit and API tests. `npm run check` checks backend and utility syntax. `npm run build` validates and bundles the React frontend. The database check requires PostgreSQL and removes its own temporary task.

Stop the frontend and backend with Ctrl+C in their terminals. Then stop the database without deleting its data:

```sh
docker compose down
```

If a development server is already running on port 3000 or 5000, stop that process before starting another instance.

## Design choices

- Plain React state is enough for one page. After a change, the page fetches the saved list again; this costs one request but keeps it consistent with PostgreSQL.
- Routes and SQL are separate so API tests can use small repository stubs. The database check covers the real connection and persistence.
- PUT replaces editable fields, so completing a task sends its current title, description, and priority too.
- Authentication was outside the brief. The API is intended for local assessment use; shared use would need authentication and task ownership checks.
- Docker runs PostgreSQL while Node runs locally to keep development simple. SQL setup runs on an empty volume; later schema changes would need migrations.
