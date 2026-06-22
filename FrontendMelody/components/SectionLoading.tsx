import React from "react";

export function SectionLoading() {
  return (
    <div className="glass-card flex-col-gap-16" style={{ padding: "32px", animation: "fadeIn 0.3s ease-out" }}>
      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        <div className="skeleton" style={{ width: "48px", height: "48px", borderRadius: "50%" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
          <div className="skeleton" style={{ width: "40%", height: "20px", borderRadius: "4px" }} />
          <div className="skeleton" style={{ width: "20%", height: "14px", borderRadius: "4px" }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: "100%", height: "180px", borderRadius: "12px" }} />
    </div>
  );
}
