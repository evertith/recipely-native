import { useAuth } from "./useAuth";

// Change this to your backend URL
const API_URL = "http://localhost:5316";

export function useApi() {
  const { token, logout } = useAuth();

  async function apiFetch(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...options.headers };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (res.status === 401) {
      logout();
      throw new Error("Session expired");
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  return { apiFetch };
}
