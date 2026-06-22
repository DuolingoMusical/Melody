import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminAPI } from "../lib/api";

// ── Queries ───────────────────────────────────────────
export function useAdminStats(options: any = {}) {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const res = await adminAPI.getStats();
      return res.data;
    },
    ...options,
  });
}

export function useAdminPlatformStats(options: any = {}) {
  return useQuery({
    queryKey: ["admin", "platform-stats"],
    queryFn: async () => {
      const res = await adminAPI.getPlatformStats();
      return res.data;
    },
    ...options,
  });
}

export function useAdminUsers(options: any = {}) {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const res = await adminAPI.getUsers();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Mutations ─────────────────────────────────────────
export function useToggleUserActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_active }: { id: number, is_active: boolean }) => {
      const res = await adminAPI.updateUser(id, { is_active });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useTogglePremium() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_premium }: { id: number, is_premium: boolean }) => {
      const res = await adminAPI.updateUser(id, { is_premium });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

// Nota: Send notification asume que existe un endpoint en adminAPI, si no, se define o implementa.
export function useSendAdminNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { title: string, message: string, target_audience?: string }) => {
      // Endpoint simulado, requeriría implementarse en adminAPI
      // const res = await adminAPI.sendNotification(payload);
      // return res.data;
      return new Promise(resolve => setTimeout(() => resolve({ success: true }), 1000));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}
