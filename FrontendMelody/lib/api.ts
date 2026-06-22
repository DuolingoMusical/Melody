import axios from "axios";
import Cookies from "js-cookie";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
export const API_BASE_URL = API_URL.replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh token on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = Cookies.get("refresh_token");
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/token/refresh/`, { refresh });
          Cookies.set("access_token", data.access, { expires: 1, sameSite: "Strict", secure: window.location.protocol === "https:" });
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          Cookies.remove("access_token");
          Cookies.remove("refresh_token");
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    api.post("/auth/login/", { email, password }),
  register: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/register/", data),
  logout: () => api.post("/auth/logout/"),
  me: () => api.get("/auth/me/"),
  recoverPassword: (email: string) =>
    api.post("/auth/password-reset/", { email }),
  confirmPasswordReset: (uid: string, token: string, new_password: string) =>
    api.post("/auth/password-reset/confirm/", { uid, token, new_password }),
  googleLogin: (token: string) =>
    api.post("/auth/google/", { token }),
};

// ── Users ─────────────────────────────────────────────
export const usersAPI = {
  list: () => api.get("/users/"),
  get: (id: number) => api.get(`/users/${id}/`),
  update: (id: number, data: object) => api.patch(`/users/${id}/`, data),
  delete: (id: number) => api.delete(`/users/${id}/`),
  updateInstrument: (instrument: string) =>
    api.patch("/users/me/instrument/", { instrument }),
};

// ── Instruments ───────────────────────────────────────
export const instrumentsAPI = {
  list: () => api.get("/instruments/"),
  get: (id: number) => api.get(`/instruments/${id}/`),
  create: (data: object) => api.post("/instruments/", data),
  update: (id: number, data: object) => api.patch(`/instruments/${id}/`, data),
  delete: (id: number) => api.delete(`/instruments/${id}/`),
};

// ── Lessons ───────────────────────────────────────────
export const lessonsAPI = {
  list: (params?: object) => api.get("/lessons/", { params }),
  get: (id: number) => api.get(`/lessons/${id}/`),
  create: (data: object) => api.post("/lessons/", data),
  update: (id: number, data: object) => api.patch(`/lessons/${id}/`, data),
  delete: (id: number) => api.delete(`/lessons/${id}/`),
  complete: (id: number) => api.post(`/lessons/${id}/complete/`),
};

// ── Evaluations / Assessment (adaptive AI) ───────────
export const assessmentAPI = {
  getInitial: () => api.get("/assessment/initial/"),
  submitInitial: (answers: object[]) => api.post("/assessment/initial/submit/", { answers }),
  startAdaptive: (instrumentId: number) =>
    api.post("/assessment/initial/start/", { instrument: instrumentId }),
  answerAdaptive: (sessionId: number, answer: string) =>
    api.post("/assessment/initial/next/", { session_id: sessionId, answer }),
  getModuleEval: (moduleId: number) => api.get(`/assessment/module/${moduleId}/`),
  submitModuleEval: (moduleId: number, answers: object[]) =>
    api.post(`/assessment/module/${moduleId}/submit/`, { answers }),
};

// ── Exercises ─────────────────────────────────────────
export const exercisesAPI = {
  list: (params?: object) => api.get("/exercises/", { params }),
  get: (id: number) => api.get(`/exercises/${id}/`),
  submit: (id: number, answer: string) =>
    api.post(`/exercises/${id}/submit/`, { answer }),
};

// ── Progress ──────────────────────────────────────────
export const progressAPI = {
  get: () => api.get("/progress/"),
  getStats: () => api.get("/progress/stats/"),
  getHistory: () => api.get("/progress/history/"),
  getReminders: () => api.get("/progress/reminders/"),
  createReminder: (data: { time: string; days: number[]; message: string }) =>
    api.post("/progress/reminders/", data),
  updateReminder: (id: number, data: Partial<{ time: string; days: number[]; message: string; is_active: boolean }>) =>
    api.patch(`/progress/reminders/${id}/`, data),
  deleteReminder: (id: number) => api.delete(`/progress/reminders/${id}/`),
};

// ── Gamification ──────────────────────────────────────
export const gamificationAPI = {
  getChallenges: () => api.get("/challenges/"),
  completeChallenge: (id: number) => api.post(`/challenges/${id}/complete/`),
  getBadges: () => api.get("/badges/"),
  getUserBadges: () => api.get("/badges/user/"),
  getRanking: () => api.get("/ranking/"),
  getRankingHistory: () => api.get("/ranking/history/"),
};

// ── Payments / Premium ───────────────────────────────
export const paymentsAPI = {
  processPayment: (data: { card_last4: string; card_name: string }) =>
    api.post("/payments/process/", data),
  getStatus: () => api.get("/payments/status/"),
};

// ── AI Analysis ───────────────────────────────────────
export const aiAPI = {
  analyzePerformance: (data: object) => api.post("/ai/analyze-performance/", data),
  getRecommendations: () => api.get("/ai/recommendations/"),
  submitAudio: (formData: FormData) => api.post("/ai/analyze-audio/", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  getPersonalizedLessons: (recent: string = "") => api.get(recent ? `/ai/personalized-lessons/?recent=${recent}` : "/ai/personalized-lessons/"),
  sendLessonFeedback: (lessonId: number, feedbackType: string) => api.post("/ai/lesson-feedback/", { lesson: lessonId, feedback_type: feedbackType }),
};

// ── Community ─────────────────────────────────────────
export const communityAPI = {
  shareAchievement: (data: object) => api.post("/community/achievements/share/", data),
  list: () => api.get("/community/"),
  get: (id: number) => api.get(`/community/${id}/`),
  join: (id: number) => api.post(`/community/${id}/join/`),
};

// ── Admin ─────────────────────────────────────────────
export const adminAPI = {
  getStats: () => api.get("/admin-panel/stats/"),
  getUsers: () => api.get("/admin-panel/users/"),
  createUser: (data: {
    name: string;
    email: string;
    password: string;
    role?: "user" | "admin" | "premium";
    is_active?: boolean;
    is_premium?: boolean;
  }) => api.post("/admin-panel/users/", data),
  updateUser: (id: number, data: object) => api.patch(`/admin-panel/users/${id}/`, data),
  deleteUser: (id: number) => api.delete(`/admin-panel/users/${id}/`),
  getPlatformStats: () => api.get("/admin-panel/platform-stats/"),
  sendNotification: (data: { title: string; message: string; target_audience?: string }) =>
    api.post("/admin-panel/notifications/", data),
};

export async function apiFetch(path: string, opts: RequestInit = {}) {
  try {
    const method = opts.method ? opts.method.toLowerCase() : "get";
    const data = opts.body ? JSON.parse(opts.body as string) : undefined;
    const res = await api.request({ url: path, method, data });
    return {
      ok: true,
      status: res.status,
      json: async () => res.data
    };
  } catch (error: any) {
    return {
      ok: false,
      status: error.response?.status || 500,
      json: async () => error.response?.data || { detail: "Error" }
    };
  }
}

export default api;
