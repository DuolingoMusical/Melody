import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";

// ── Ranking ───────────────────────────────────────────
export function useCurrentWeekRanking(scope: 'global' | 'community', communityId?: number | null) {
  return useQuery({
    queryKey: ["ranking", "current-week", scope, communityId],
    queryFn: async () => {
      const endpoint = scope === 'global' || !communityId
        ? '/ranking/'
        : `/community/${communityId}/ranking/`;
      const res = await apiFetch(endpoint);
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
  });
}

// ── Communities ───────────────────────────────────────
export function useCommunities() {
  return useQuery({
    queryKey: ["communities", "all"],
    queryFn: async () => {
      const res = await apiFetch("/community/");
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
  });
}

export function useUserCommunities(userId?: number) {
  return useQuery({
    queryKey: ["communities", "user", userId],
    queryFn: async () => {
      // Backend actually ignores userId and uses token
      const res = await apiFetch("/community/user/");
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
    enabled: !!userId, // Only fetch if we have a userId
  });
}

export function useJoinCommunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (communityId: number) => {
      const res = await apiFetch(`/community/${communityId}/join/`, { method: "POST" });
      if (!res.ok) throw new Error("Error uniendo a comunidad");
      const data = await res.json();
      return { communityId, data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
    },
  });
}

// ── Feed ─────────────────────────────────────────────
export function useCommunityPosts(communityId?: number | null) {
  return useQuery({
    queryKey: ["community", communityId, "posts"],
    queryFn: async () => {
      if (!communityId) return [];
      const res = await apiFetch(`/community/${communityId}/feed/`);
      const data = await res.json();
      return Array.isArray(data) ? data : data.results || [];
    },
    enabled: !!communityId,
  });
}

export function useCreateCommunityPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ communityId, content, badgeId }: { communityId: number, content: string, badgeId?: number }) => {
      const res = await apiFetch(`/community/${communityId}/posts/`, {
        method: "POST",
        body: JSON.stringify({ content, badge_id: badgeId }),
      });
      if (!res.ok) throw new Error("Error al crear post");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["community", variables.communityId, "posts"] });
    },
  });
}
