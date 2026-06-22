/**
 * gamification.ts
 * MelodyPath — Épica: Gamificación y Comunidad
 *
 * FUENTE DE VERDAD ÚNICA para todos los tipos de esta épica.
 * Regla R-05: Ningún componente puede redefinir estas interfaces localmente.
 *
 * ⚠️ IMPORTANTE: Los nombres de campos coinciden EXACTAMENTE con el backend Django.
 *   Badge.xp_required  (NO xp_reward — ese no existe en el backend)
 *   Challenge.target_count (NO target_value)
 *   Ranking.xp_earned  (NO xp — ese es el campo del modelo)
 *
 * Ref: BackendMelody/apps/gamification/models.py
 *      BackendMelody/apps/community/models.py
 */

// ─── Gamification ─────────────────────────────────────────────────────────────

/**
 * Badge: logro desbloqueable.
 * Fuente: gamification.Badge (backend)
 * Serializer: BadgeSerializer → fields: id, slug, name, description, icon, xp_required
 */
export interface Badge {
  id: number;
  name: string;
  description: string;
  slug: string;
  /** Emoji del badge. */
  icon: string;
  /** XP mínimo para desbloquear (referencia; el backend lo otorga automáticamente). */
  xp_required: number;
  is_active: boolean;
}

/**
 * UserBadge: badge ganada por el usuario.
 * Fuente: gamification.UserBadge (backend)
 * Serializer: UserBadgeSerializer → fields: id, badge (nested), earned_at
 *
 * NOTA: El backend devuelve el badge anidado en `badge`, no `badge_id` directo.
 * Para identificar el badge: userBadge.badge.id
 */
export interface UserBadge {
  id: number;
  /** Badge anidado (siempre presente con UserBadgeSerializer). */
  badge: Pick<Badge, 'id' | 'slug' | 'name' | 'icon' | 'xp_required'>;
  earned_at: string;
}

/**
 * Ranking: snapshot semanal de la posición del usuario.
 * Fuente: gamification.Ranking (backend) + serialización manual en RankingView
 *
 * El backend devuelve un objeto flat (no el modelo serializado directamente):
 * {position, user_id, user_name, avatar_initial, level, xp, streak, instrument, lessons_completed, is_current_user}
 */
export interface Ranking {
  id?: number;
  position: number;
  user_id: number;
  user_name: string;
  avatar_initial: string;
  level: number;
  /** XP ganado en la semana. Campo `xp_earned` en el modelo, renombrado a `xp` en el serializer. */
  xp: number;
  streak: number;
  instrument: string | null;
  lessons_completed: number;
  is_current_user: boolean;
  week_start?: string;
}

/**
 * Challenge: reto diario/semanal.
 * Fuente: gamification.Challenge (backend)
 * Serializer: ChallengeSerializer → fields: id, title, description, frequency,
 *             xp_reward, target_count, action_type, instrument
 *             + user_progress, user_completed (añadidos en ChallengeListView)
 */
export interface Challenge {
  id: number;
  title: string;
  description: string;
  /** 'daily' | 'weekly' — el backend no tiene 'monthly'. */
  frequency: 'daily' | 'weekly';
  xp_reward: number;
  /** Número de acciones requeridas para completar el reto. */
  target_count: number;
  action_type: string;
  instrument: number | null;
  /** Progreso actual del usuario (añadido por ChallengeListView). */
  user_progress?: number;
  /** Si el usuario ya completó el reto en el período actual. */
  user_completed?: boolean;
}

/**
 * UserChallenge: progreso del usuario en un reto.
 * Fuente: gamification.UserChallenge (backend)
 */
export interface UserChallenge {
  id: number;
  challenge: Challenge;
  progress: number;
  completed: boolean;
  completed_at?: string;
  period_start: string;
}

// ─── Community ────────────────────────────────────────────────────────────────

/**
 * Community: comunidad de aprendizaje.
 * Fuente: community.Community (backend)
 * Serializer: CommunitySerializer → fields: id, name, description, instrument,
 *             instrument_name, icon, external_url, member_count, is_active, created_at
 */
export interface Community {
  id: number;
  name: string;
  description: string;
  instrument: number | null;
  instrument_name: string | null;
  icon: string;
  external_url: string;
  member_count: number;
  is_active: boolean;
  created_at: string;
}

/**
 * CommunityMember: membresía del usuario en una comunidad.
 * Fuente: community.CommunityMember (backend)
 *
 * NOTA: El backend NO tiene un serializer dedicado para CommunityMember.
 * El endpoint de join devuelve { detail, external_url } — ver JoinCommunityView.
 * Esta interfaz se usa para el estado local del frontend.
 */
export interface CommunityMember {
  id?: number;
  community_id: number;
  name?: string;
  joined_at?: string;
  external_url?: string;
  detail?: string;
}

/**
 * CommunityPost: publicación en el feed de la comunidad.
 * Puede ser un logro (con badge) o un post normal (sin badge).
 * Fuente: community.CommunityPost (backend)
 * Serializer: CommunityPostSerializer
 */
export interface CommunityPost {
  id: number;
  community: number;
  user_name: string;
  badge: number | null;
  badge_icon: string | null;
  badge_name: string | null;
  content: string;
  likes: number;
  has_liked?: boolean;
  comments_count: number;
  created_at: string;
}

/**
 * CommunityPostComment: comentario en una publicación.
 * Fuente: community.CommunityPostComment (backend)
 * Serializer: CommunityPostCommentSerializer
 */
export interface CommunityPostComment {
  id: number;
  post: number;
  user_name: string;
  content: string;
  created_at: string;
}

/**
 * @deprecated Usar CommunityPost. Mantenido temporalmente por retrocompatibilidad si es necesario.
 */
export type SharedAchievement = CommunityPost;
