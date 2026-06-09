export interface Note {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface NoteCreateInput {
  title: string;
  content: string;
}

export interface NoteUpdateInput {
  title: string;
  content: string;
}

export interface DeleteNoteResponse {
  message: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string | Array<{ msg: string }> };
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      return data.detail.map((item) => item.msg).join(", ");
    }
  } catch {
    // Fall through to generic message.
  }
  return `Request failed with status ${response.status}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiError("Network error while contacting the API", 0);
  }

  if (!response.ok) {
    throw new ApiError(await parseError(response), response.status);
  }

  return (await response.json()) as T;
}

export async function listNotes(): Promise<Note[]> {
  return request<Note[]>("/notes");
}

export async function getNote(noteId: number): Promise<Note> {
  return request<Note>(`/notes/${noteId}`);
}

export async function createNote(input: NoteCreateInput): Promise<Note> {
  return request<Note>("/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function updateNote(noteId: number, input: NoteUpdateInput): Promise<Note> {
  return request<Note>(`/notes/${noteId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function deleteNote(noteId: number): Promise<DeleteNoteResponse> {
  return request<DeleteNoteResponse>(`/notes/${noteId}`, {
    method: "DELETE",
  });
}
