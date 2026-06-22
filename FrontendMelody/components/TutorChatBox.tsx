"use client";
/**
 * TutorChatBox — Chat persistente con el tutor IA.
 *
 * Extraído de dashboard/page.tsx como componente standalone para
 * evitar que el estado del chat provoque re-renders del dashboard
 * padre cada vez que el usuario escribe un carácter.
 */
import React from "react";
import { FiSliders } from "react-icons/fi";
import { apiFetch } from "../lib/api";

export function TutorChatBox() {
  const [chatMessages, setChatMessages] = React.useState<
    { role: "user" | "tutor"; text: string }[]
  >([]);
  const [chatInput, setChatInput] = React.useState("");
  const [chatLoading, setChatLoading] = React.useState(false);
  const [historyLoaded, setHistoryLoaded] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  // Carga el historial persistido al montar
  React.useEffect(() => {
    apiFetch("/ai/tutor-chat/history/")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d))
          setChatMessages(d.map((m: { role: "user" | "tutor"; text: string }) => ({ role: m.role, text: m.text })));
      })
      .catch(() => console.error("Error al cargar historial del chat"))
      .finally(() => setHistoryLoaded(true));
  }, []);

  // Auto-scroll al nuevo mensaje
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const sendChatMessage = async () => {
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    setChatMessages((prev) => [...prev, { role: "user", text }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await apiFetch("/ai/tutor-chat/", {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setChatMessages((prev) => [
        ...prev,
        {
          role: "tutor",
          text: data.reply || "No tengo una respuesta para eso ahora mismo.",
        },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "tutor",
          text: "No pude conectarme. Intenta de nuevo en un momento.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const clearHistory = async () => {
    setChatMessages([]);
    try {
      await apiFetch("/ai/tutor-chat/history/", { method: "DELETE" });
    } catch { /* ignore */ }
  };

  return (
    <div className="card mt-6" style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "6px",
        }}
      >
        <h3
          className="section-title"
          style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}
        >
          <FiSliders size={15} />
          Pregúntale a tu tutor
        </h3>
        {chatMessages.length > 0 && (
          <button
            className="btn-ghost btn-sm"
            style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}
            onClick={clearHistory}
          >
            Borrar conversación
          </button>
        )}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          maxHeight: "260px",
          overflowY: "auto",
          marginBottom: "12px",
          marginTop: "10px",
        }}
      >
        {historyLoaded && chatMessages.length === 0 && (
          <p className="text-secondary text-sm">
            ¿Por qué me recomendaste esto? ¿Tienes algo más fácil? Pregunta lo
            que quieras.
          </p>
        )}
        {chatMessages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              background:
                m.role === "user"
                  ? "var(--accent-glow)"
                  : "var(--bg-secondary)",
              border: `1px solid ${
                m.role === "user" ? "var(--accent)" : "var(--bg-elevated)"
              }`,
              borderRadius: "var(--radius-sm)",
              padding: "8px 12px",
              fontSize: "0.85rem",
              lineHeight: 1.5,
            }}
          >
            {m.text}
          </div>
        ))}
        {chatLoading && (
          <p className="text-xs text-muted">El tutor está escribiendo…</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendChatMessage();
        }}
        style={{ display: "flex", gap: "8px" }}
      >
        <input
          className="form-input"
          placeholder="Escribe tu pregunta..."
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          disabled={chatLoading}
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={chatLoading || !chatInput.trim()}
        >
          Enviar
        </button>
      </form>
    </div>
  );
}
