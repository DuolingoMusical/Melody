/**
 * gamificationService.ts
 * MelodyPath — Épica: Gamificación y Comunidad
 *
 * URLs reales del backend (melodypath/urls.py):
 *   GET  /api/badges/                     → BadgeListView
 *   GET  /api/badges/user/                → UserBadgeListView (del usuario autenticado)
 *   GET  /api/challenges/                 → ChallengeListView (incluye user_progress + user_completed)
 *   POST /api/challenges/{id}/complete/   → CompleteChallengeView
 *   GET  /api/ranking/                    → RankingView (semana actual)
 *   GET  /api/community/                  → CommunityListView
 *   POST /api/community/{id}/join/        → JoinCommunityView
 *   GET  /api/community/achievements/     → SharedAchievementListView
 *   POST /api/community/achievements/share/ → ShareAchievementView
 *   POST /api/community/achievements/{id}/like/ → LikeSharedAchievementView [PENDIENTE backend]
 *
 * ⚠️ Endpoints que aún NO existen en el backend (marcados TODO):
 *   GET  /api/users/{id}/badges/          → backend solo tiene /api/badges/user/ (propio)
 *   GET  /api/users/{id}/communities/     → no existe
 *   POST /api/community/achievements/{id}/like/ → no existe
 */

import type {
  Badge,
  UserBadge,
  Ranking,
  Challenge,
  Community,
  CommunityMember,
  CommunityPost,
  CommunityPostComment,
} from '@/types/gamification';

import Cookies from 'js-cookie';

// ─── Configuración base ───────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api';

