# Cursor AI Implementation Roadmap

## 1. Purpose

This roadmap turns `SPECS.md` into an incremental implementation plan for Cursor AI.
Cursor should complete one phase at a time, run the required checks, and stop for
review before starting the next phase.

The target application is a demonstrative notes manager with:

- FastAPI and Python 3.12
- PostgreSQL 16
- SQLAlchemy 2.x
- Pydantic 2.x
- Alembic migrations
- React, TypeScript, and Vite
- Pytest, Vitest, and React Testing Library
- Docker Compose
- GitHub Actions

Do not add authentication, tags, search, Markdown, sharing, or deployment in the
initial version. Those are possible later features, not MVP requirements.

## 2. Working Rules for Cursor

Give Cursor only the current phase, plus `SPECS.md` and this file.

For every phase, Cursor must:

1. Read the relevant files before changing code.
2. State the files it plans to create or modify.
3. Keep the change limited to the current phase.
4. Add or update tests for new behavior.
5. Run every verification command listed for the phase.
6. Report commands run and whether they passed.
7. Report assumptions and deviations from the specification.
8. Stop if a required check fails unless it can fix the failure within the phase.
9. Avoid unrelated refactoring and dependencies.
10. Never claim completion without showing verification results.

Recommended Git workflow:

- Initialize Git before implementation.
- Use one branch or small commit per phase.
- Do not combine backend, frontend, Docker, and CI changes in one commit unless
  the phase explicitly requires cross-layer integration.
- Suggested commit format: `type(scope): description`.

Examples:

- `chore(repo): create initial project structure`
- `feat(api): add note creation endpoint`
- `test(api): cover note validation and not-found responses`
- `feat(ui): add note creation form`

## 3. Locked Implementation Decisions

The choices below are normative and mirror Section 25 of `SPECS.md`. Cursor must
not replace them with alternative patterns without first updating both
documents and explaining the impact.

### 3.1 API contract

- API prefix: no version prefix for the MVP; use `/notes` exactly as specified.
- `POST /notes`: return `201 Created`.
- `GET /notes`: return `200 OK`.
- `GET /notes/{note_id}`: return `200 OK` or `404 Not Found`.
- `PUT /notes/{note_id}`: use full replacement semantics. Both `title` and
  `content` are required.
- `DELETE /notes/{note_id}`: return `200 OK` with
  `{"message": "Note deleted successfully"}` to match the specification.
- Missing note behavior is identical for GET, PUT, and DELETE:
  `404` with `{"detail": "Note not found"}`.
- List ordering: newest `created_at` first, with `id` descending as a stable
  tie-breaker.
- Pagination: omit from MVP. Document that `GET /notes` returns all notes.
- Whitespace-only titles are invalid after trimming.
- Store the trimmed title. Preserve content exactly as submitted.
- Empty content is valid because the specification requires the field but does
  not require a minimum length.
- Reject titles longer than 200 characters with FastAPI's `422` response.
- Use positive integer path validation for `note_id`.
- Use UTC, timezone-aware timestamps in the API.
- Set `created_at` and `updated_at` in the application/database, never from
  client input.
- On update, preserve `created_at` and refresh `updated_at`.

### 3.2 Backend architecture

Use a small layered structure:

```text
backend/
  alembic/
  src/
    notes_app/
      api/
      repositories/
      services/
      config.py
      database.py
      main.py
      models.py
      schemas.py
  tests/
    unit/
    integration/
```

Responsibilities:

- Routes: HTTP parsing, status codes, dependency injection, response schemas.
- Services: use-case behavior and not-found handling.
- Repository: SQLAlchemy queries only.
- Schemas: request and response validation.
- Models: persistence mapping.

Do not create generic base repositories, domain-event systems, command buses, or
other abstractions for a single entity.

Use synchronous SQLAlchemy for the MVP. Async SQLAlchemy would add test and
session complexity without a demonstrated requirement.

### 3.3 Database initialization

Use Alembic, not `db/init.sql`, as the source of truth for the schema.

- Docker starts PostgreSQL.
- The backend container runs `alembic upgrade head` before starting Uvicorn.
- Do not mount an `init.sql` that duplicates the Alembic schema.
- Keep the named PostgreSQL volume for persistence.

### 3.4 Frontend behavior

