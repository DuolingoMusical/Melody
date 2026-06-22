import React, { useState } from "react";
import { MdLibraryMusic, MdAdd, MdEdit, MdDelete, MdStar } from "react-icons/md";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

const Sk = ({ h = "16px", w = "100%", mb = "0" }) => (
  <div style={{ width: w, height: h, borderRadius: "6px", marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function LessonsManagement({
  lessons,
  instruments,
  loading,
  loadSection,
  DJANGO_ADMIN
}: {
  lessons: any[];
  instruments: any[];
  loading: boolean;
  loadSection: (sec: string) => void;
  DJANGO_ADMIN: string;
}) {
  const emptyLessonForm = {
    title: "", description: "", content: "", video_url: "",
    instrument: "", level: "beginner", lesson_type: "teoria",
    duration_minutes: 10, xp_reward: 50, is_premium: false, is_active: true, prerequisite: "",
  };
  const [lessonModal, setLessonModal] = useState<{ open: boolean; editing: any | null }>({ open: false, editing: null });
  const [lessonForm, setLessonForm] = useState<any>(emptyLessonForm);
  const [savingLesson, setSavingLesson] = useState(false);

  const openCreateLesson = () => { setLessonForm(emptyLessonForm); setLessonModal({ open: true, editing: null }); };
  const openEditLesson = (l: any) => {
    setLessonForm({
      title: l.title || "", description: l.description || "", content: l.content || "", video_url: l.video_url || "",
      instrument: l.instrument || "", level: l.level || "beginner", lesson_type: l.lesson_type || "teoria",
      duration_minutes: l.duration_minutes ?? 10, xp_reward: l.xp_reward ?? 50,
      is_premium: !!l.is_premium, is_active: l.is_active !== false, prerequisite: l.prerequisite || "",
    });
    setLessonModal({ open: true, editing: l });
  };
  const closeLessonModal = () => setLessonModal({ open: false, editing: null });

  const saveLesson = async () => {
    if (!lessonForm.title.trim()) { toast.error("El título es obligatorio"); return; }
    setSavingLesson(true);
    const payload = {
      ...lessonForm,
      instrument: lessonForm.instrument ? Number(lessonForm.instrument) : null,
      prerequisite: lessonForm.prerequisite ? Number(lessonForm.prerequisite) : null,
      duration_minutes: Number(lessonForm.duration_minutes) || 0,
      xp_reward: Number(lessonForm.xp_reward) || 0,
    };
    try {
      const editing = lessonModal.editing;
      const res = await apiFetch(editing ? `/admin-panel/lessons/${editing.id}/` : "/admin-panel/lessons/", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editing ? "Lección actualizada" : "Lección creada");
        closeLessonModal();
        loadSection("lessons");
      } else {
        toast.error("No se pudo guardar. Verifica que el endpoint /admin-panel/lessons/ exista en el backend.");
      }
    } catch {
      toast.error("Error de conexión al guardar la lección");
    } finally {
      setSavingLesson(false);
    }
  };

  const deleteLesson = async (l: any) => {
    if (!window.confirm(`¿Eliminar la lección "${l.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      const res = await apiFetch(`/admin-panel/lessons/${l.id}/`, { method: "DELETE" });
      if (res.ok || res.status === 204) {
        toast.success("Lección eliminada");
        loadSection("lessons");
      } else {
        toast.error("No se pudo eliminar");
      }
    } catch {
      toast.error("Error de conexión al eliminar");
    }
  };

  return (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdLibraryMusic style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Gestión de Lecciones</h2>
          <p className="text-secondary text-sm">HU-022 — {lessons.length} lecciones en total</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("lessons")}>↻ Actualizar</button>
          <button className="btn btn-primary btn-sm" onClick={openCreateLesson}><MdAdd style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Nueva lección</button>
        </div>
      </div>
      <div className="card">
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[0, 1, 2, 3].map(i => <Sk key={i} h="48px" />)}
          </div>
        ) : lessons.length === 0 ? (
          <p className="text-secondary">No hay lecciones todavía. Usa "+ Nueva lección" para crear la primera.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Título</th><th>Instrumento</th><th>Nivel</th><th>Tipo</th><th>XP</th><th>Duración</th><th>Premium</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                {lessons.map((l: any) => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600, color: "var(--text-primary)", maxWidth: "200px" }}>{l.title}</td>
                    <td>{l.instrument_name || "—"}</td>
                    <td><span className={`badge ${l.level === "beginner" ? "badge-green" : l.level === "intermediate" ? "badge-cyan" : "badge-accent"}`}>{l.level}</span></td>
                    <td style={{ fontSize: "0.82rem" }}>{l.lesson_type}</td>
                    <td className="text-gold">+{l.xp_reward}</td>
                    <td style={{ fontSize: "0.82rem" }}>{l.duration_minutes}min</td>
                    <td>{l.is_premium ? <span className="badge badge-gold"><MdStar style={{ display: "inline-block", verticalAlign: "middle" }} /></span> : <span className="badge badge-muted">Free</span>}</td>
                    <td><span className={`badge ${l.is_active ? "badge-green" : "badge-red"}`}>{l.is_active ? "Activa" : "Inactiva"}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditLesson(l)} title="Editar"><MdEdit /></button>
                        <button className="btn btn-ghost btn-sm" onClick={() => deleteLesson(l)} title="Eliminar" style={{ color: "var(--red)" }}><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {lessonModal.open && (
        <div className="modal-backdrop" onClick={closeLessonModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px" }}>
            <div className="modal-header">
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", margin: 0 }}>
                {lessonModal.editing ? <><MdEdit style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Editar lección</> : <><MdAdd style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Nueva lección</>}
              </h3>
              <button className="modal-close" onClick={closeLessonModal}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="form-group">
                <label className="form-label">Título *</label>
                <input className="form-input" value={lessonForm.title} onChange={e => setLessonForm((f: any) => ({ ...f, title: e.target.value }))} placeholder="Ej. Acordes básicos de guitarra" />
              </div>
              <div className="form-group">
                <label className="form-label">Descripción</label>
                <input className="form-input" value={lessonForm.description} onChange={e => setLessonForm((f: any) => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Contenido</label>
                <textarea className="form-input" rows={3} value={lessonForm.content} onChange={e => setLessonForm((f: any) => ({ ...f, content: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">URL de video (YouTube)</label>
                <input className="form-input" value={lessonForm.video_url} onChange={e => setLessonForm((f: any) => ({ ...f, video_url: e.target.value }))} placeholder="https://youtube.com/watch?v=..." />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label className="form-label">Instrumento</label>
                  <select className="form-input" value={lessonForm.instrument} onChange={e => setLessonForm((f: any) => ({ ...f, instrument: e.target.value }))}>
                    <option value="">— Ninguno —</option>
                    {instruments.map((ins: any) => (<option key={ins.id} value={ins.id}>{ins.emoji} {ins.name}</option>))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Nivel</label>
                  <select className="form-input" value={lessonForm.level} onChange={e => setLessonForm((f: any) => ({ ...f, level: e.target.value }))}>
                    <option value="beginner">Principiante</option>
                    <option value="intermediate">Intermedio</option>
                    <option value="advanced">Avanzado</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label className="form-label">Tipo</label>
                  <input className="form-input" value={lessonForm.lesson_type} onChange={e => setLessonForm((f: any) => ({ ...f, lesson_type: e.target.value }))} placeholder="teoria, practica..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Duración (min)</label>
                  <input type="number" className="form-input" value={lessonForm.duration_minutes} onChange={e => setLessonForm((f: any) => ({ ...f, duration_minutes: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">XP</label>
                  <input type="number" className="form-input" value={lessonForm.xp_reward} onChange={e => setLessonForm((f: any) => ({ ...f, xp_reward: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Lección prerequisito (opcional)</label>
                <select className="form-input" value={lessonForm.prerequisite} onChange={e => setLessonForm((f: any) => ({ ...f, prerequisite: e.target.value }))}>
                  <option value="">— Ninguna —</option>
                  {lessons.filter((l: any) => !lessonModal.editing || l.id !== lessonModal.editing.id).map((l: any) => (<option key={l.id} value={l.id}>{l.title}</option>))}
                </select>
              </div>
              <div style={{ display: "flex", gap: "20px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={lessonForm.is_premium} onChange={e => setLessonForm((f: any) => ({ ...f, is_premium: e.target.checked }))} /> <MdStar style={{ display: "inline-block", verticalAlign: "middle" }} /> Premium
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={lessonForm.is_active} onChange={e => setLessonForm((f: any) => ({ ...f, is_active: e.target.checked }))} /> Activa
                </label>
              </div>
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
                <button className="btn btn-secondary btn-sm" onClick={closeLessonModal}>Cancelar</button>
                <button className="btn btn-primary btn-sm" disabled={savingLesson} onClick={saveLesson}>
                  {savingLesson ? "Guardando..." : lessonModal.editing ? "Guardar cambios" : "Crear lección"}
                </button>
              </div>
              <p className="text-xs text-muted">
                Si tu backend aún no tiene el endpoint <code>/admin-panel/lessons/</code>, puedes seguir usando{" "}
                <a href={`${DJANGO_ADMIN}/lessons/lesson/add/`} target="_blank" rel="noreferrer" style={{ color: "var(--accent-light)" }}>Django Admin ↗</a>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
