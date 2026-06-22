"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authAPI } from "@/lib/api";
import { MdMusicNote, MdLock } from "react-icons/md";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const uid = searchParams.get("uid") || "";
  const token = searchParams.get("token") || "";

  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const linkValido = !!uid && !!token;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 6) { toast.error("La contraseña debe tener al menos 6 caracteres"); return; }
    if (newPw !== confirmPw) { toast.error("Las contraseñas no coinciden"); return; }

    setLoading(true);
    try {
      await authAPI.confirmPasswordReset(uid, token, newPw);
      setDone(true);
      toast.success("¡Contraseña actualizada! 🎉");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "48px" }}>
      <div style={{ width: "100%", maxWidth: "380px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
          <div style={{ width: "40px", height: "40px", background: "linear-gradient(135deg,#7c3aed,#06b6d4)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}><MdMusicNote size={22} color="#fff" /></div>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800 }}>Melody<span style={{ background: "linear-gradient(135deg,#7c3aed,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Path</span></span>
        </div>

        {!linkValido ? (
          <div className="card" style={{ textAlign: "center", padding: "32px" }}>
            <div style={{ marginBottom: "12px" }}><MdLock size={40} color="#ef4444" /></div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800, marginBottom: "8px" }}>Enlace inválido</h2>
            <p className="text-secondary text-sm mb-4">Este enlace de recuperación no es válido o está incompleto. Solicita uno nuevo desde la pantalla de inicio de sesión.</p>
            <button className="btn btn-primary btn-full" onClick={() => router.push("/login")}>Volver a inicio de sesión</button>
          </div>
        ) : done ? (
          <div className="card" style={{ textAlign: "center", padding: "32px" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>✅</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800, marginBottom: "8px" }}>¡Listo!</h2>
            <p className="text-secondary text-sm">Tu contraseña se actualizó. Te llevamos a iniciar sesión…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card" style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "32px" }}>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800, marginBottom: "4px" }}>Nueva contraseña</h2>
              <p className="text-secondary text-sm">Elige una contraseña nueva para tu cuenta</p>
            </div>
            <div className="form-group">
              <label className="form-label">Nueva contraseña</label>
              <div style={{ position: "relative" }}>
                <input
                  className="form-input" type={showPw ? "text" : "password"} placeholder="Mínimo 6 caracteres"
                  value={newPw} onChange={e => setNewPw(e.target.value)} style={{ paddingRight: "42px" }} autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "1rem" }}>{showPw ? "🙈" : "👁"}</button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Confirmar contraseña</label>
              <input
                className="form-input" type={showPw ? "text" : "password"} placeholder="Repite tu contraseña"
                value={confirmPw} onChange={e => setConfirmPw(e.target.value)} autoComplete="new-password"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? "Actualizando..." : "Actualizar contraseña"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
