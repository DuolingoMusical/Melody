"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { paymentsAPI } from "../../lib/api";
import Icon from "@/components/Icon";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

function authHeaders() {
  return { Authorization: `Bearer ${Cookies.get("access_token")}`, "Content-Type": "application/json" };
}

export default function PremiumPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [premiumStatus, setPremiumStatus] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [txResult, setTxResult] = useState<any>(null);

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (!token) { router.push("/login"); return; }
    fetch(`${API}/auth/me/`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { setUser(d); setCardName(d.name || ""); })
      .catch(() => router.push("/login"));
    paymentsAPI.getStatus().then(r => setPremiumStatus(r.data)).catch(() => console.error("Error al verificar estado premium"));
  }, [router]);

  const formatCardNumber = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };
  const formatExpiry = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 4);
    if (digits.length > 2) return digits.slice(0, 2) + "/" + digits.slice(2);
    return digits;
  };

  const isFormValid = cardNumber.replace(/\s/g, "").length === 16 && cardName.trim().length > 0 && cardExpiry.length === 5 && cardCvc.length >= 3;

  const handlePay = async () => {
    if (!isFormValid) return;
    setProcessing(true);
    // Simulate processing delay
    await new Promise(r => setTimeout(r, 2000));
    try {
      const last4 = cardNumber.replace(/\s/g, "").slice(-4);
      const res = await paymentsAPI.processPayment({ card_last4: last4, card_name: cardName });
      setTxResult(res.data);
      setSuccess(true);
      setPremiumStatus(res.data);
      toast.success("¡Pago procesado! Bienvenido a Premium.");
    } catch (e: any) {
      const detail = e?.response?.data?.detail;
      if (detail?.includes("Ya eres")) {
        toast.success(detail);
        setPremiumStatus(e.response.data);
      } else {
        toast.error(detail || "Error al procesar el pago");
      }
    } finally { setProcessing(false); }
  };

  const isPremium = premiumStatus?.is_premium;

  const FREE_FEATURES = [
    "4 instrumentos disponibles",
    "Lecciones de nivel principiante",
    "Ejercicios básicos",
    "Evaluación diagnóstica",
    "Comunidad y rankings",
    "Tutor IA (limitado)",
  ];
  const PREMIUM_FEATURES = [
    "Todo lo del plan Gratis",
    "Todas las lecciones (33+)",
    "Análisis avanzado de progreso",
    "Certificados de completación",
    "Lecciones IA personalizadas",
    "Entrenador de intervalos",
    "Soporte prioritario",
    "Sin límites de práctica",
  ];

  // ── Success screen ──
  if (success && txResult) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-main)", color: "var(--text-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", maxWidth: "440px", padding: "48px 24px" }}>
          <div style={{ fontSize: "4rem", marginBottom: "16px" }}><Icon name="celebration" size={56} color="#a78bfa" /></div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", marginBottom: "8px", color: "var(--accent-light)" }}>
            ¡Bienvenido a Premium!
          </h1>
          <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
            Tu pago fue procesado exitosamente. Ya tienes acceso completo a MelodyPath.
          </p>
          <div style={{ padding: "16px 20px", borderRadius: "12px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.3)", textAlign: "left", marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", padding: "4px 0" }}>
              <span style={{ color: "var(--text-muted)" }}>Monto</span>
              <span style={{ fontWeight: 600 }}>{txResult.amount}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", padding: "4px 0" }}>
              <span style={{ color: "var(--text-muted)" }}>Tarjeta</span>
              <span>•••• {txResult.card_last4}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", padding: "4px 0" }}>
              <span style={{ color: "var(--text-muted)" }}>Transacción</span>
              <span style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{txResult.transaction_id}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", padding: "4px 0" }}>
              <span style={{ color: "var(--text-muted)" }}>Válido por</span>
              <span>{txResult.days_remaining} días</span>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => router.push("/dashboard")}
            style={{ padding: "12px 32px", fontSize: "0.95rem", background: "linear-gradient(135deg, #7c3aed, #06b6d4)", border: "none", color: "#fff" }}>
            Ir al Dashboard →
          </button>
        </div>
      </div>
    );
  }

  // ── Checkout form modal ──
  if (showCheckout && !isPremium) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-main)", color: "var(--text-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "100%", maxWidth: "420px", padding: "24px" }}>
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <Icon name="card" size={32} color="#a78bfa" />
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", margin: "8px 0 4px" }}>Checkout</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>MelodyPath Premium — $9.99 USD / 30 días</p>
          </div>

          <div className="card" style={{ padding: "24px", borderRadius: "16px" }}>
            {/* Card number */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "6px" }}>Número de tarjeta</label>
              <input type="text" placeholder="4242 4242 4242 4242" value={cardNumber}
                onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                className="form-input" style={{ width: "100%", padding: "10px 12px", fontSize: "1rem", letterSpacing: "1px", fontFamily: "monospace" }} />
            </div>

            {/* Name */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "6px" }}>Nombre en la tarjeta</label>
              <input type="text" placeholder="Tu nombre" value={cardName}
                onChange={e => setCardName(e.target.value)}
                className="form-input" style={{ width: "100%", padding: "10px 12px", fontSize: "0.9rem" }} />
            </div>

            {/* Expiry + CVC */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "6px" }}>Expiración</label>
                <input type="text" placeholder="MM/AA" value={cardExpiry}
                  onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                  className="form-input" style={{ width: "100%", padding: "10px 12px", fontSize: "0.9rem", fontFamily: "monospace" }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "6px" }}>CVC</label>
                <input type="text" placeholder="123" value={cardCvc} maxLength={4}
                  onChange={e => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="form-input" style={{ width: "100%", padding: "10px 12px", fontSize: "0.9rem", fontFamily: "monospace" }} />
              </div>
            </div>

            {/* Pay button */}
            <button className="btn btn-primary" onClick={handlePay} disabled={!isFormValid || processing}
              style={{
                width: "100%", padding: "14px", fontSize: "1rem", fontWeight: 700,
                background: isFormValid ? "linear-gradient(135deg, #7c3aed, #06b6d4)" : "rgba(124,58,237,0.3)",
                border: "none", color: "#fff", borderRadius: "12px",
                opacity: processing ? 0.7 : 1,
              }}>
              {processing ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <span style={{ display: "inline-block", width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  Procesando pago...
                </span>
              ) : `Pagar $9.99 USD`}
            </button>

            <div style={{ textAlign: "center", marginTop: "12px" }}>
              <button onClick={() => setShowCheckout(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "0.8rem", cursor: "pointer" }}>
                ← Volver a los planes
              </button>
            </div>
          </div>

          {/* Test info */}
          <div style={{ marginTop: "16px", padding: "12px 16px", borderRadius: "10px", background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
            🧪 Modo simulación — Usa cualquier dato. Ejemplo: <code style={{ background: "rgba(124,58,237,0.1)", padding: "1px 5px", borderRadius: "3px" }}>4242 4242 4242 4242</code>
          </div>

          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  // ── Main pricing page ──
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-main)", color: "var(--text-primary)" }}>
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 32px", borderBottom: "1px solid var(--border)" }}>
        <a href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", color: "var(--text-primary)" }}>
          <Icon name="music-note" size={22} color="#a78bfa" />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700 }}>
            <span style={{ color: "var(--accent)" }}>Melody</span>Path
          </span>
        </a>
        <a href="/dashboard" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textDecoration: "none" }}>← Volver al dashboard</a>
      </nav>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <p style={{ color: "var(--accent)", fontSize: "0.85rem", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: "8px" }}>
            Planes de MelodyPath
          </p>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", marginBottom: "12px" }}>
            Lleva tu música al <span style={{ color: "var(--accent-light)" }}>siguiente nivel</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1rem", maxWidth: "500px", margin: "0 auto" }}>
            Desbloquea todo el potencial de MelodyPath con el plan Premium.
          </p>
        </div>

        {isPremium && (
          <div className="card" style={{
            marginBottom: "32px", padding: "20px 24px", textAlign: "center",
            background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.1))",
            border: "1px solid rgba(124,58,237,0.4)", borderRadius: "16px",
          }}>
            <Icon name="star" size={32} color="#f59e0b" />
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", margin: "8px 0 4px", color: "var(--accent-light)" }}>
              Eres usuario Premium
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              {premiumStatus?.days_remaining != null
                ? `Tu suscripción expira en ${premiumStatus.days_remaining} días.`
                : "Disfrutas de acceso completo a MelodyPath."}
            </p>
            {premiumStatus?.premium_until && (
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
                Válido hasta: {new Date(premiumStatus.premium_until).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          {/* Free */}
          <div className="card" style={{ padding: "28px 24px", borderRadius: "16px", border: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "4px" }}>Gratis</h3>
            <div style={{ marginBottom: "20px" }}>
              <span style={{ fontSize: "2rem", fontWeight: 800 }}>$0</span>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}> / siempre</span>
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px" }}>
              {FREE_FEATURES.map((f, i) => (
                <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "0.85rem", padding: "6px 0", color: "var(--text-secondary)" }}>
                  <span style={{ color: "#10b981", flexShrink: 0 }}>✓</span> {f}
                </li>
              ))}
            </ul>
            <a href="/dashboard" className="btn btn-secondary" style={{ display: "block", textAlign: "center", textDecoration: "none", padding: "10px" }}>
              Plan actual
            </a>
          </div>

          {/* Premium */}
          <div className="card" style={{ padding: "28px 24px", borderRadius: "16px", border: "2px solid var(--accent)", position: "relative", overflow: "hidden" }}>
            <div style={{
              position: "absolute", top: "12px", right: "-28px", transform: "rotate(45deg)",
              background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "#fff",
              fontSize: "0.65rem", fontWeight: 700, padding: "4px 32px",
            }}>POPULAR</div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "4px", color: "var(--accent-light)" }}>Premium</h3>
            <div style={{ marginBottom: "20px" }}>
              <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--accent-light)" }}>$9.99</span>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}> / 30 días</span>
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px" }}>
              {PREMIUM_FEATURES.map((f, i) => (
                <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "0.85rem", padding: "6px 0", color: "var(--text-secondary)" }}>
                  <Icon name="star" size={14} color="#a78bfa" /> {f}
                </li>
              ))}
            </ul>
            {isPremium ? (
              <button className="btn" disabled style={{ display: "block", width: "100%", padding: "10px", background: "rgba(124,58,237,0.2)", border: "1px solid var(--accent)", color: "var(--accent-light)" }}>
                <Icon name="premium" size={16} color="#f59e0b" /> Ya eres Premium
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setShowCheckout(true)}
                style={{ display: "block", width: "100%", padding: "12px", fontSize: "0.95rem", fontWeight: 700, background: "linear-gradient(135deg, #7c3aed, #06b6d4)", border: "none", color: "#fff" }}>
                💳 Obtener Premium
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
