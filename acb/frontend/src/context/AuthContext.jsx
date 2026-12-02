import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken } from "@/lib/api";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api.get("/auth/me").then(setUser).catch(() => localStorage.removeItem("acb_token")).finally(() => setLoading(false));
  }, []);

  const finish = (res) => { localStorage.setItem("acb_token", res.token); setUser(res.user); return res.user; };
  const login = async (payload) => finish(await api.post("/auth/login", payload));
  const register = async (payload) => finish(await api.post("/auth/register", payload));
  const logout = () => { localStorage.removeItem("acb_token"); setUser(null); };

  return <AuthCtx.Provider value={{ user, loading, login, register, logout }}>{children}</AuthCtx.Provider>;
}
