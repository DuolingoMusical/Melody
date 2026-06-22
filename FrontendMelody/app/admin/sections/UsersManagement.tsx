import React, { useState } from "react";
import { MdPeople, MdStar, MdLock, MdLockOpen } from "react-icons/md";
import Icon from "@/components/Icon";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

const Sk = ({ h = "16px", w = "100%", mb = "0" }) => (
  <div style={{ width: w, height: h, borderRadius: "6px", marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function UsersManagement({ 
  users, 
  loading, 
  loadSection, 
  togglePremium, 
  toggleUserActive 
}: { 
  users: any[], 
  loading: boolean, 
  loadSection: (sec: string) => void,
  togglePremium: (u: any) => void,
  toggleUserActive: (u: any) => void 
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" as "user" | "admin" | "premium" });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error("Completa todos los campos"); return; }
    setSubmitting(true);
    try {
      const res = await apiFetch("/admin-panel/users/", {
        method: "POST",
        body: JSON.stringify({ ...form, is_premium: form.role === "premium", is_active: true }),
      });
      if (!res.ok) { const d = await res.json(); toast.error(d.email?.[0] || d.detail || "Error"); return; }
      toast.success("Usuario creado");
      setShowCreate(false);
      setForm({ name: "", email: "", password: "", role: "user" });
      loadSection("users");
    } catch { toast.error("Error al crear usuario"); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdPeople style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Gestión de Usuarios</h2>
          <p className="text-secondary text-sm">HU-021 — {users.length} usuarios registrados</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("users")}>↻ Actualizar</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>+ Nuevo usuario</button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[0, 1, 2, 3].map(i => <Sk key={i} h="48px" />)}
          </div>
        ) : users.length === 0 ? (
          <p className="text-secondary">No se encontraron usuarios.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Usuario</th><th>Email</th><th>Rol</th><th>Nivel</th><th>XP</th><th>Racha</th><th>Premium</th><th>Estado</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td><div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{u.name}</div></td>
                    <td style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{u.email}</td>
                    <td><span className={`badge ${u.role === "admin" ? "badge-red" : "badge-cyan"}`}>{u.role}</span></td>
                    <td style={{ textAlign: "center" }}>{u.level}</td>
                    <td style={{ textAlign: "right" }}>{(u.xp || 0).toLocaleString()}</td>
                    <td style={{ textAlign: "center" }}><Icon name="fire" size={16} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />{u.streak}</td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        onClick={() => togglePremium(u)}
                        className={`badge ${u.is_premium ? "badge-gold" : "badge-muted"}`}
                        style={{ cursor: "pointer", border: "none", background: "none" }}
                        title="Clic para cambiar"
                      >
                        {u.is_premium ? <><MdStar style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Premium</> : "Free"}
                      </button>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? "badge-green" : "badge-red"}`}>
                        {u.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleUserActive(u)}
                        title={u.is_active ? "Desactivar" : "Activar"}
                      >
                        {u.is_active ? <MdLock /> : <MdLockOpen />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <div
          onClick={() => !submitting && setShowCreate(false)}
          style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:"20px"}}
        >
          <form
            onClick={e => e.stopPropagation()}
            onSubmit={handleCreateUser}
            style={{maxWidth:"460px",width:"100%",background:"var(--bg-card)",border:"1px solid var(--border)",borderRadius:"var(--radius)",padding:"28px",display:"flex",flexDirection:"column",gap:"16px",boxShadow:"0 24px 60px rgba(0,0,0,0.5)"}}
          >
            <div>
              <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.25rem",fontWeight:800,marginBottom:"4px"}}>+ Nuevo usuario</h2>
              <p className="text-secondary text-sm">El usuario podrá iniciar sesión con estas credenciales en /login.</p>
            </div>
            <div className="form-group">
              <label className="form-label">Nombre completo</label>
              <input className="form-input" type="text" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ej. Ana García" disabled={submitting} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="usuario@correo.com" disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className="form-input" type="text" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Mínimo 6 caracteres" disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label">Rol</label>
              <select className="form-input" value={form.role} onChange={e=>setForm({...form,role:e.target.value as any})} disabled={submitting}>
                <option value="user">Usuario</option>
                <option value="premium">Premium</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div style={{display:"flex",gap:"10px",marginTop:"6px"}}>
              <button type="button" className="btn btn-ghost" onClick={()=>setShowCreate(false)} disabled={submitting} style={{flex:1}}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{flex:2}}>{submitting ? "Creando…" : "Crear usuario"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
