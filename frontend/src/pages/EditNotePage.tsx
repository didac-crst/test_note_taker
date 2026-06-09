import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NoteForm from "../components/NoteForm";
import { ApiError, getNote, updateNote } from "../api/notesApi";

export default function EditNotePage() {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const parsedId = Number(noteId);
  const [initialValues, setInitialValues] = useState<{ title: string; content: string } | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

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
        const note = await getNote(parsedId);
        setInitialValues({ title: note.title, content: note.content });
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

  async function handleSubmit(values: { title: string; content: string }) {
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return;
    }
    setServerError(null);
    try {
      const note = await updateNote(parsedId, values);
      navigate(`/notes/${note.id}`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to update note.";
      setServerError(message);
    }
  }

  if (isLoading) {
    return <p className="status-message" role="status">Loading note...</p>;
  }

  if (error || !initialValues) {
    return (
      <section>
        <div className="error-message" role="alert">
          {error ?? "Note not found."}
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2>Edit note</h2>
      <NoteForm
        initialValues={initialValues}
        submitLabel="Save"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/notes/${parsedId}`)}
        serverError={serverError}
      />
    </section>
  );
}
