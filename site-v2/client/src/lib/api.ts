/**
 * Client for the contact API. In development Vite proxies /api to the
 * Express server on :8787. In production either the server serves the
 * built site (same origin), or set VITE_API_URL to the API's address when
 * the frontend is hosted elsewhere (e.g. GitHub Pages).
 */
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot field; real people leave it empty. */
  company?: string;
}

export class ApiError extends Error {
  fields?: Record<string, string>;
  constructor(message: string, fields?: Record<string, string>) {
    super(message);
    this.fields = fields;
  }
}

/** VITE_PREVIEW=1: static hosting with no API (e.g. the GitHub Pages /new/ preview). */
const PREVIEW = import.meta.env.VITE_PREVIEW === "1";

export async function sendContact(payload: ContactPayload) {
  if (PREVIEW) {
    throw new ApiError("The contact form isn't connected yet, so email me at owolabidamilola2014@gmail.com instead.");
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection, or email me directly.");
  }
  const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
  if (!res.ok) {
    throw new ApiError(body.error ?? "The message wasn't sent. Try again in a minute.", body.fields);
  }
  return body;
}
