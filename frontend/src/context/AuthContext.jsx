import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from "../services/authService";

const TOKEN_STORAGE_KEY = "validia_token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(true);

  const persistToken = useCallback((nextToken) => {
    if (!nextToken) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken(null);
      return;
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
  }, []);

  const logout = useCallback(() => {
    persistToken(null);
    setUser(null);
  }, [persistToken]);

  const hydrateCurrentUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!storedToken) {
      setLoading(false);
      return;
    }

    persistToken(storedToken);

    try {
      const response = await getCurrentUser();
      setUser(response?.user || null);
    } catch (_error) {
      persistToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [persistToken]);

  useEffect(() => {
    hydrateCurrentUser();
  }, [hydrateCurrentUser]);

  const login = useCallback(async (email, password) => {
    const response = await loginUser(email, password);
    const nextToken = response?.token;
    const nextUser = response?.user;

    if (!nextToken || !nextUser) {
      throw new Error("Réponse de connexion invalide");
    }

    persistToken(nextToken);
    setUser(nextUser);

    return nextUser;
  }, [persistToken]);

  const register = useCallback(async (nom, prenom, email, password) => {
    const response = await registerUser(nom, prenom, email, password);
    const nextToken = response?.token;
    const nextUser = response?.user;

    if (!nextToken || !nextUser) {
      throw new Error("Réponse d'inscription invalide");
    }

    persistToken(nextToken);
    setUser(nextUser);

    return nextUser;
  }, [persistToken]);

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
    login,
    register,
    logout,
  }), [user, token, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé dans AuthProvider");
  }

  return context;
}
