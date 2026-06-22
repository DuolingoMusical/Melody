/**
 * useAuthStore — Estado global de autenticación con Zustand.
 *
 * Centraliza el objeto `user` y las stats básicas que antes se
 * duplicaban con useState en cada página (dashboard, premium, etc.)
 * y provocaban llamadas redundantes a /auth/me/ en cada montaje.
 */
import { create } from "zustand";
import type { Stats } from "../app/dashboard/types";

// ── Types (espejo de types.ts del dashboard) ──────────────────────
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  instrument: number | null;
  instrument_name: string | null;
  instrument_emoji: string | null;
  level: number;
  xp: number;
  xp_next: number;
  streak: number;
  is_premium: boolean;
  initial_assessment_done: boolean;
  initial_level: string | null;
  avatar_initial: string;
  bio?: string;
  date_joined?: string;
  [key: string]: unknown;
}

interface AuthStore {
  user: AuthUser | null;
  stats: Stats | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Acciones
  setUser: (user: AuthUser | null) => void;
  updateUser: (partial: Partial<AuthUser>) => void;
  setStats: (stats: Stats | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  stats: null,
  isLoading: false,
  isAuthenticated: false,

  setUser: (user) =>
    set({ user, isAuthenticated: !!user, isLoading: false }),

  updateUser: (partial) =>
    set((state) =>
      state.user ? { user: { ...state.user, ...partial } } : {}
    ),

  setStats: (stats) => set({ stats }),

  setLoading: (isLoading) => set({ isLoading }),

  logout: () =>
    set({ user: null, stats: null, isAuthenticated: false, isLoading: false }),
}));
