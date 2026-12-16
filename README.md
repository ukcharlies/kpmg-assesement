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
```

This checks the JavaScript syntax. Application run commands and automated tests will be added with their deliverables.

## Git workflow

The first commit on `main` captures the environment baseline. Implementation commits belong on `feature/task-management`, which will be merged into `main` in J6.

## Assumptions and limitations

- The workspace contained no supplied starter project, dependencies, database connection, test runner, or seed accounts. Minimal environment setup was explicitly requested.
- The SQL engine has not been selected or configured. PostgreSQL or SQL Server configuration is required for database integration.
- Backend, frontend, SQL scripts, and automated tests are pending. No application start command is available yet.
- No external packages are required for the initial JavaScript utilities.
