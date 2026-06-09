# Notes Demonstrator

A full-stack demonstrative notes manager built to showcase clean software development practices: specifications, layered architecture, automated tests, Docker, and CI.

## Purpose

This project lets you create, read, update, and delete personal notes through a React UI backed by a FastAPI REST API and PostgreSQL database. It is intended as a learning and AI-assisted development demonstrator, not a production service.

## Architecture

```text
Browser (localhost:3000)
    -> React + Vite frontend
    -> fetch API client (notesApi.ts)
    -> FastAPI backend (localhost:8000)
    -> SQLAlchemy repository layer
    -> PostgreSQL 16
```

Request flow:

1. The frontend reads `VITE_API_URL` at build time.
2. Components call the typed API client, never `fetch` directly.
3. FastAPI routes delegate to services, then repositories.
4. Alembic owns the database schema.

## Stack

| Layer | Technology |
|-------|------------|
| Backend | FastAPI, Python 3.12, SQLAlchemy 2.x, Alembic, Pydantic 2.x |
| Database | PostgreSQL 16 |
| Frontend | React 19, TypeScript, Vite, React Router |
| Tests | Pytest, Vitest, React Testing Library |
| Infrastructure | Docker Compose, GitHub Actions |

## Prerequisites

- Docker and Docker Compose
- Python 3.12+ for local backend development
- Node.js 22 for local frontend development

## Environment setup

```bash
cp .env.example .env
```

Important variables:

- `DATABASE_URL` — use the `postgresql+psycopg://` scheme for psycopg3
- `CORS_ORIGINS` — JSON array of allowed browser origins
- `VITE_API_URL` — browser-facing API URL, baked into the frontend build

## Docker quick start

```bash
docker compose up --build -d
```

Services:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs
- PostgreSQL: localhost:5432

Stop and keep data:

```bash
docker compose down
```

Remove persisted database data:

```bash
docker compose down -v
```

## Local development

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
export DATABASE_URL=postgresql+psycopg://notes_user:notes_password@localhost:5432/notes_db
export CORS_ORIGINS='["http://localhost:3000"]'
alembic upgrade head
uvicorn notes_app.main:app --reload
```

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

## Migrations

```bash
cd backend
alembic upgrade head
alembic downgrade base
alembic upgrade head
```

## Quality commands

### Backend

```bash
cd backend
ruff check .
mypy src
pytest --cov=notes_app --cov-report=term-missing
```

### Frontend

```bash
cd frontend
npm run lint
npm test -- --run
npm run build
```

## API endpoints

| Endpoint | Success | Response |
|----------|---------|----------|
| `GET /health` | 200 | `{"status":"ok"}` |
| `POST /notes` | 201 | Created note |
| `GET /notes` | 200 | All notes, newest first |
| `GET /notes/{note_id}` | 200 / 404 | One note |
| `PUT /notes/{note_id}` | 200 / 404 | Replaced note |
| `DELETE /notes/{note_id}` | 200 / 404 | `{"message":"Note deleted successfully"}` |

Validation errors return `422`. Missing notes return `404` with `{"detail":"Note not found"}`.

## CI

GitHub Actions runs on every push and pull request:

- Backend: Ruff, Mypy, Alembic migrations, Pytest with coverage
- Frontend: ESLint, Vitest (`--run`), production build
- Docker Compose configuration validation

## Known limitations

- No authentication or user ownership
- No pagination, search, tags, or Markdown
- `GET /notes` returns all notes
- Browser API calls must use `http://localhost:8000`, not Docker service hostnames
- MVP is for local demonstration only

## Documentation

- [SPECS.md](./SPECS.md) — full specification
- [CURSOR_ROADMAP.md](./CURSOR_ROADMAP.md) — phased implementation plan
