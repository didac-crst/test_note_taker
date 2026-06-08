import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError, deleteNote, getNote, type Note } from "../api/notesApi";
import { formatDate } from "../utils/formatDate";

export default function NoteDetail() {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const parsedId = Number(noteId);
  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setError("Invalid note identifier.");
      setIsLoading(false);
      return;
    }

    async function loadNote() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getNote(parsedId);
        setNote(data);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setError("Note not found.");
        } else {
          const message = err instanceof ApiError ? err.message : "Failed to load note.";
          setError(message);
        }
      } finally {
        setIsLoading(false);
      }
    }

    void loadNote();
  }, [parsedId]);

  async function handleDelete() {
    if (!note) {
      return;
    }
    const confirmed = window.confirm(`Delete "${note.title}"?`);
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError(null);
    try {
      await deleteNote(note.id);
      navigate("/");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to delete note.";
      setError(message);
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <p className="status-message" role="status">Loading note...</p>;
  }

  if (error || !note) {
    return (
      <section>
        <div className="error-message" role="alert">
          {error ?? "Note not found."}
        </div>
        <Link to="/">Back to list</Link>
      </section>
    );
  }

  return (
    <article className="card">
      <h2>{note.title}</h2>
      <p className="meta">
        Created {formatDate(note.created_at)} · Updated {formatDate(note.updated_at)}
      </p>
      <p className="note-content">{note.content}</p>
      {error ? (
        <div className="error-message" role="alert">
          {error}
        </div>
      ) : null}
      <div className="actions">
        <Link to={`/notes/${note.id}/edit`}>Edit</Link>
        <button type="button" className="danger" disabled={isDeleting} onClick={() => void handleDelete()}>
          Delete
        </button>
        <Link to="/">Back</Link>
      </div>
    </article>
  );
}
