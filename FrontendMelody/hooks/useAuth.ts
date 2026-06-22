"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

// NOTA: este hook estaba huérfano — importaba "@/lib/api" (un archivo que
// nunca existió en el proyecto), así que cualquier intento de usarlo rompía
// el type-check de `next build` (aunque `next dev` no siempre lo nota porque
// nadie lo importaba). Lo reescribí usando fetch directo, igual que el resto
// de las páginas (login/dashboard/admin), para que sea seguro adoptarlo.

const API = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  instrument: string | null;
  instrument_name?: string | null;
  instrument_emoji?: string | null;
  level?: number;
  xp?: number;
  xp_next?: number;
  streak?: number;
  is_premium: boolean;
  [key: string]: any;
}

function authHeaders() {
  return { Authorization: `Bearer ${Cookies.get("access_token")}`, "Content-Type": "application/json" };
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (!token) { setLoading(false); return; }
    fetch(`${API}/auth/me/`, { headers: authHeaders() })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setUser)
      .catch(() => { Cookies.remove("access_token"); Cookies.remove("refresh_token"); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API}/auth/login/`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "No se pudo iniciar sesión");
    const cookieOpts = { path: "/", sameSite: "Strict" as const, secure: window.location.protocol === "https:" };
    Cookies.set("access_token", data.access, { ...cookieOpts, expires: 1 });
    Cookies.set("refresh_token", data.refresh, { ...cookieOpts, expires: 7 });
    setUser(data.user);
    toast.success(`¡Bienvenido, ${data.user.name.split(" ")[0]}! 🎵`);
    router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
    return data.user as User;
  };

  const logout = () => {
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
    setUser(null);
    router.push("/login");
    toast.success("Sesión cerrada");
  };

  // is_premium es la fuente de verdad (flag sobre el rol "user"); se deja
  // también el chequeo de role==="admin" por separado, sin mezclarlos.
  const isAdmin = user?.role === "admin";
  const isPremium = !!user?.is_premium;
  const avatarInitial = user ? user.name.charAt(0).toUpperCase() : "?";

  return { user, loading, login, logout, setUser, isAdmin, isPremium, avatarInitial };
}
