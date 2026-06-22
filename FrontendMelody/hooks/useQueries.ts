import { useQuery } from "@tanstack/react-query";
import {
  progressAPI,
  gamificationAPI,
  instrumentsAPI,
  lessonsAPI,
  assessmentAPI,
  exercisesAPI,
} from "../lib/api";
import type { Stats, Challenge, Badge, RankingEntry, RankingHistory, Instrument, Lesson, Exercise } from "../app/dashboard/types";

// ── Progress & Stats ──────────────────────────────────
export function useProgressStats(options: Record<string, unknown> = {}) {
  return useQuery<Stats>({
    queryKey: ["progress", "stats"],
    queryFn: async () => {
      const res = await progressAPI.getStats();
      return res.data;
    },
    ...options,
  });
}

// ── Gamification (Challenges, Badges, Ranking) ─────────
export function useChallenges(options: Record<string, unknown> = {}) {
  return useQuery<Challenge[]>({
    queryKey: ["challenges"],
    queryFn: async () => {
      const res = await gamificationAPI.getChallenges();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useUserBadges(options: Record<string, unknown> = {}) {
  return useQuery<Badge[]>({
    queryKey: ["badges", "user"],
    queryFn: async () => {
      const res = await gamificationAPI.getUserBadges();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useRanking(options: Record<string, unknown> = {}) {
  return useQuery<RankingEntry[]>({
    queryKey: ["ranking"],
    queryFn: async () => {
      const res = await gamificationAPI.getRanking();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useRankingHistory(options: Record<string, unknown> = {}) {
  return useQuery<RankingHistory[]>({
    queryKey: ["ranking", "history"],
    queryFn: async () => {
      const res = await gamificationAPI.getRankingHistory();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Instruments ───────────────────────────────────────
export function useInstruments(options: Record<string, unknown> = {}) {
  return useQuery<Instrument[]>({
    queryKey: ["instruments"],
    queryFn: async () => {
      const res = await instrumentsAPI.list();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Lessons & Exercises ────────────────────────────────
export function useLessons(options: Record<string, unknown> = {}) {
  return useQuery<Lesson[]>({
    queryKey: ["lessons"],
    queryFn: async () => {
      const res = await lessonsAPI.list();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

export function useExercises(options: Record<string, unknown> = {}) {
  return useQuery<Exercise[]>({
    queryKey: ["exercises"],
    queryFn: async () => {
      const res = await exercisesAPI.list();
      return Array.isArray(res.data) ? res.data : res.data.results || [];
    },
    ...options,
  });
}

// ── Initial Assessment ────────────────────────────────
export function useAssessmentInitial(options: Record<string, unknown> = {}) {
  return useQuery<{ questions: import("../app/dashboard/types").Question[]; instrument: string | number | null; already_done: boolean }>({
    queryKey: ["assessment", "initial"],
    queryFn: async () => {
      const res = await assessmentAPI.getInitial();
      return res.data;
    },
    ...options,
  });
}