- Use React Router with these routes:
  - `/` for the list
  - `/notes/new` for creation
  - `/notes/:noteId` for detail
  - `/notes/:noteId/edit` for editing
- Use the native `fetch` API; Axios is unnecessary for this scope.
- Read the browser API base URL from `VITE_API_URL`.
- Default local URL: `http://localhost:8000`.
- Use controlled form fields.
- Disable Save while a request is running.
- Show loading, empty, and API error states.
- Ask for delete confirmation with `window.confirm` for the MVP.
- After create, navigate to the created note.
- After edit, navigate to the updated note.
- After delete, navigate to the list and refresh it.
- Content preview should be visually truncated, not destructively modified.
- Use semantic HTML and associated form labels.

### 3.5 Local ports and Docker

- Frontend host port: `3000`.
- Frontend image: multi-stage Vite build served by Nginx.
- Frontend container port: `80`, published as host port `3000`.
- Nginx must route unknown frontend paths to `index.html` for React Router.
- Backend host port: `8000`.
- PostgreSQL host port: `5432`.
- Browser requests use `http://localhost:8000`, not Docker's `backend` hostname.
- FastAPI CORS allows `http://localhost:3000`.
- `VITE_API_URL` is a frontend image build argument, not a runtime-only
  environment variable.

### 3.6 Test strategy

- Unit tests must not require PostgreSQL.
- Backend integration tests use a dedicated PostgreSQL test database.
- Each integration test runs in isolation through transaction rollback or table
  cleanup fixtures.
- Frontend tests mock the API boundary; they do not require a running backend.
- Add one optional end-to-end smoke flow only after the MVP passes.

## 4. Target Repository Structure

```text
.
├── .cursor/
│   └── rules/
│       └── project.mdc
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── alembic/
│   ├── alembic.ini
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── src/
│   │   └── notes_app/
│   │       ├── api/
│   │       │   └── notes_routes.py
│   │       ├── repositories/
│   │       │   └── notes_repository.py
│   │       ├── services/
│   │       │   └── notes_service.py
│   │       ├── config.py
│   │       ├── database.py
│   │       ├── main.py
│   │       ├── models.py
│   │       └── schemas.py
│   └── tests/
│       ├── integration/
│       └── unit/
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── src/
│   │   ├── api/
│   │   │   └── notesApi.ts
│   │   ├── components/
│   │   ├── pages/
│   │   ├── test/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── vite.config.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── docker-compose.yml
├── README.md
├── CURSOR_ROADMAP.md
└── SPECS.md
```

## 5. Phase-by-Phase Plan

## Phase 0: Record Contracts and Initialize the Repository

### Goal

Create a stable project contract before generated code begins.

### Tasks

- Copy the locked decisions from Section 3 into Cursor's project rules.
- Run `git init` if this directory will be the repository root.
- Create `.gitignore`, `.env.example`, and the empty top-level directories.
- Create `.cursor/rules/project.mdc` with the working rules from Section 2.
- Add a minimal README containing scope, chosen stack, and current status.
- Do not install frameworks or implement application behavior yet.

### Acceptance criteria

- `SPECS.md` and this roadmap are tracked.
- Secret values and local build artifacts are ignored.
- `.env.example` contains variable names but no sensitive credentials.
- Cursor's project rule requires tests and phase-bounded changes.
- The documented decisions do not contradict each other.

### Suggested Cursor prompt

```text
Implement Phase 0 from CURSOR_ROADMAP.md only.
Read SPECS.md and CURSOR_ROADMAP.md first. Create the repository skeleton,
Cursor project rules, .gitignore, .env.example, and a minimal README. Do not
scaffold FastAPI or React yet. Report every created file and validation command.
```

## Phase 1: Bootstrap the Backend

### Goal

Start a typed FastAPI application with configuration and quality tooling.

### Tasks

- Create `backend/pyproject.toml`.
- Add runtime dependencies: FastAPI, Uvicorn, SQLAlchemy, psycopg, Pydantic
  Settings, and Alembic.
- Add development dependencies: Pytest, HTTPX, Ruff, Mypy, and coverage support.
- Configure a `src` package layout.
- Implement environment-based settings with `DATABASE_URL` and
  `CORS_ORIGINS`.
- Create the FastAPI application.
- Add `GET /health` returning a small JSON status response.
- Configure CORS from settings.
- Add one API smoke test.

