import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./api";

describe("apiFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses JSON responses and includes credentials", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiFetch<{ ok: boolean }>("/api/health");
    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/health",
      expect.objectContaining({ credentials: "include" })
    );
  });

  it("marks network failures and non-JSON HTML responses as unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
    );

    await expect(apiFetch("/api/auth/me")).rejects.toMatchObject({
      isUnavailable: true,
      code: "API_UNAVAILABLE",
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<!doctype html><html></html>", {
          status: 200,
          headers: { "content-type": "text/html" },
        })
      )
    );

    await expect(apiFetch("/api/auth/me")).rejects.toMatchObject({
      isUnavailable: true,
      code: "API_UNAVAILABLE",
    });
  });

  it("distinguishes non-JSON 500 server crashes from unavailable API fallbacks", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response("<html>500 Error</html>", {
            status: 500,
            headers: { "content-type": "text/html" },
          })
        )
        .mockResolvedValueOnce(
          new Response("<html>Bad Gateway</html>", {
            status: 502,
            headers: { "content-type": "text/html" },
          })
        )
    );

    await expect(apiFetch("/api/projects")).rejects.toMatchObject({
      status: 500,
      isUnavailable: false,
      code: "HTTP_ERROR",
    });

    await expect(apiFetch("/api/projects")).rejects.toMatchObject({
      status: 502,
      isUnavailable: true,
      code: "API_UNAVAILABLE",
    });
  });

  it("throws structured ApiError for 4xx JSON error payloads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: "Invalid credentials",
            code: "INVALID_CREDENTIALS",
          }),
          {
            status: 401,
            headers: { "content-type": "application/json" },
          }
        )
      )
    );

    try {
      await apiFetch("/api/auth/login", { method: "POST", body: "{}" });
      expect.fail("Expected ApiError");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      const apiErr = err as ApiError;
      expect(apiErr.status).toBe(401);
      expect(apiErr.code).toBe("INVALID_CREDENTIALS");
      expect(apiErr.isUnavailable).toBe(false);
    }
  });
});
