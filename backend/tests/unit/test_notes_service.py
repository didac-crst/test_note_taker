from unittest.mock import MagicMock

import pytest

from notes_app.models import Note
from notes_app.repositories.notes_repository import NotesRepository
from notes_app.schemas import NoteCreate, NoteUpdate
from notes_app.services.notes_service import NoteNotFoundError, NotesService


@pytest.fixture
def mock_db() -> MagicMock:
    return MagicMock()


@pytest.fixture
def service(mock_db: MagicMock) -> NotesService:
    return NotesService(mock_db)


def test_create_note_valid(service: NotesService, mock_db: MagicMock) -> None:
    note = Note(id=1, title="Test", content="Body")
    service._repository.create = MagicMock(return_value=note)  # type: ignore[method-assign]

    result = service.create_note(NoteCreate(title="Test", content="Body"))

    assert result.title == "Test"
    service._repository.create.assert_called_once_with(title="Test", content="Body")


def test_create_note_rejects_whitespace_title() -> None:
    with pytest.raises(ValueError):
        NoteCreate(title="   ", content="Body")


def test_list_notes(service: NotesService) -> None:
    notes = [
        Note(id=1, title="First", content="One"),
        Note(id=2, title="Second", content="Two"),
    ]
    service._repository.list_all = MagicMock(return_value=notes)  # type: ignore[method-assign]

    result = service.list_notes()

    assert len(result) == 2
    assert result[0].title == "First"
    service._repository.list_all.assert_called_once_with()


def test_get_note_not_found(service: NotesService, mock_db: MagicMock) -> None:
    service._repository.get_by_id = MagicMock(return_value=None)  # type: ignore[method-assign]

    with pytest.raises(NoteNotFoundError):
        service.get_note(999)


def test_update_note_success(service: NotesService) -> None:
    note = Note(id=1, title="Old", content="Old content")
    updated = Note(id=1, title="New", content="New content")
    service._repository.get_by_id = MagicMock(return_value=note)  # type: ignore[method-assign]
    service._repository.update = MagicMock(return_value=updated)  # type: ignore[method-assign]

    result = service.update_note(1, NoteUpdate(title="New", content="New content"))

    assert result.title == "New"
    service._repository.update.assert_called_once_with(note, title="New", content="New content")


def test_update_note_not_found(service: NotesService) -> None:
    service._repository.get_by_id = MagicMock(return_value=None)  # type: ignore[method-assign]

    with pytest.raises(NoteNotFoundError):
        service.update_note(999, NoteUpdate(title="New", content="New content"))


def test_delete_note_success(service: NotesService) -> None:
    note = Note(id=1, title="Test", content="Body")
    service._repository.get_by_id = MagicMock(return_value=note)  # type: ignore[method-assign]
    service._repository.delete = MagicMock()  # type: ignore[method-assign]

    service.delete_note(1)

    service._repository.delete.assert_called_once_with(note)


def test_delete_note_not_found(service: NotesService) -> None:
    service._repository.get_by_id = MagicMock(return_value=None)  # type: ignore[method-assign]

    with pytest.raises(NoteNotFoundError):
        service.delete_note(999)


def test_repository_create_commits(mock_db: MagicMock) -> None:
    repository = NotesRepository(mock_db)
    mock_db.add = MagicMock()
    mock_db.commit = MagicMock()
    mock_db.refresh = MagicMock()

    def add_side_effect(obj: Note) -> None:
        obj.id = 1

    mock_db.add.side_effect = add_side_effect

    result = repository.create("Test", "Body")

    mock_db.add.assert_called_once()
    mock_db.commit.assert_called_once()
    mock_db.refresh.assert_called_once()
    assert result.id == 1