### Verification

```bash
cd backend
python -m pip install -e ".[dev]"
ruff check .
mypy src
pytest
```

### Acceptance criteria

- Application imports without connecting to PostgreSQL at import time.
- `/health` returns `200`.
- Invalid or missing production configuration fails with a useful message.
- Ruff, Mypy, and Pytest pass.

## Phase 2: Add Persistence and Alembic

### Goal

Create the database layer and reproducible schema migration.

### Tasks

- Configure SQLAlchemy engine, session factory, declarative base, and request
  session dependency.
- Implement the `Note` model.
- Use an integer primary key and `VARCHAR(200)` title.
- Use timezone-aware timestamp columns.
- Configure Alembic to read `DATABASE_URL`.
- Generate and review the initial `notes` migration.
- Add tests that verify model defaults and migration behavior against
  PostgreSQL.

### Verification

```bash
cd backend
alembic upgrade head
alembic downgrade base
alembic upgrade head
pytest tests/integration
ruff check .
mypy src
```

### Acceptance criteria

- A clean database can migrate from zero to head.
- Downgrade and re-upgrade work.
- The table constraints match the API rules.
- No `create_all()` call is used as a substitute for migrations in production.

## Phase 3: Implement Backend CRUD Vertically

### Goal

Implement and test one complete API use case at a time.

### Recommended sequence

1. Create note.
2. List notes.
3. Get one note.
4. Update note.
5. Delete note.

For each endpoint:

- Add or update Pydantic schemas.
- Add repository behavior.
- Add service behavior.
- Add the route.
- Add unit tests.
- Add integration tests.
- Run the complete backend check before moving to the next endpoint.

### Required backend test matrix

| Behavior | Expected result |
|---|---|
| Create with valid title and content | `201`, persisted note |
| Create with empty title | `422` |
| Create with whitespace title | `422` |
| Create with title over 200 characters | `422` |
| Create without content | `422` |
| Create with empty content | accepted |
| List with no notes | `200`, empty array |
| List several notes | newest first |
| Get existing note | `200`, correct note |
| Get missing note | `404`, exact detail |
| Get invalid/non-positive ID | validation error |
| Update existing note | fields changed, `created_at` retained |
| Update note | `updated_at` advances |
| Update missing note | `404` |
| Delete existing note | `200`, exact message |
| Delete missing note | `404` |
| Get deleted note | `404` |

### Verification

```bash
cd backend
pytest --cov=notes_app --cov-report=term-missing
ruff check .
mypy src
```

### Acceptance criteria

- OpenAPI exposes all specified routes and schemas.
- API responses never expose SQLAlchemy implementation details.
- Sessions are closed after requests.
- Database errors do not leave sessions unusable.
- All rows are committed only through a clear transaction boundary.

### Suggested Cursor prompt for each endpoint

```text
Implement only the next endpoint in Phase 3 of CURSOR_ROADMAP.md.
Use the existing route/service/repository boundaries. Add unit and integration
tests for success, validation, and not-found behavior as applicable. Run all
backend checks. Do not implement later endpoints or frontend code.
```

## Phase 4: Containerize PostgreSQL and Backend

### Goal

Run the tested backend and persistent PostgreSQL through Docker Compose.

### Tasks

- Add a pinned PostgreSQL 16 service with a named data volume and healthcheck.
- Add a backend Dockerfile with a non-root runtime user.
- Add a backend entrypoint that runs Alembic before Uvicorn.
- Pass configuration through environment variables.
- Add backend healthcheck and Compose dependency on healthy PostgreSQL.
- Add `.dockerignore`.
- Do not include source-code bind mounts in the default demonstrator Compose
  file unless a separate development override is added.

### Verification

```bash
docker compose config
docker compose build backend
docker compose up -d database backend
docker compose ps
curl --fail http://localhost:8000/health
curl --fail http://localhost:8000/docs
docker compose logs --no-color backend
docker compose down
```

### Acceptance criteria

- A clean `docker compose up --build` applies migrations automatically.
- PostgreSQL data survives normal container recreation.
- Backend does not start accepting requests before the database is ready.
- Credentials are configurable and not hardcoded in application source.

## Phase 5: Bootstrap the Frontend

### Goal

Create a tested React shell with routing and API types.

### Tasks

