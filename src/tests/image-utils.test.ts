import { describe, it, expect, jest, beforeAll, afterAll } from "@jest/globals";
import { processImageInput } from "../agents/utils.js";

const originalFetch = global.fetch;

describe("processImageInput", () => {
  beforeAll(() => {
    global.fetch = jest.fn() as any;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("should return remove for 'remove' input", async () => {
    const result = await processImageInput("remove");
    expect(result).toBe("remove");
  });

  it("should return remove for empty input", async () => {
    const result = await processImageInput("");
    expect(result).toBe("remove");
  });

  it("should return error for invalid URL", async () => {
    const result = await processImageInput("not-a-url");
    expect(result).toEqual({ error: "Invalid image URL provided." });
  });

  it("should return error for blacklisted mime type", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => Buffer.from("fake-image"),
      headers: {
        get: () => "image/svg+xml", // Blacklisted
      },
    });

    const result = await processImageInput("https://example.com/image.svg");
    expect(result).toEqual({
      error: "MIME type 'image/svg+xml' is not allowed. Supported types: image/jpeg, image/png, image/gif, image/webp.",
    });
  });

  it("should return image object for valid image", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => Buffer.from("fake-image"),
      headers: {
        get: () => "image/jpeg",
      },
    });

    const result = await processImageInput("https://example.com/image.jpg");
    expect(result).toEqual({
      imageUrl: "https://example.com/image.jpg",
      mimeType: "image/jpeg",
    });
  });

  it("should return error if fetch fails", async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    const result = await processImageInput("https://example.com/image.jpg");
    expect(result).toEqual({
      error: "Failed to process image: Network error",
    });
  });
});
