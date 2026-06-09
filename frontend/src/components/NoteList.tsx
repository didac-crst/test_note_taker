import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError, deleteNote, listNotes, type Note } from "../api/notesApi";
import { formatDate } from "../utils/formatDate";

export default function NoteList() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listNotes();
      setNotes(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load notes.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  async function handleDelete(note: Note) {
    const confirmed = window.confirm(`Delete "${note.title}"?`);
    if (!confirmed) {
      return;
    }

    setDeletingId(note.id);
    setError(null);
    try {
      await deleteNote(note.id);
      await loadNotes();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to delete note.";
      setError(message);
    } finally {
      setDeletingId(null);
    }
  }

  if (isLoading) {
    return <p className="status-message" role="status">Loading notes...</p>;
  }

  return (
    <section aria-labelledby="notes-list-heading">
      <div className="actions" style={{ marginBottom: "1rem" }}>
        <Link to="/notes/new" className="button-link primary">
          Create note
        </Link>
      </div>

      {error ? (
        <div className="error-message" role="alert">
          {error}
        </div>
      ) : null}

      {notes.length === 0 ? (
        <div className="empty-state">
          <p>No notes yet. Create your first note to get started.</p>
        </div>
      ) : (
        <div>
          <h2 id="notes-list-heading" className="visually-hidden">
            Notes
          </h2>
          {notes.map((note) => (
            <article key={note.id} className="card">
              <h3>{note.title}</h3>
              <p className="note-preview">{note.content}</p>
              <p className="meta">Created {formatDate(note.created_at)}</p>
              <div className="actions">
                <button type="button" onClick={() => navigate(`/notes/${note.id}`)}>
                  Open
                </button>
                <button type="button" onClick={() => navigate(`/notes/${note.id}/edit`)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger"
                  disabled={deletingId === note.id}
                  onClick={() => void handleDelete(note)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
