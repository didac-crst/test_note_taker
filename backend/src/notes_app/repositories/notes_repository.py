from sqlalchemy import desc, func, select, update
from sqlalchemy.orm import Session

from notes_app.models import Note


class NotesRepository:
    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, title: str, content: str) -> Note:
        note = Note(title=title, content=content)
        self._db.add(note)
        self._db.commit()
        self._db.refresh(note)
        return note

    def list_all(self) -> list[Note]:
        stmt = select(Note).order_by(desc(Note.created_at), desc(Note.id))
        return list(self._db.scalars(stmt).all())

    def get_by_id(self, note_id: int) -> Note | None:
        return self._db.get(Note, note_id)

    def update(self, note: Note, title: str, content: str) -> Note:
        stmt = (
            update(Note)
            .where(Note.id == note.id)
            .values(title=title, content=content, updated_at=func.now())
            .returning(Note)
        )
        updated = self._db.scalars(stmt).one()
        self._db.commit()
        self._db.refresh(updated)
        return updated

    def delete(self, note: Note) -> None:
        self._db.delete(note)
        self._db.commit()
