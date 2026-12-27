// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, createLink, fetchLinks } from "./api";

function mockFetch(status: number, body: string) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchLinks", () => {
  it("returns the links from the backend", async () => {
    const links = [
      {
        short_code: "abc123",
        original_url: "https://example.com",
        created_at: "2026-12-01T10:00:00",
        clicks: 2,
        expires_at: null,
      },
    ];
    const fetchMock = mockFetch(200, JSON.stringify(links));

    await expect(fetchLinks()).resolves.toEqual(links);
    expect(fetchMock).toHaveBeenCalledWith("/api/links", undefined);
  });
});

describe("createLink", () => {
  it("sends optional fields using the backend's field names", async () => {
    const fetchMock = mockFetch(
      200,
      JSON.stringify({ short_code: "my-code", short_url: "http://127.0.0.1:8000/my-code", expires_at: null }),
    );

    await createLink({ url: "https://example.com", customCode: "my-code", expiresInDays: 7 });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/shorten");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      url: "https://example.com",
      custom_code: "my-code",
      expires_in_days: 7,
    });
  });

  it("leaves out optional fields that were not given", async () => {
    const fetchMock = mockFetch(
      200,
      JSON.stringify({ short_code: "abc123", short_url: "http://127.0.0.1:8000/abc123", expires_at: null }),
    );

    await createLink({ url: "https://example.com" });

    const [, options] = fetchMock.mock.calls[0];
    expect(JSON.parse(options.body)).toEqual({ url: "https://example.com" });
  });
});

describe("error handling", () => {
  it("uses the message from the backend's detail field", async () => {
    mockFetch(409, JSON.stringify({ detail: "This code is already taken" }));

    const error = await createLink({ url: "https://example.com", customCode: "taken" }).catch((err: unknown) => err);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(409);
    expect((error as ApiError).message).toBe("This code is already taken");
  });

  it("falls back to a generic message when the error is not JSON", async () => {
    mockFetch(500, "Internal Server Error");

    await expect(fetchLinks()).rejects.toThrow("Request failed (HTTP 500)");
  });
});