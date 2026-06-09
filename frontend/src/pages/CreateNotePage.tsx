import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NoteForm from "../components/NoteForm";
import { ApiError, createNote } from "../api/notesApi";

export default function CreateNotePage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(values: { title: string; content: string }) {
    setServerError(null);
    try {
      const note = await createNote(values);
      navigate(`/notes/${note.id}`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to create note.";
      setServerError(message);
    }
  }

  return (
    <section>
      <h2>Create note</h2>
      <NoteForm
        submitLabel="Save"
        onSubmit={handleSubmit}
        onCancel={() => navigate("/")}
        serverError={serverError}
      />
    </section>
  );
}