async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = Cookies.get('access_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(url, {
    ...options,
    headers: { ...headers, ...options?.headers },
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status} en ${endpoint}: ${response.statusText}`);
  }

  // 204 No Content no tiene body
  if (response.status === 204) return {} as T;
  const data = await response.json();

  // Desenvolver respuestas paginadas de Django REST Framework (que incluyen count, next, previous, results)
  if (data && typeof data === 'object' && 'results' in data && Array.isArray(data.results)) {
    return data.results as unknown as T;
  }

  return data as T;
}

// ─── Badges ───────────────────────────────────────────────────────────────────

/** GET /api/badges/ — catálogo completo de badges activas. */
export async function fetchBadges(): Promise<Badge[]> {
  return apiFetch<Badge[]>('/badges/');
}

/**
 * GET /api/badges/user/ — badges ganadas por el usuario autenticado.
 * NOTA: El backend solo expone badges del usuario autenticado, no por ID arbitrario.
 * El parámetro userId se ignora en la llamada real; solo sirve para caché local.
 */
export async function fetchUserBadges(_userId?: number): Promise<UserBadge[]> {
  return apiFetch<UserBadge[]>('/badges/user/');
}

// ─── Challenges ───────────────────────────────────────────────────────────────

/**
 * GET /api/challenges/ — retos activos con progreso del usuario autenticado.
 * El backend devuelve la lista plana con user_progress y user_completed en cada elemento.
 */
export async function fetchChallenges(): Promise<Challenge[]> {
  return apiFetch<Challenge[]>('/challenges/');
}

/**
 * POST /api/challenges/{id}/complete/ — registra un paso completado.
 * Devuelve { completed, xp_earned?, message? } o { completed: false, progress, target }
 */
export async function completeChallenge(id: number): Promise<{
  completed: boolean;
  xp_earned?: number;
  message?: string;
  progress?: number;
  target?: number;
}> {
  return apiFetch(`/challenges/${id}/complete/`, { method: 'POST' });
}

// ─── Ranking ──────────────────────────────────────────────────────────────────

/** GET /api/ranking/ — ranking semanal actual. */
export async function fetchCurrentWeekRanking(): Promise<Ranking[]> {
  return apiFetch<Ranking[]>('/ranking/');
}

// ─── Community ───────────────────────────────────────────────────────────────

/** GET /api/community/ — comunidades activas. */
export async function fetchCommunities(): Promise<Community[]> {
  return apiFetch<Community[]>('/community/');
}

/**
 * POST /api/community/{id}/join/ — unirse a una comunidad.
 * Devuelve { detail, external_url } si se unió, o { detail: "Ya eres miembro..." } si ya era miembro.
 */
export async function joinCommunity(communityId: number): Promise<CommunityMember> {
  const data = await apiFetch<{ detail: string; external_url?: string }>(
    `/community/${communityId}/join/`,
    { method: 'POST' }
  );
  
  // Since the join endpoint only returns detail and external_url,
  // we fetch the updated user communities to get the full CommunityMember object (with name, icon, etc)
  const userCommunities = await fetchUserCommunities(0); // backend ignores user id and uses auth token
  const newMember = userCommunities.find(m => m.community_id === communityId);
  
  if (newMember) return newMember;
  
  // Fallback if not found for some reason
  return {
    community_id: communityId,
    external_url: data.external_url,
    detail: data.detail,
  };
}

/**
 * GET /api/community/user/ — membresías del usuario.
 */
export async function fetchUserCommunities(_userId: number): Promise<CommunityMember[]> {
  return apiFetch<CommunityMember[]>(`/community/user/`);
}

// ─── Community Posts (Feed & Comentarios) ───────────────────────────────────

/** GET /api/community/{id}/feed/ — feed de posts de la comunidad. */
export async function fetchCommunityPosts(communityId: number): Promise<CommunityPost[]> {
  return apiFetch<CommunityPost[]>(`/community/${communityId}/feed/`);
}

/**
 * POST /api/community/{id}/posts/ — crear un post (con o sin insignia).
 */
export async function createCommunityPost(communityId: number, content: string, badgeId?: number): Promise<CommunityPost> {
  return apiFetch<CommunityPost>(`/community/${communityId}/posts/`, {
    method: 'POST',
    body: JSON.stringify({ content, badge_id: badgeId }),
  });
}

/**
 * POST /api/community/posts/{id}/like/ — dar like a un post.
 */
export async function likeCommunityPost(postId: number): Promise<{ likes: number; has_liked: boolean }> {
  return apiFetch<{ likes: number; has_liked: boolean }>(`/community/posts/${postId}/like/`, { method: 'POST' });
}

/**
 * GET /api/community/posts/{id}/comments/ — obtener comentarios.
 */
export async function fetchPostComments(postId: number): Promise<CommunityPostComment[]> {
  return apiFetch<CommunityPostComment[]>(`/community/posts/${postId}/comments/`);
}

/**
 * POST /api/community/posts/{id}/comments/ — comentar un post.
 */
export async function createPostComment(postId: number, content: string): Promise<CommunityPostComment> {
  return apiFetch<CommunityPostComment>(`/community/posts/${postId}/comments/`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

/** GET /api/community/{id}/ranking/ — ranking interno de la comunidad. */
export async function fetchCommunityRanking(communityId: number): Promise<Ranking[]> {
  return apiFetch<Ranking[]>(`/community/${communityId}/ranking/`);
}

/** @deprecated Mantenido temporalmente por compatibilidad */
export const fetchSharedAchievements = async () => [] as any[];
export const likeSharedAchievement = likeCommunityPost;
export const shareAchievement = createCommunityPost;
export const likeFeedEntry = likeCommunityPost;
export const fetchCommunityFeed = fetchCommunityPosts;

// ─── Re-export combinado para ChallengesPanel ─────────────────────────────────

/**
 * Wrapper que devuelve el mismo formato que el antiguo ChallengesResponse.
 * ChallengesPanel espera { challenges, userProgress } pero el backend ahora
 * embebe el progreso en cada challenge. Este wrapper lo convierte.
 */
export interface ChallengesResponse {
  challenges: Challenge[];
  userProgress: never[]; // el progreso viene dentro de cada Challenge (user_progress, user_completed)
}
