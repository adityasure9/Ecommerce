import { mockApi } from "./demo/mockApi";

export const DEMO = import.meta.env.VITE_DEMO === "true";

// Small fetch wrapper: sends the session cookie and turns API errors into exceptions.
// In demo mode, requests go to an in-browser stand-in instead of the server.
export async function api(path, options = {}) {
  if (DEMO) return mockApi(path, options);

  const { method = "GET", body } = options;
  const res = await fetch(`/api${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

// Product image paths are stored as "/products/x.svg"; resolve them against
// the app's base so the build also works from a sub-folder.
export const asset = path => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
