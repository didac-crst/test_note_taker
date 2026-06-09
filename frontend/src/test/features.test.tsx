import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NoteForm from "../components/NoteForm";
import NoteList from "../components/NoteList";
import * as notesApi from "../api/notesApi";

vi.mock("../api/notesApi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/notesApi")>();
  return {
    ...actual,
    listNotes: vi.fn(),
    deleteNote: vi.fn(),
  };
});

describe("NoteList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows a loading indicator while fetching notes", () => {
    vi.mocked(notesApi.listNotes).mockReturnValue(new Promise(() => undefined));

    render(
      <MemoryRouter>
        <NoteList />
      </MemoryRouter>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Loading notes...");
  });

  it("shows an empty state when there are no notes", async () => {
    vi.mocked(notesApi.listNotes).mockResolvedValue([]);

    render(
      <MemoryRouter>
        <NoteList />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/No notes yet/i)).toBeInTheDocument();
  });

  it("renders notes and action buttons", async () => {
    vi.mocked(notesApi.listNotes).mockResolvedValue([
      {
        id: 1,
        title: "First note",
        content: "Body",
        created_at: "2026-06-08T10:00:00Z",
        updated_at: "2026-06-08T10:00:00Z",
      },
    ]);

    render(
      <MemoryRouter>
        <NoteList />
      </MemoryRouter>,
    );

    expect(await screen.findByText("First note")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    vi.mocked(notesApi.listNotes).mockRejectedValue(new notesApi.ApiError("Boom", 500));

    render(
      <MemoryRouter>
        <NoteList />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Boom");
  });
});

describe("NoteForm", () => {
  it("blocks submission when the title is whitespace only", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <NoteForm submitLabel="Save" onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    await user.type(screen.getByLabelText("Title"), "   ");
    await user.type(screen.getByLabelText("Content"), "Body");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent("Title is required.");
  });

  it("submits valid values", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <NoteForm submitLabel="Save" onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    await user.type(screen.getByLabelText("Title"), "My note");
    await user.type(screen.getByLabelText("Content"), "Content body");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ title: "My note", content: "Content body" });
    });
  });

  it("submits an empty content value", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <NoteForm submitLabel="Save" onSubmit={onSubmit} onCancel={vi.fn()} />,
    );

    await user.type(screen.getByLabelText("Title"), "Empty content");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ title: "Empty content", content: "" });
    });
  });
});

describe("Delete confirmation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not call delete when confirmation is cancelled", async () => {
    vi.mocked(notesApi.listNotes).mockResolvedValue([
      {
        id: 1,
        title: "Delete me",
        content: "Body",
        created_at: "2026-06-08T10:00:00Z",
        updated_at: "2026-06-08T10:00:00Z",
      },
    ]);
    vi.spyOn(window, "confirm").mockReturnValue(false);

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <NoteList />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(notesApi.deleteNote).not.toHaveBeenCalled();
  });

  it("calls delete once when confirmation is accepted", async () => {
    vi.mocked(notesApi.listNotes)
      .mockResolvedValueOnce([
        {
          id: 1,
          title: "Delete me",
          content: "Body",
          created_at: "2026-06-08T10:00:00Z",
          updated_at: "2026-06-08T10:00:00Z",
        },
      ])
      .mockResolvedValueOnce([]);
    vi.mocked(notesApi.deleteNote).mockResolvedValue({ message: "Note deleted successfully" });
    vi.spyOn(window, "confirm").mockReturnValue(true);

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <NoteList />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(notesApi.deleteNote).toHaveBeenCalledTimes(1);
      expect(notesApi.deleteNote).toHaveBeenCalledWith(1);
    });
  });
});
