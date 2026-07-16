import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "../api/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const { data } = await authService.me();
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    authService.getCsrf().finally(fetchMe);
  }, [fetchMe]);

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);
    setUser(data);
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const register = async (payload) => {
    const { data } = await authService.register(payload);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout, register, refresh: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
