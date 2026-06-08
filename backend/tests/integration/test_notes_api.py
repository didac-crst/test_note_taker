import os
import subprocess
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

DATABASE_URL = os.environ["DATABASE_URL"]


@pytest.fixture(scope="session", autouse=True)
def apply_migrations() -> None:
    env = os.environ.copy()
    env["DATABASE_URL"] = DATABASE_URL
    backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    subprocess.run(["alembic", "upgrade", "head"], check=True, env=env, cwd=backend_dir)


@pytest.fixture(autouse=True)
def clean_notes(db_session: Session) -> Generator[None, None, None]:
    db_session.execute(text("TRUNCATE TABLE notes RESTART IDENTITY CASCADE"))
    db_session.commit()
    yield


def test_create_note_returns_created_note(client: TestClient) -> None:
    response = client.post(
        "/notes",
        json={"title": "Test note", "content": "This is a test note"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test note"
    assert data["content"] == "This is a test note"
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data


def test_create_note_empty_title_returns_422(client: TestClient) -> None:
    response = client.post("/notes", json={"title": "", "content": "Valid"})
    assert response.status_code == 422


def test_create_note_whitespace_title_returns_422(client: TestClient) -> None:
    response = client.post("/notes", json={"title": "   ", "content": "Valid"})
    assert response.status_code == 422


def test_create_note_title_over_200_chars_returns_422(client: TestClient) -> None:
    response = client.post(
        "/notes",
        json={"title": "a" * 201, "content": "Valid"},
    )
    assert response.status_code == 422


def test_create_note_without_content_returns_422(client: TestClient) -> None:
    response = client.post("/notes", json={"title": "Valid title"})
    assert response.status_code == 422


def test_create_note_empty_content_accepted(client: TestClient) -> None:
    response = client.post("/notes", json={"title": "Valid title", "content": ""})
    assert response.status_code == 201
    assert response.json()["content"] == ""


def test_create_note_trims_title(client: TestClient) -> None:
    response = client.post(
        "/notes",
        json={"title": "  Trimmed title  ", "content": "Body"},
    )
    assert response.status_code == 201
    assert response.json()["title"] == "Trimmed title"


def test_list_notes_empty(client: TestClient) -> None:
    response = client.get("/notes")
    assert response.status_code == 200
    assert response.json() == []


def test_list_notes_newest_first(client: TestClient) -> None:
    first = client.post("/notes", json={"title": "First", "content": "One"}).json()
    second = client.post("/notes", json={"title": "Second", "content": "Two"}).json()

    response = client.get("/notes")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["id"] == second["id"]
    assert data[1]["id"] == first["id"]


def test_get_existing_note(client: TestClient) -> None:
    created = client.post(
        "/notes",
        json={"title": "Detail", "content": "Full content"},
    ).json()

    response = client.get(f"/notes/{created['id']}")
    assert response.status_code == 200
    assert response.json() == created


def test_get_missing_note_returns_404(client: TestClient) -> None:
    response = client.get("/notes/999")
    assert response.status_code == 404
    assert response.json() == {"detail": "Note not found"}


def test_get_invalid_id_returns_validation_error(client: TestClient) -> None:
    response = client.get("/notes/0")
    assert response.status_code == 422


def test_update_existing_note(client: TestClient) -> None:
    created = client.post(
        "/notes",
        json={"title": "Original", "content": "Original content"},
    ).json()

    response = client.put(
        f"/notes/{created['id']}",
        json={"title": "Updated", "content": "Updated content"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated"
    assert data["content"] == "Updated content"
    assert data["created_at"] == created["created_at"]
    assert data["updated_at"] >= created["updated_at"]


def test_update_missing_note_returns_404(client: TestClient) -> None:
    response = client.put(
        "/notes/999",
        json={"title": "Updated", "content": "Updated content"},
    )
    assert response.status_code == 404
    assert response.json() == {"detail": "Note not found"}


def test_delete_existing_note(client: TestClient) -> None:
    created = client.post(
        "/notes",
        json={"title": "Delete me", "content": "Soon gone"},
    ).json()

    response = client.delete(f"/notes/{created['id']}")
    assert response.status_code == 200
    assert response.json() == {"message": "Note deleted successfully"}

    get_response = client.get(f"/notes/{created['id']}")
    assert get_response.status_code == 404


def test_delete_missing_note_returns_404(client: TestClient) -> None:
    response = client.delete("/notes/999")
    assert response.status_code == 404
    assert response.json() == {"detail": "Note not found"}


def test_model_defaults(db_session: Session) -> None:
    from notes_app.models import Note

    note = Note(title="Model test", content="Content")
    db_session.add(note)
    db_session.commit()
    db_session.refresh(note)

    assert note.id is not None
    assert note.created_at is not None
    assert note.updated_at is not None