- Scaffold Vite with React and TypeScript.
- Add React Router, Vitest, React Testing Library, `user-event`, and jsdom.
- Configure ESLint and Prettier.
- Add shared `Note`, create input, and update input TypeScript types.
- Create application routes and placeholder pages.
- Add a not-found route.
- Add a test setup file and router smoke tests.
- Establish a small global style baseline without adding a UI framework.

### Verification

```bash
cd frontend
npm ci
npm run lint
npm test -- --run
npm run build
```

### Acceptance criteria

- Every route renders its intended page shell.
- TypeScript builds without errors.
- Tests run in CI mode and terminate.
- No backend is required for route smoke tests.

## Phase 6: Implement the Typed API Client

### Goal

Provide one reliable frontend boundary for backend communication.

### Tasks

- Implement `listNotes`, `getNote`, `createNote`, `updateNote`, and
  `deleteNote`.
- Read `VITE_API_URL` through one configuration module.
- Check `response.ok` before parsing success responses.
- Parse FastAPI's `detail` where possible and provide a fallback error.
- Handle the DELETE response contract.
- Add tests for success, `404`, validation errors, malformed responses, and
  network failure.

### Acceptance criteria

- Components do not call `fetch` directly.
- API response types are explicit.
- Errors are represented consistently.
- API client tests cover all methods without a live backend.

## Phase 7: Build the Frontend Features Incrementally

### Goal

Complete the user-facing CRUD workflow one feature at a time.

### Step 7.1: List

- Fetch and display notes.
- Show title, content preview, and creation date.
- Add Open, Edit, and Delete actions.
- Show loading, empty, and error states.

### Step 7.2: Detail

- Load by route parameter.
- Show full content and timestamps.
- Handle invalid and missing IDs.
- Add Edit, Delete, and Back actions.

### Step 7.3: Create

- Build the shared `NoteForm`.
- Validate required and whitespace-only title client-side.
- Enforce the 200-character title limit.
- Submit through the API client and navigate to detail.
- Keep server validation errors visible.

### Step 7.4: Edit

- Load existing values.
- Reuse `NoteForm`.
- Prevent submit until the initial note has loaded.
- Navigate to detail after success.

### Step 7.5: Delete

- Require confirmation.
- Do nothing when confirmation is cancelled.
- Disable repeated actions while deleting.
- Return to or refresh the list after success.
- Display delete failures without losing the current view.

### Required frontend test matrix

| Behavior | Test |
|---|---|
| Loading notes | loading indicator appears |
| Empty list | empty-state message appears |
| Successful list | note data and actions appear |
| API list failure | accessible error appears |
| Open/Edit actions | correct route is used |
| Empty title | form blocks submission |
| Valid create | API called with exact payload |
| Successful create | navigation uses returned ID |
| Edit load | fields are prefilled |
| Successful edit | update API called |
| Delete cancel | delete API not called |
| Delete confirm | delete API called once |
| Missing detail | not-found state appears |

### Verification after every frontend step

```bash
cd frontend
npm run lint
npm test -- --run
npm run build
```

## Phase 8: Containerize and Integrate the Frontend

### Goal

Run the complete three-service application from one command.

### Tasks

- Add a multi-stage frontend Dockerfile.
- Build the Vite application in a Node stage.
- Serve the static build from an unprivileged or minimally privileged Nginx
  runtime stage.
- Add Nginx SPA fallback configuration for React Router.
- Set `VITE_API_URL=http://localhost:8000` as a Docker build argument.
- Publish container port `80` as host port `3000`.
- Add the frontend service to Compose.
- Confirm backend CORS allows the frontend origin.
- Test all CRUD actions manually through the browser.
- Test a clean database and a restarted environment.

### Verification

```bash
docker compose config
docker compose up --build -d
docker compose ps
curl --fail http://localhost:3000
curl --fail http://localhost:8000/health
docker compose logs --no-color
docker compose down
```

### Manual acceptance flow

1. Open the empty list.
2. Create a note.
3. See it in the list.
4. Open its detail.
5. Edit title and content.
6. Confirm the updated values and updated timestamp.
7. Cancel one delete attempt.
8. Confirm a second delete attempt.
9. Verify the note no longer exists.
10. Restart Compose and verify persisted notes remain when the volume is kept.

## Phase 9: Add CI and Repository Quality Gates

### Goal

Validate every push and pull request.

