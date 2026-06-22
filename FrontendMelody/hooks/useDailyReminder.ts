import { useCallback, useEffect, useRef, useState } from "react";

// ── Recordatorio diario de práctica ─────────────────────────────────────
// Limitación honesta: esto usa la Web Notification API desde el propio
// navegador, por lo que solo dispara mientras la app esté abierta en una
// pestaña (no es un push real de servidor). Es suficiente para una demo /
// MVP de la historia de usuario "recibir recordatorios de práctica".

const LS_ENABLED = "melodypath_reminder_enabled";
const LS_TIME    = "melodypath_reminder_time"; // "HH:MM"

export interface DailyReminderState {
  enabled: boolean;
  time: string;
  permission: NotificationPermission | "unsupported";
  enable: (time: string) => Promise<boolean>;
  disable: () => void;
  setTime: (time: string) => void;
}

export function useDailyReminder(message = "¡Hora de practicar! No pierdas tu racha 🔥"): DailyReminderState {
  const [enabled, setEnabled] = useState(false);
  const [time, setTimeState] = useState("18:00");
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const lastFiredRef = useRef<string>("");

  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(LS_ENABLED) === "1");
      setTimeState(localStorage.getItem(LS_TIME) || "18:00");
      setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
    } catch { /* localStorage / Notification no disponibles */ }
  }, []);

  const enable = useCallback(async (newTime: string) => {
    if (typeof Notification === "undefined") { setPermission("unsupported"); return false; }
    let perm = Notification.permission;
    if (perm === "default") perm = await Notification.requestPermission();
    setPermission(perm);
    if (perm !== "granted") return false;
    setEnabled(true); setTimeState(newTime);
    try { localStorage.setItem(LS_ENABLED, "1"); localStorage.setItem(LS_TIME, newTime); } catch {}
    return true;
  }, []);

  const disable = useCallback(() => {
    setEnabled(false);
    try { localStorage.setItem(LS_ENABLED, "0"); } catch {}
  }, []);

  const setTime = useCallback((newTime: string) => {
    setTimeState(newTime);
    try { localStorage.setItem(LS_TIME, newTime); } catch {}
  }, []);

  // Revisa cada 30s si coincide la hora configurada (mientras la pestaña esté abierta)
  useEffect(() => {
    if (!enabled || permission !== "granted") return;
    const check = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const todayKey = `${now.toDateString()}_${hhmm}`;
      if (hhmm === time && lastFiredRef.current !== todayKey) {
        lastFiredRef.current = todayKey;
        try { new Notification("MelodyPath 🎵", { body: message }); } catch { /* permiso revocado */ }
      }
    };
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [enabled, permission, time, message]);

  return { enabled, time, permission, enable, disable, setTime };
}
