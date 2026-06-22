import React from "react";
import { MdGroups, MdEdit } from "react-icons/md";
import Icon from "@/components/Icon";

const Sk = ({ h = "16px", w = "100%", mb = "0" }) => (
  <div style={{ width: w, height: h, borderRadius: "6px", marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function CommunitiesManagement({
  communities,
  loading,
  loadSection,
  DJANGO_ADMIN
}: {
  communities: any[];
  loading: boolean;
  loadSection: (sec: string) => void;
  DJANGO_ADMIN: string;
}) {
  return (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdGroups style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Comunidades</h2>
          <p className="text-secondary text-sm">HU-026 — {communities.length} comunidades</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("community")}>↻ Actualizar</button>
          <a href={`${DJANGO_ADMIN}/community/community/add/`} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">+ Nueva ↗</a>
        </div>
      </div>
      {loading ? (
        <div className="grid-2">{[0, 1, 2, 3].map(i => <div key={i} className="card"><Sk h="100px" /></div>)}</div>
      ) : communities.length === 0 ? (
        <div className="card"><p className="text-secondary">No hay comunidades. <a href={`${DJANGO_ADMIN}/`} target="_blank" rel="noreferrer" style={{ color: "var(--accent-light)" }}>Agregar desde Django Admin ↗</a></p></div>
      ) : (
        <div className="grid-2">
          {communities.map((c: any) => (
            <div key={c.id} className="card fade-in-up">
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                <span style={{ fontSize: "1.8rem" }}>{c.icon || <Icon name="music-note" size={28} />}</span>
                <div>
                  <div style={{ fontWeight: 700 }}>{c.name}</div>
                  <div className="text-xs text-muted">{c.instrument_name || c.description?.slice(0, 40)}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {c.external_url && <a href={c.external_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">Ver enlace ↗</a>}
                <a href={`${DJANGO_ADMIN}/community/community/${c.id}/change/`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><MdEdit style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Editar</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
