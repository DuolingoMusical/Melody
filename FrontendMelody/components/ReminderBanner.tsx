"use client";
import React from "react";
import { useDailyReminder } from "../hooks/useDailyReminder";

const LS_DISMISS = "melodypath_streak_banner_date";

export function ReminderBanner({ streak }: { streak: number }) {
  const reminder = useDailyReminder();
  const [dismissedToday, setDismissedToday] = React.useState(false);
  const [showSetup, setShowSetup] = React.useState(false);
  const [pickerTime, setPickerTime] = React.useState(reminder.time);

  React.useEffect(() => {
    try {
      const today = new Date().toDateString();
      setDismissedToday(localStorage.getItem(LS_DISMISS) === today);
    } catch { /* ignore */ }
  }, []);

  const dismiss = () => {
    setDismissedToday(true);
    try { localStorage.setItem(LS_DISMISS, new Date().toDateString()); } catch {}
  };

  const handleEnable = async () => {
    const ok = await reminder.enable(pickerTime);
    if (ok) setShowSetup(false);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      {/* Streak protection banner — una vez al día */}
      {streak > 0 && !dismissedToday && (
        <div className="card fade-in-up" style={{
          display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", marginBottom: "10px",
          background: "rgba(255,176,32,0.08)", border: "1px solid rgba(255,176,32,0.3)",
        }}>
          <span style={{ fontSize: "1.4rem" }}>🔥</span>
          <p style={{ flex: 1, fontSize: "0.85rem", margin: 0, color: "var(--text-secondary)" }}>
            Llevas <strong style={{ color: "var(--gold)" }}>{streak} días</strong> de racha. ¡No la pierdas, practica algo hoy!
          </p>
          <button className="btn btn-ghost btn-sm" onClick={dismiss} style={{ color: "var(--text-muted)" }}>✕</button>
        </div>
      )}

      {/* Recordatorio diario configurable */}
      <div className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <span style={{ fontSize: "1.2rem" }}>🔔</span>
        <div style={{ flex: 1, minWidth: "200px" }}>
          <p style={{ fontSize: "0.82rem", margin: 0, fontWeight: 600 }}>
            {reminder.enabled ? `Recordatorio activo a las ${reminder.time}` : "Recordatorio diario de práctica"}
          </p>
          <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: "2px 0 0" }}>
            {reminder.permission === "unsupported"
              ? "Tu navegador no soporta notificaciones."
              : "Notificación del navegador mientras tengas la app abierta en una pestaña."}
          </p>
        </div>

        {reminder.permission !== "unsupported" && (
          reminder.enabled ? (
            <button className="btn btn-secondary btn-sm" onClick={reminder.disable}>Desactivar</button>
          ) : showSetup ? (
            <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
              <input type="time" value={pickerTime} onChange={e => setPickerTime(e.target.value)}
                className="form-input" style={{ padding: "6px 10px", fontSize: "0.8rem", width: "110px" }} />
              <button className="btn btn-primary btn-sm" onClick={handleEnable}>Activar</button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setShowSetup(true)}>Activar recordatorio</button>
          )
        )}
      </div>
    </div>
  );
}
