from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy.orm import Session

from notes_app.database import get_db
from notes_app.schemas import DeleteNoteResponse, NoteCreate, NoteResponse, NoteUpdate
from notes_app.services.notes_service import NoteNotFoundError, NotesService

router = APIRouter(prefix="/notes", tags=["notes"])


def get_notes_service(db: Annotated[Session, Depends(get_db)]) -> NotesService:
    return NotesService(db)


@router.post("", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(
    payload: NoteCreate,
    service: Annotated[NotesService, Depends(get_notes_service)],
) -> NoteResponse:
    note = service.create_note(payload)
    return NoteResponse.model_validate(note)


@router.get("", response_model=list[NoteResponse])
def list_notes(
    service: Annotated[NotesService, Depends(get_notes_service)],
) -> list[NoteResponse]:
    notes = service.list_notes()
    return [NoteResponse.model_validate(note) for note in notes]


@router.get("/{note_id}", response_model=NoteResponse)
def get_note(
    note_id: Annotated[int, Path(gt=0)],
    service: Annotated[NotesService, Depends(get_notes_service)],
) -> NoteResponse:
    try:
        note = service.get_note(note_id)
    except NoteNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found") from exc
    return NoteResponse.model_validate(note)


@router.put("/{note_id}", response_model=NoteResponse)
def update_note(
    note_id: Annotated[int, Path(gt=0)],
    payload: NoteUpdate,
    service: Annotated[NotesService, Depends(get_notes_service)],
) -> NoteResponse:
    try:
        note = service.update_note(note_id, payload)
    except NoteNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found") from exc
    return NoteResponse.model_validate(note)


@router.delete("/{note_id}", response_model=DeleteNoteResponse)
def delete_note(
    note_id: Annotated[int, Path(gt=0)],
    service: Annotated[NotesService, Depends(get_notes_service)],
) -> DeleteNoteResponse:
    try:
        service.delete_note(note_id)
    except NoteNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found") from exc
    return DeleteNoteResponse(message="Note deleted successfully")
