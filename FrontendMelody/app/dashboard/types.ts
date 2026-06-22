// ── Dashboard Types ──────────────────────────────────────

// Existing interfaces (mirrored from page.tsx)
export interface Question {
  id: number;
  question: string;
  options: string[];
  category: string;
}

export interface Instrument {
  id: number;
  name: string;
  emoji: string;
  category: string;
  description: string;
}

export interface Stats {
  level: number;
  xp: number;
  xp_next: number;
  xp_percent: number;
  streak: number;
  completed_lessons: number;
  total_exercises: number;
  accuracy_percent: number;
  initial_level: string;
  instrument: string | null;
}

// ── API entity types ─────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  instrument: number | null;
  level: number;
  xp: number;
  xp_next: number;
  streak: number;
  is_premium: boolean;
  initial_assessment_done: boolean;
  initial_level: string;
  avatar_initial: string;
  instrument_name: string | null;
  instrument_emoji: string | null;
  bio?: string;
  date_joined?: string;
}

export interface QuizResult {
  assigned_level: string;
  assigned_level_display: string;
  score: number;
  message: string;
  category_scores: Record<string, number>;
  weak_categories: string[];
  strong_categories: string[];
}

export interface Challenge {
  id: number;
  title: string;
  description: string;
  frequency: string;
  xp_reward: number;
  target_count: number;
  user_progress: number;
  user_completed: boolean;
  icon: string;
}

export interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  is_active: boolean;
  slug: string;
}

export interface RankingEntry {
  position: number;
  user_id: number;
  user_name: string;
  avatar_initial: string;
  level: string;
  xp: number;
  streak: number;
  instrument: string | null;
  lessons_completed: number;
  is_current_user: boolean;
}

export interface Lesson {
  id: number;
  title: string;
  description: string;
  level: string;
  lesson_type: string;
  order: number;
  xp_reward: number;
  duration_minutes: number;
  is_premium: boolean;
  video_url: string | null;
  content: string;
  instrument: number | null;
  completed?: boolean;
}

export interface Exercise {
  id: number;
  title: string;
  exercise_type: string;
  difficulty: string;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  xp_reward: number;
  instrument: number | null;
}

export interface ExerciseFeedback {
  correct: boolean;
  correct_answer: string;
  explanation: string;
  xp_earned: number;
  is_correct?: boolean; // alias for correct; some endpoints return this field name
}

export interface AiLesson {
  id?: number;
  title: string;
  description: string;
  ai_explanation: string;
  [key: string]: unknown;
}

export interface AiLessonsResponse {
  mensaje_general: string;
  lecciones: AiLesson[];
  tokens_usados: number;
  modo: string;
  generado_en: string;
}

export interface RankingHistory {
  week_start: string;
  position: number;
  xp_earned: number;
  lessons_completed: number;
  total_participants: number;
}
