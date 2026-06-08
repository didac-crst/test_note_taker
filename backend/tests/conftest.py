import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+psycopg://notes_user:notes_password@localhost:5432/notes_test_db",
)
os.environ.setdefault("CORS_ORIGINS", '["http://localhost:3000"]')

from notes_app.database import get_engine, get_session_factory  # noqa: E402
from notes_app.main import app  # noqa: E402


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def db_session() -> Session:
    session = get_session_factory()()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture(autouse=True)
def _reset_engine_cache() -> None:
    get_engine.cache_clear()
    get_session_factory.cache_clear()
    yield
    get_engine.cache_clear()
    get_session_factory.cache_clear()
