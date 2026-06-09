from sqlalchemy.orm import Session

from notes_app.models import Note
from notes_app.repositories.notes_repository import NotesRepository
from notes_app.schemas import NoteCreate, NoteUpdate


class NoteNotFoundError(Exception):
    pass


class NotesService:
    def __init__(self, db: Session) -> None:
        self._repository = NotesRepository(db)

    def create_note(self, payload: NoteCreate) -> Note:
        return self._repository.create(title=payload.title, content=payload.content)

    def list_notes(self) -> list[Note]:
        return self._repository.list_all()

    def get_note(self, note_id: int) -> Note:
        note = self._repository.get_by_id(note_id)
        if note is None:
            raise NoteNotFoundError
        return note

    def update_note(self, note_id: int, payload: NoteUpdate) -> Note:
        note = self._repository.get_by_id(note_id)
        if note is None:
            raise NoteNotFoundError
        return self._repository.update(note, title=payload.title, content=payload.content)

    def delete_note(self, note_id: int) -> None:
        note = self._repository.get_by_id(note_id)
        if note is None:
            raise NoteNotFoundError
        self._repository.delete(note)
