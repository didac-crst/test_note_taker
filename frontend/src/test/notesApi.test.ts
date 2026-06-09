import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as notesApi from "../api/notesApi";

describe("notesApi", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates a note", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        title: "Test",
        content: "Body",
        created_at: "2026-06-08T10:00:00Z",
        updated_at: "2026-06-08T10:00:00Z",
      }),
    } as Response);

    const note = await notesApi.createNote({ title: "Test", content: "Body" });
    expect(note.id).toBe(1);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/notes$/),
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test", content: "Body" }),
      }),
    );
  });

  it("throws ApiError on 404", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ detail: "Note not found" }),
    } as Response);

    await expect(notesApi.getNote(999)).rejects.toMatchObject({
      message: "Note not found",
      status: 404,
    });
  });

  it("handles network failures", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("offline"));

    await expect(notesApi.listNotes()).rejects.toMatchObject({
      message: "Network error while contacting the API",
    });
  });
});
