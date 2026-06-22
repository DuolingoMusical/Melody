import React from "react";
import { MdEdit } from "react-icons/md";
import Icon from "@/components/Icon";

const Sk = ({ w = "100%", h = "16px", r = "6px", mb = "0" }: any) => (
  <div style={{ width: w, height: h, borderRadius: r, marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

interface InstrumentsSectionProps {
  instruments: any[];
  loading: boolean;
  loadSection: (section: string) => void;
  DJANGO_ADMIN: string;
}

export default function InstrumentsSection({ instruments, loading, loadSection, DJANGO_ADMIN }: InstrumentsSectionProps) {
  return (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}>
            <Icon name="piano" size={22} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />
            Instrumentos
          </h2>
          <p className="text-secondary text-sm">HU-023 — {instruments.length} instrumentos disponibles</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => loadSection("instruments")}>↻ Actualizar</button>
      </div>
      <div className="grid-3">
        {loading ? (
          [0,1,2,3,4,5].map(i => <div key={i} className="card"><Sk h="120px" /></div>)
        ) : instruments.map((ins: any) => (
          <div key={ins.id} className="card fade-in-up" style={{ textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "8px" }}>{ins.emoji}</div>
            <div style={{ fontWeight: 700, marginBottom: "4px" }}>{ins.name}</div>
            <span className="badge badge-muted mt-1">{ins.category}</span>
            <p className="text-xs text-muted mt-2" style={{ lineHeight: 1.4 }}>{ins.description?.slice(0, 60)}...</p>
            <div className="mt-3" style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
              <a href={`${DJANGO_ADMIN}/instruments/instrument/${ins.id}/change/`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                <MdEdit style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Editar
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
