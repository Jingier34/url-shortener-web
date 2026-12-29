// Shapes of the data returned by the url-shortener backend
export interface Link {
  short_code: string;
  original_url: string;
  created_at: string;
  clicks: number;
  expires_at: string | null;
}

export interface LinkStats extends Link {
  // Click counts keyed by date (YYYY-MM-DD)
  daily_clicks: Record<string, number>;
}

export interface CreatedLink {
  short_code: string;
  short_url: string;
  expires_at: string | null;
}

export interface CreateLinkInput {
  url: string;
  customCode?: string;
  expiresInDays?: number;
}

// "/api" goes through the Vite development proxy; set VITE_API_BASE to call a deployed backend directly
const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";
// Short links redirect through the backend directly, not through the frontend
export const SHORT_LINK_BASE = import.meta.env.VITE_SHORT_LINK_BASE ?? "http://127.0.0.1:8000";

// An error that carries the message the backend returned in its "detail" field
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      }
    } catch {
      // The error response was not JSON, so keep the generic message
    }
    throw new ApiError(response.status, message);
  }
  return response.json() as Promise<T>;
}

export function fetchLinks(): Promise<Link[]> {
  return request<Link[]>("/links");
}

export function fetchStats(code: string): Promise<LinkStats> {
  return request<LinkStats>(`/stats/${encodeURIComponent(code)}`);
}

export function createLink(input: CreateLinkInput): Promise<CreatedLink> {
  const body: Record<string, string | number> = { url: input.url };
  if (input.customCode) {
    body.custom_code = input.customCode;
  }
  if (input.expiresInDays !== undefined) {
    body.expires_in_days = input.expiresInDays;
  }
  return request<CreatedLink>("/shorten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function deleteLink(code: string): Promise<void> {
  await request<{ message: string }>(`/${encodeURIComponent(code)}`, { method: "DELETE" });
}