import React from "react";
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(
    () => sessionStorage.getItem("finditAccessToken")
  );
  const [loading, setLoading] = useState(true);

  function saveSession(data) {
    setUser(data.user);
    setAccessToken(data.accessToken);
    sessionStorage.setItem("finditAccessToken", data.accessToken);
  }

  async function login(email, password) {
    const data = await api("/auth/login", {
      method: "POST",
      body: { email, password }
    });
    saveSession(data);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api("/auth/register", {
      method: "POST",
      body: { name, email, password }
    });
    saveSession(data);
    return data.user;
  }

  async function logout() {
    try {
      await api("/auth/logout", {
        method: "POST",
        token: accessToken
      });
    } finally {
      setUser(null);
      setAccessToken(null);
      sessionStorage.removeItem("finditAccessToken");
    }
  }

  async function refreshSession() {
    const data = await api("/auth/refresh", { method: "POST" });
    saveSession(data);
    return data;
  }

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        let token = sessionStorage.getItem("finditAccessToken");

        if (!token) {
          const data = await api("/auth/refresh", { method: "POST" });
          if (!active) return;
          saveSession(data);
          token = data.accessToken;
        }

        const data = await api("/auth/me", { token });
        if (active) setUser(data.user);
      } catch {
        if (active) {
          setUser(null);
          setAccessToken(null);
          sessionStorage.removeItem("finditAccessToken");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const value = {
    user,
    accessToken,
    loading,
    login,
    register,
    logout,
    refreshSession,
    setUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}