### Tasks

- Add a backend job with Python 3.12 and PostgreSQL 16.
- Run Alembic migrations before backend integration tests.
- Run Ruff, Mypy, and Pytest with coverage.
- Add a frontend job with the Node version committed in `.nvmrc` or
  `.node-version`.
- Use `npm ci`.
- Run lint, tests in non-watch mode, and production build.
- Add a Docker Compose configuration/build job if CI time permits.
- Pin official action versions.
- Add dependency caching only after the basic pipeline is reliable.

### Acceptance criteria

- CI starts on `push` and `pull_request`.
- Jobs fail on lint, type, test, migration, or build failure.
- Tests do not depend on execution order.
- The workflow uses a dedicated test database.
- The README's commands match CI exactly.

## Phase 10: Finish Documentation and Demonstration Readiness

### Goal

Make the repository reproducible for a new developer.

### README requirements

- Project purpose and screenshots only if available.
- Architecture and request flow.
- Technology choices.
- Prerequisites.
- `.env` setup.
- Docker quick start.
- Local backend and frontend development.
- Migration commands.
- Test, lint, type-check, and build commands.
- API endpoint table with status codes.
- Error contract.
- CI explanation.
- Contribution workflow.
- Known limitations.

### Final verification

Run from a clean checkout or equivalent clean environment:

```bash
docker compose up --build -d
curl --fail http://localhost:8000/health
curl --fail http://localhost:3000
docker compose down
cd backend && ruff check . && mypy src && pytest
cd ../frontend && npm ci && npm run lint && npm test -- --run && npm run build
```

The MVP is complete only after the automated checks and the manual CRUD flow
both pass.

## 6. Resolved Specification Decisions and Risks

## Resolved Decisions

The former gaps are now fixed requirements:

1. `POST /notes` returns `201`.
2. `PUT` is a complete replacement and requires `title` and `content`.
3. Titles are trimmed and whitespace-only titles are rejected.
4. Content is required in the payload but may be an empty string.
5. Lists use `created_at DESC, id DESC`.
6. Pagination is deliberately outside the MVP and documented as a limitation.
7. Server-generated timestamps are timezone-aware UTC values.
8. Alembic is the only schema initialization mechanism.
9. Frontend routes are fixed in Section 3.4.
10. Browser API calls use `http://localhost:8000`.
11. The frontend is built with Vite and served by Nginx on host port `3000`.
12. CORS uses configurable exact origins.
13. Integration tests use an isolated PostgreSQL test database and migrations.
14. Loading, empty, validation, not-found, and network errors have explicit UI.
15. Pending actions are disabled to prevent duplicate requests.
16. Accessibility requirements include labels, keyboard operation, visible
    focus, semantic HTML, and accessible status messages.
17. The UI is responsive from 320 px and intentionally uses no design system.
18. Current evergreen Chrome, Firefox, Safari, and Edge are supported.
19. Authentication is excluded, making the MVP a local demonstrator only.
20. Production operations and security controls require a later specification.

## Risks Cursor Must Avoid

- Generating the entire application in one pass.
- Mixing Pydantic schemas and SQLAlchemy models in API responses.
- Creating database tables automatically instead of applying migrations.
- Using SQLite for integration tests while production uses PostgreSQL.
- Hardcoding credentials or API URLs in source code.
- Calling Docker service names from browser-side JavaScript.
- Treating a container start order as database readiness.
- Returning stale SQLAlchemy objects without refresh/commit handling.
- Comparing timestamps with unreliable sleep-based tests when a controlled
  clock or robust comparison can be used.
- Leaving Vitest in watch mode in CI.
- Adding Redux, React Query, a component framework, or async SQLAlchemy without
  a concrete requirement.
- Declaring success when tests, lint, type checks, or builds were not run.

## 7. Optional Post-MVP Roadmap

Only start these after the Definition of Done is met:

1. Add pagination and search.
2. Add authentication and user ownership.
3. Add tags.
4. Add Markdown preview with explicit sanitization.
5. Add Playwright end-to-end tests.
6. Add a production reverse proxy and same-origin API routing.
7. Add structured logs, metrics, and error tracking.
8. Add backup and restore documentation.
9. Add deployment configuration.

Each optional feature needs its own specification, migration plan, tests, and
acceptance criteria before Cursor implements it.
