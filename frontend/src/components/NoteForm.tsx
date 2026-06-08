import { FormEvent, useState } from "react";
import type { NoteCreateInput, NoteUpdateInput } from "../api/notesApi";

interface NoteFormProps {
  initialValues?: NoteCreateInput;
  submitLabel: string;
  onSubmit: (values: NoteCreateInput | NoteUpdateInput) => Promise<void>;
  onCancel: () => void;
  serverError?: string | null;
}

export default function NoteForm({
  initialValues = { title: "", content: "" },
  submitLabel,
  onSubmit,
  onCancel,
  serverError,
}: NoteFormProps) {
  const [title, setTitle] = useState(initialValues.title);
  const [content, setContent] = useState(initialValues.content);
  const [clientError, setClientError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setClientError("Title is required.");
      return;
    }
    if (trimmedTitle.length > 200) {
      setClientError("Title must be 200 characters or fewer.");
      return;
    }

    setClientError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({ title: trimmedTitle, content });
    } finally {
      setIsSubmitting(false);
    }
  }

  const errorMessage = clientError ?? serverError;

  return (
    <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
      {errorMessage ? (
        <div className="error-message" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <div className="form-field">
        <label htmlFor="note-title">Title</label>
        <input
          id="note-title"
          name="title"
          value={title}
          maxLength={200}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="note-content">Content</label>
        <textarea
          id="note-content"
          name="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
        />
      </div>

      <div className="actions">
        <button type="submit" className="primary" disabled={isSubmitting}>
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}
