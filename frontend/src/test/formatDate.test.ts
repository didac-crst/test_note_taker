import { describe, expect, it } from "vitest";
import { formatDate } from "../utils/formatDate";

describe("formatDate", () => {
  it("returns a safe fallback for invalid timestamps", () => {
    expect(formatDate("not-a-date")).toBe("Invalid date");
  });
});
