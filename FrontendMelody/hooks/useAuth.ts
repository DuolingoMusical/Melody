"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useAuthStore, AuthUser } from "../store/useAuthStore";
import { apiFetch } from "../lib/api";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

export type User = AuthUser;

export function useAuth() {
  const { user, setUser, isLoading, setLoading, logout: storeLogout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (!token) { 
      setLoading(false); 
      return; 
    }
    if (!user) {
      setLoading(true);
      apiFetch("/auth/me/")
        .then(r => { if (!r.ok) throw new Error(); return r.json(); })
        .then(d => {
          setUser(d);
        })
        .catch(() => { 
          Cookies.remove("access_token"); 
          Cookies.remove("refresh_token"); 
          storeLogout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user, setUser, setLoading, storeLogout]);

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
    storeLogout();
    router.push("/login");
    toast.success("Sesión cerrada");
  };

  const isAdmin = user?.role === "admin";
  const isPremium = !!user?.is_premium;
  const avatarInitial = user ? user.name.charAt(0).toUpperCase() : "?";

  return { user, loading: isLoading, login, logout, setUser, isAdmin, isPremium, avatarInitial };
}
