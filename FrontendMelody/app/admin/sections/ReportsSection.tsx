import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { MdAssignment, MdDescription, MdDownload, MdInsertChart } from "react-icons/md";
import api, { apiFetch } from "@/lib/api";

const Sk = ({ w = "100%", h = "16px", r = "6px", mb = "0" }: any) => (
  <div style={{ width: w, height: h, borderRadius: r, marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function ReportsSection() {
  const [exporting, setExporting] = useState<string|null>(null);
  const [preview, setPreview]     = useState<any|null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const fetchPreview = async () => {
    setPreviewLoading(true);
    const d = await apiFetch("/admin-panel/report/export/?export_format=json")
      .then(r => r.json()).catch(() => null as any);
    setPreview(d); setPreviewLoading(false);
  };
  useEffect(() => { fetchPreview(); }, []);

  const handleDownload = async (fmt: string) => {
    setExporting(fmt);
    try {
      const res = await api.get(`/admin-panel/report/export/?export_format=${fmt}`, { responseType: 'blob' });
      const blob = new Blob([res.data]);
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `melodypath_report_${new Date().toISOString().slice(0,10)}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Reporte ${fmt.toUpperCase()} descargado ✅`);
    } catch { toast.error("Error al exportar"); }
    finally { setExporting(null); }
  };

  return (
    <div className="fade-in">
      <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"4px"}}><MdAssignment style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Reportes y Exportación</h2>
      <p className="text-secondary mb-6">Exporta todos los datos de la plataforma en diferentes formatos.</p>

      {/* Export buttons */}
      <div className="grid-2 mb-6">
        <div className="card" style={{textAlign:"center",padding:"32px"}}>
          <div style={{fontSize:"3rem",marginBottom:"12px"}}><MdDescription style={{ fontSize: "3rem" }} /></div>
          <h3 style={{fontFamily:"var(--font-display)",fontSize:"1.1rem",marginBottom:"8px"}}>Reporte JSON</h3>
          <p className="text-sm text-secondary mb-4">Datos completos en formato JSON. Ideal para procesar con código o APIs.</p>
          <button className="btn btn-primary" onClick={() => handleDownload("json")} disabled={exporting === "json"}>
            {exporting === "json" ? "Generando..." : <><MdDownload style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Descargar JSON</>}
          </button>
        </div>
        <div className="card" style={{textAlign:"center",padding:"32px"}}>
          <div style={{fontSize:"3rem",marginBottom:"12px"}}><MdInsertChart style={{ fontSize: "3rem" }} /></div>
          <h3 style={{fontFamily:"var(--font-display)",fontSize:"1.1rem",marginBottom:"8px"}}>Reporte CSV</h3>
          <p className="text-sm text-secondary mb-4">Compatible con Excel y Google Sheets. Incluye usuarios y lecciones.</p>
          <button className="btn btn-primary" onClick={() => handleDownload("csv")} disabled={exporting === "csv"}>
            {exporting === "csv" ? "Generando..." : <><MdDownload style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Descargar CSV</>}
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="card">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
          <h3 className="section-title">Vista previa del reporte</h3>
          <button className="btn btn-secondary btn-sm" onClick={fetchPreview}>↻ Actualizar</button>
        </div>
        {previewLoading ? (
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            {[0,1,2].map(i => <Sk key={i} h="20px"/>)}
          </div>
        ) : preview ? (
          <div>
            <p style={{fontSize:"0.75rem",color:"var(--text-muted)",marginBottom:"12px"}}>
              Generado: {preview.generated_at} · Por: {preview.generated_by}
            </p>
            <div className="stats-grid mb-4">
              {Object.entries(preview.summary || {}).map(([k,v]:any, i) => (
                <div key={i} className="stat-card" style={{padding:"14px"}}>
                  <div className="stat-value" style={{fontSize:"1.3rem"}}>{v as any}</div>
                  <div className="stat-label" style={{fontSize:"0.65rem"}}>{k.replace(/_/g," ").toUpperCase()}</div>
                </div>
              ))}
            </div>
            <div style={{background:"var(--bg-secondary)",borderRadius:"var(--radius-sm)",padding:"12px",fontSize:"0.72rem",fontFamily:"monospace",color:"var(--text-muted)",maxHeight:"180px",overflowY:"auto"}}>
              <pre style={{margin:0}}>{JSON.stringify(preview.summary, null, 2)}</pre>
            </div>
            <p className="text-xs text-muted mt-2">
              Incluye {preview.users?.length || 0} usuarios y {preview.lessons?.length || 0} lecciones.
            </p>
          </div>
        ) : (
          <p className="text-secondary">No se pudo cargar la vista previa.</p>
        )}
      </div>
    </div>
  );
}
