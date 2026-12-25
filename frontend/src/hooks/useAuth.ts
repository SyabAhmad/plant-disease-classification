import { useCallback, useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
};

const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;
const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH === "true";
const demoUser: User = {
  id: 1,
  name: "Demo User",
  email: demoEmail ?? "",
  role: "user",
  createdAt: new Date().toISOString(),
};
const demoSessionKey = "leafsense-demo-session";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    if (demoAuthEnabled) {
      setUser(localStorage.getItem(demoSessionKey) === "active" ? demoUser : null);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setUser(null);
      } else {
        setUser(data.user);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      if (demoAuthEnabled) {
        if (email.trim().toLowerCase() !== demoEmail?.trim().toLowerCase() || password !== demoPassword) {
          throw new Error("Invalid demo email or password.");
        }
        localStorage.setItem(demoSessionKey, "active");
        setUser(demoUser);
        return { user: demoUser };
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email, password}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      setUser(data.user);
      return data;
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name, email, password}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      setUser(data.user);
      return data;
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    if (demoAuthEnabled) {
      localStorage.removeItem(demoSessionKey);
      setUser(null);
      return;
    }

    try {
      await fetch("/api/auth/logout", {method: "POST"});
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return { user, loading, login, register, logout, checkAuth };
};