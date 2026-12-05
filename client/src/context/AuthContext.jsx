import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchMe, loginUser, registerUser } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("gp-token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetchMe();
      setUser(res.user);
    } catch {
      localStorage.removeItem("gp-token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    localStorage.setItem("gp-token", res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await registerUser(payload);
    localStorage.setItem("gp-token", res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem("gp-token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
