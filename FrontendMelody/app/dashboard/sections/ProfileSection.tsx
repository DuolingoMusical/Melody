"use client";
import React from "react";
import toast from "react-hot-toast";
import { FiSettings } from "react-icons/fi";
import { apiFetch } from "../../../lib/api";

interface ProfileSectionProps {
  user: any;
  setUser: (u: any) => void;
  stats: any;
  setActive: (id: string) => void;
}

export const ProfileSection = ({
  user,
  setUser,
  stats,
  setActive,
}: ProfileSectionProps) => {
  const [editName, setEditName] = React.useState(user?.name || "");
  const [editBio, setEditBio] = React.useState(user?.bio || "");
  const [saving, setSaving] = React.useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await apiFetch("/auth/me/", {
        method: "PATCH",
        body: JSON.stringify({ name: editName, bio: editBio }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        toast.success("Perfil actualizado");
      } else {
        toast.error("Error al guardar");
      }
    } catch {
      toast.error("Error de conexión");
    } finally {
      setSaving(false);
    }
  };

  const memberSince = user?.date_joined
    ? new Date(user.date_joined).toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
      })
    : "";

  return (
    <div className="fade-in">
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          marginBottom: "6px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <FiSettings size={22} />
        Mi Perfil
      </h2>
      <p className="text-secondary mb-4">
        Edita tu información personal.
      </p>

      <div
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          alignItems: "flex-start",
        }}
      >
        {/* Profile card */}
        <div
          className="card"
          style={{
            flex: "0 0 280px",
            textAlign: "center",
            padding: "30px 24px",
          }}
        >
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              margin: "0 auto 14px",
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2rem",
              fontWeight: 900,
              color: "#fff",
              boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
            }}
          >
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.2rem",
              fontWeight: 800,
              marginBottom: "4px",
            }}
          >
            {user?.name}
          </div>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "8px",
            }}
          >
            {user?.email}
          </div>
          <div
            style={{
              display: "flex",
              gap: "6px",
              justifyContent: "center",
              flexWrap: "wrap",
              marginBottom: "12px",
            }}
          >
            <span
              className="badge badge-accent"
              style={{ fontSize: "0.65rem" }}
            >
              {user?.role === "admin"
                ? "Admin"
                : user?.is_premium
                ? "Premium"
                : "Free"}
            </span>
            {user?.instrument_name && (
              <span
                className="badge badge-muted"
                style={{ fontSize: "0.65rem" }}
              >
                {user.instrument_emoji} {user.instrument_name}
              </span>
            )}
            <span
              className="badge badge-muted"
              style={{ fontSize: "0.65rem" }}
            >
              Nivel {stats?.level || 1}
            </span>
          </div>
          {user?.bio && (
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
                fontStyle: "italic",
              }}
            >
              {user.bio}
            </p>
          )}
          {memberSince && (
            <p className="text-xs text-muted mt-2">
              Miembro desde {memberSince}
            </p>
          )}
        </div>

        {/* Edit form */}
        <div className="card" style={{ flex: 1, minWidth: "300px" }}>
          <h3 className="section-title mb-4">Editar perfil</h3>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input
                className="form-input"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Tu nombre"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Biografía</label>
              <textarea
                className="form-input"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Cuéntanos sobre ti y tu experiencia musical..."
                style={{ minHeight: "80px", resize: "vertical" }}
                maxLength={300}
              />
              <span className="text-xs text-muted">
                {editBio.length}/300
              </span>
            </div>
            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input
                className="form-input"
                type="email"
                value={user?.email || ""}
                disabled
                style={{ opacity: 0.6 }}
              />
              <span className="text-xs text-muted">
                No se puede cambiar
              </span>
            </div>
            <div className="form-group">
              <label className="form-label">Instrumento</label>
              <input
                className="form-input"
                value={
                  user?.instrument_name
                    ? `${user.instrument_emoji} ${user.instrument_name}`
                    : "Sin seleccionar"
                }
                disabled
                style={{ opacity: 0.6 }}
              />
              <span
                className="text-xs text-muted"
                style={{
                  cursor: "pointer",
                  color: "var(--accent-light)",
                }}
                onClick={() => setActive("instrument")}
              >
                Cambiar instrumento →
              </span>
            </div>
            <button
              className="btn btn-primary"
              onClick={saveProfile}
              disabled={saving}
              style={{ alignSelf: "flex-start" }}
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </div>

        {/* Stats summary */}
        <div className="card" style={{ flex: "0 0 200px" }}>
          <h3 className="section-title mb-3">Resumen</h3>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {[
              { label: "XP Total", value: stats?.xp || 0, color: "var(--gold)" },
              {
                label: "Nivel",
                value: stats?.level || 1,
                color: "var(--cyan-light)",
              },
              {
                label: "Racha",
                value: `${stats?.streak || 0} días`,
                color: "var(--gold)",
              },
              {
                label: "Lecciones",
                value: stats?.completed_lessons || 0,
                color: "var(--cyan-light)",
              },
              {
                label: "Precisión",
                value: `${stats?.accuracy_percent || 0}%`,
                color: "var(--accent)",
              },
            ].map((s, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {s.label}
                </span>
                <span
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    color: s.color,
                  }}
                >
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
