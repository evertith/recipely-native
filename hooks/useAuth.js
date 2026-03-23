import { useState, useEffect, createContext, useContext } from "react";
import * as SecureStore from "expo-secure-store";

const API_URL = "http://localhost:5316";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    SecureStore.getItemAsync("token").then((stored) => {
      if (stored) {
        setToken(stored);
        fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${stored}` },
        })
          .then((res) => (res.ok ? res.json() : Promise.reject()))
          .then(setUser)
          .catch(() => SecureStore.deleteItemAsync("token"))
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });
  }, []);

  async function login(email, password) {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await SecureStore.setItemAsync("token", data.token);
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    SecureStore.deleteItemAsync("token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    // Provide a no-op default for screens outside the provider
    return { user: null, token: null, loading: false, login: async () => {}, logout: () => {} };
  }
  return ctx;
}
