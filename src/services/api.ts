const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

/** Structured error thrown by apiFetch for HTTP or network/API unavailability. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly isUnavailable: boolean;

  constructor(
    status: number,
    message: string,
    code = "API_ERROR",
    isUnavailable = false
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.isUnavailable = isUnavailable;
  }
}

export function resolveApiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}

/** Sends a JSON request with credentials included and strict JSON error handling. */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(path), {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to reach the BuildWise API server.",
      "API_UNAVAILABLE",
      true
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    const looksUnavailable =
      response.ok || response.status === 404 || response.status >= 502;
    throw new ApiError(
      response.status,
      looksUnavailable
        ? "BuildWise API endpoint is not configured or unavailable."
        : `Server returned an unexpected response (${response.status}).`,
      looksUnavailable ? "API_UNAVAILABLE" : "HTTP_ERROR",
      looksUnavailable
    );
  }

  const payload = (await response.json()) as {
    error?: string;
    code?: string;
  } & T;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload.error ?? `Request failed (${response.status})`,
      payload.code ?? "HTTP_ERROR",
      response.status >= 502
    );
  }

  return payload;
}
