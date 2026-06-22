import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { MdNotifications, MdDelete, MdCampaign } from "react-icons/md";
import { apiFetch } from "@/lib/api";

export default function NotificationsSection() {
  const [notifs, setNotifs]       = useState<any[]>([]);
  const [nTitle, setNTitle]       = useState("");
  const [nMessage, setNMessage]   = useState("");
  const [nType, setNType]         = useState("info");
  const [sending, setSending]     = useState(false);

  const fetchNotifs = async () => {
    const d = await apiFetch("/admin-panel/notifications/").then(r => r.json()).catch(() => []);
    setNotifs(Array.isArray(d) ? d : []);
  };
  useEffect(() => { fetchNotifs(); }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitle || !nMessage) { toast.error("Completa todos los campos"); return; }
    setSending(true);
    const res = await apiFetch("/admin-panel/notifications/send/", {
      method: "POST",
      body: JSON.stringify({ title: nTitle, message: nMessage, type: nType }),
    });
    if (res.ok) {
      toast.success("Notificación enviada a todos los usuarios ✅");
      setNTitle(""); setNMessage("");
      fetchNotifs();
    } else { toast.error("Error al enviar"); }
    setSending(false);
  };

  const handleClear = async () => {
    await apiFetch("/admin-panel/notifications/send/", { method: "DELETE" });
    toast.success("Notificaciones eliminadas"); fetchNotifs();
  };

  const TYPE_COLORS: Record<string,string> = {
    info: "#60a5fa", warning: "#f59e0b", success: "#10b981", error: "#ef4444"
  };
  const TYPE_ICONS: Record<string,string> = {
    info: "ℹ️", warning: "⚠️", success: "✅", error: "❌"
  };

  return (
    <div className="fade-in">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"24px",flexWrap:"wrap",gap:"12px"}}>
        <div>
          <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"4px"}}><MdNotifications style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Notificaciones</h2>
          <p className="text-secondary text-sm">Envía mensajes a todos los usuarios de la plataforma.</p>
        </div>
        {notifs.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={handleClear}><MdDelete style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Limpiar historial</button>
        )}
      </div>

      {/* Form */}
      <div className="card mb-6">
        <h3 className="section-title mb-4">Nueva notificación</h3>
        <form onSubmit={handleSend} style={{display:"flex",flexDirection:"column",gap:"14px"}}>
          <div className="grid-2" style={{gap:"12px"}}>
            <div className="form-group">
              <label className="form-label">Título</label>
              <input className="form-input" placeholder="Ej: Nueva función disponible" value={nTitle} onChange={e => setNTitle(e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Tipo</label>
              <select className="form-input" value={nType} onChange={e => setNType(e.target.value)}
                style={{background:"var(--bg-secondary)",color:"var(--text-primary)"}}>
                <option value="info">ℹ️ Info</option>
                <option value="success">✅ Éxito</option>
                <option value="warning">⚠️ Advertencia</option>
                <option value="error">❌ Error</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Mensaje</label>
            <textarea className="form-input" rows={3} placeholder="Escribe el mensaje para todos los usuarios..."
              value={nMessage} onChange={e => setNMessage(e.target.value)}
              style={{resize:"vertical",fontFamily:"var(--font-sans)"}}/>
          </div>
          <div style={{display:"flex",gap:"10px",alignItems:"center"}}>
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? "Enviando..." : <><MdCampaign style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Enviar a todos los usuarios</>}
            </button>
            <span className="text-xs text-muted">Se enviará a todos los usuarios activos</span>
          </div>
        </form>
      </div>

      {/* History */}
      <h3 className="section-title mb-4">Historial de notificaciones ({notifs.length})</h3>
      {notifs.length === 0 ? (
        <div className="card"><p className="text-secondary">No hay notificaciones enviadas todavía.</p></div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
          {notifs.map((n:any) => (
            <div key={n.id} className="card fade-in-up" style={{
              borderLeft:`4px solid ${TYPE_COLORS[n.type] || "var(--accent)"}`,
              display:"flex",alignItems:"flex-start",gap:"14px"
            }}>
              <span style={{fontSize:"1.3rem",flexShrink:0}}>{TYPE_ICONS[n.type] || <MdNotifications />}</span>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,marginBottom:"4px"}}>{n.title}</div>
                <p style={{fontSize:"0.85rem",color:"var(--text-secondary)",margin:"0 0 8px"}}>{n.message}</p>
                <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
                  <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>Enviada el {n.created_at}</span>
                  <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>Por: {n.sent_by}</span>
                  <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>Para: {n.target === "all" ? "Todos los usuarios" : n.target}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
