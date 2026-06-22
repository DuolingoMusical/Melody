import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  progressAPI,
  gamificationAPI,
  instrumentsAPI,
  lessonsAPI,
  assessmentAPI,
  exercisesAPI,
  communityAPI,
  adminAPI,
  authAPI,
} from "../lib/api";

// ── Progress & Stats ──────────────────────────────────
export function useProgressStats(options: any = {}) {
  return useQuery({
    queryKey: ["progress", "stats"],
    queryFn: async () => {
      const res = await progressAPI.getStats();
      return res.data;
    },
    ...options,
  });
}

// ── Gamification (Challenges, Badges, Ranking) ─────────
export function useChallenges(options: any = {}) {
  return useQuery({
    queryKey: ["challenges"],
    queryFn: async () => {
      const res = await gamificationAPI.getChallenges();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useUserBadges(options: any = {}) {
  return useQuery({
    queryKey: ["badges", "user"],
    queryFn: async () => {
      const res = await gamificationAPI.getUserBadges();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useRanking(options: any = {}) {
  return useQuery({
    queryKey: ["ranking"],
    queryFn: async () => {
      const res = await gamificationAPI.getRanking();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useRankingHistory(options: any = {}) {
  return useQuery({
    queryKey: ["ranking", "history"],
    queryFn: async () => {
      const res = await gamificationAPI.getRankingHistory();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Instruments ───────────────────────────────────────
export function useInstruments(options: any = {}) {
  return useQuery({
    queryKey: ["instruments"],
    queryFn: async () => {
      const res = await instrumentsAPI.list();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Lessons & Exercises ────────────────────────────────
export function useLessons(options: any = {}) {
  return useQuery({
    queryKey: ["lessons"],
    queryFn: async () => {
      const res = await lessonsAPI.list();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useExercises(options: any = {}) {
  return useQuery({
    queryKey: ["exercises"],
    queryFn: async () => {
      const res = await exercisesAPI.list();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Admin ─────────────────────────────────────────────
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

// ── Initial Assessment ────────────────────────────────
export function useAssessmentInitial(options: any = {}) {
  return useQuery({
    queryKey: ["assessment", "initial"],
    queryFn: async () => {
      const res = await assessmentAPI.getInitial();
      return res.data;
    },
    ...options,
  });
}
