"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { authAPI } from "../../lib/api";
import Icon from "@/components/Icon";
import { useAuthStore } from "../../store/useAuthStore";
import { usePremiumStatus, useProcessPayment, PaymentResponse } from "../../hooks/usePremium";
import styles from "./premium.module.css";

export default function PremiumPage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [showCheckout, setShowCheckout] = useState(false);
  const [success, setSuccess] = useState(false);
  const [txResult, setTxResult] = useState<PaymentResponse | null>(null);

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const { data: premiumStatus, isLoading: premiumLoading } = usePremiumStatus();
  const processPaymentMutation = useProcessPayment();

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (!token) { router.push("/login"); return; }
    if (!user) {
      authAPI.me()
        .then(r => r.data)
        .then(d => { setUser(d); setCardName(d.name || ""); })
        .catch(() => router.push("/login"));
    } else {
      setCardName(user.name || "");
    }
  }, [router, user, setUser]);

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
    try {
      const last4 = cardNumber.replace(/\s/g, "").slice(-4);
      const resData = await processPaymentMutation.mutateAsync({ card_last4: last4, card_name: cardName });
      setTxResult(resData);
      setSuccess(true);
      toast.success("¡Pago procesado! Bienvenido a Premium.");
    } catch (e: any) {
      const detail = e?.response?.data?.detail;
      if (detail?.includes("Ya eres")) {
        toast.success(detail);
      } else {
        toast.error(detail || "Error al procesar el pago");
      }
    }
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
      <div className={styles.container}>
        <div className={styles.successContainer}>
          <div className={styles.successIcon}><Icon name="celebration" size={56} color="var(--accent)" /></div>
          <h1 className={styles.successTitle}>
            ¡Bienvenido a Premium!
          </h1>
          <p className={styles.successMessage}>
            Tu pago fue procesado exitosamente. Ya tienes acceso completo a MelodyPath.
          </p>
          <div className={`card ${styles.receiptCard}`}>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>Monto</span>
              <span className={styles.receiptValue}>{txResult.amount}</span>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>Tarjeta</span>
              <span>•••• {txResult.card_last4}</span>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>Transacción</span>
              <span className={styles.receiptMono}>{txResult.transaction_id}</span>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>Válido por</span>
              <span>{txResult.days_remaining} días</span>
            </div>
          </div>
          <button className={`btn btn-primary ${styles.btnDashboard}`} onClick={() => router.push("/dashboard")}>
            Ir al Dashboard →
          </button>
        </div>
      </div>
    );
  }

  // ── Checkout form modal ──
  if (showCheckout && !isPremium) {
    return (
      <div className="flex-center bg-primary text-primary min-h-screen">
        <div className="w-full max-w-sm p-6">
          <div className="text-center mb-6">
            <Icon name="card" size={32} color="var(--text-primary)" />
            <h2 className="font-display text-xl my-2">Checkout</h2>
            <p className="text-secondary text-sm">MelodyPath Premium — $9.99 USD / 30 días</p>
          </div>

          <div className="card p-6 rounded-2xl">
            <div className={styles.checkoutFormGroup}>
              <label className={styles.checkoutLabel}>Número de tarjeta</label>
              <input type="text" placeholder="4242 4242 4242 4242" value={cardNumber}
                onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                className={`form-input ${styles.checkoutInputMono}`} />
            </div>

            <div className={styles.checkoutFormGroup}>
              <label className={styles.checkoutLabel}>Nombre en la tarjeta</label>
              <input type="text" placeholder="Tu nombre" value={cardName}
                onChange={e => setCardName(e.target.value)}
                className={`form-input ${styles.checkoutInputSmall}`} />
            </div>

            <div className={styles.checkoutGrid}>
              <div>
                <label className={styles.checkoutLabel}>Expiración</label>
                <input type="text" placeholder="MM/AA" value={cardExpiry}
                  onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                  className={`form-input ${styles.checkoutInputSmallMono}`} />
              </div>
              <div>
                <label className={styles.checkoutLabel}>CVC</label>
                <input type="text" placeholder="123" value={cardCvc} maxLength={4}
                  onChange={e => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className={`form-input ${styles.checkoutInputSmallMono}`} />
              </div>
            </div>

            {!isFormValid && (
              <p className={styles.checkoutError}>
                * Por favor completa todos los campos correctamente
              </p>
            )}
            <button className={`btn btn-primary ${styles.btnPay} ${processPaymentMutation.isPending ? styles.btnPayProcessing : ''}`} 
              onClick={handlePay} disabled={!isFormValid || processPaymentMutation.isPending}>
              {processPaymentMutation.isPending ? (
                <span className={styles.processingContent}>
                  <span className={styles.spinner} />
                  Procesando pago...
                </span>
              ) : `Pagar $9.99 USD`}
            </button>

            <div className={styles.btnBackContainer}>
              <button onClick={() => setShowCheckout(false)} className={styles.btnBack}>
                ← Volver a los planes
              </button>
            </div>
          </div>

          <div className="card mt-4 p-3 text-xs text-muted">
            🧪 Modo simulación — Usa cualquier dato. Ejemplo: <code className="bg-elevated px-1.5 py-0.5 rounded text-accent">4242 4242 4242 4242</code>
          </div>
        </div>
      </div>
    );
  }

  // ── Main pricing page ──
  return (
    <div className="min-h-screen bg-primary text-primary">
      <nav className="flex-between p-4 md:p-8">
        <a href="/dashboard" className="flex items-center gap-2 no-underline text-primary">
          <Icon name="music-note" size={22} color="var(--text-primary)" />
          <span className="font-display font-bold text-lg">
            <span className="text-secondary">Melody</span>Path
          </span>
        </a>
        <a href="/dashboard" className="text-sm text-secondary no-underline">← Volver al dashboard</a>
      </nav>

      <div className="max-w-4xl mx-auto p-12 px-6">
        <div className="text-center mb-12">
          <p className="text-muted text-sm font-semibold tracking-wide uppercase mb-2">
            Planes de MelodyPath
          </p>
          <h1 className="font-display text-4xl mb-3">
            Lleva tu música al <span className="text-secondary">siguiente nivel</span>
          </h1>
          <p className="text-secondary text-base max-w-lg mx-auto">
            Desbloquea todo el potencial de MelodyPath con el plan Premium.
          </p>
        </div>

        {isPremium && (
          <div className={`card mb-8 ${styles.premiumStatusCard}`}>
            <Icon name="premium" size={32} color="var(--gold)" />
            <h2 className={styles.premiumStatusTitle}>
              Eres usuario Premium
            </h2>
            <p className={styles.premiumStatusDesc}>
              {premiumStatus?.days_remaining != null
                ? `Tu suscripción expira en ${premiumStatus.days_remaining} días.`
                : "Disfrutas de acceso completo a MelodyPath."}
            </p>
            {/* @ts-ignore */}
            {premiumStatus?.premium_until && (
              <p className={styles.premiumStatusDate}>
                {/* @ts-ignore */}
                Válido hasta: {new Date(premiumStatus.premium_until).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            )}
          </div>
        )}

        {premiumLoading ? (
          <div className="grid-2 gap-md">
            <div className="card skeleton" style={{ height: "400px" }} />
            <div className="card skeleton" style={{ height: "400px" }} />
          </div>
        ) : (
          <div className="grid-2 gap-md">
            <div className={`card ${styles.planCard}`}>
              <h3 className={styles.planTitle}>Gratis</h3>
              <div className={styles.planPriceContainer}>
                <span className={styles.planPrice}>$0</span>
                <span className={styles.planPeriod}> / siempre</span>
              </div>
              <ul className={styles.featureList}>
                {FREE_FEATURES.map((f, i) => (
                  <li key={i} className={styles.featureItem}>
                    <span className={styles.featureIcon}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="/dashboard" className={`btn btn-secondary ${styles.btnPlanAction}`}>
                Plan actual
              </a>
            </div>

            <div className={`card ${styles.planCard} ${styles.planCardPremium}`}>
              <div className={styles.popularBadge}>POPULAR</div>
              <h3 className={`${styles.planTitle} ${styles.planTitlePremium}`}>Premium</h3>
              <div className={`${styles.planPriceContainer} ${styles.planPricePremiumContainer}`}>
                <span className={styles.planPrice}>$9.99</span>
                <span className={`${styles.planPeriod} ${styles.planPeriodPremium}`}> / 30 días</span>
              </div>
              <ul className={styles.featureList}>
                {PREMIUM_FEATURES.map((f, i) => (
                  <li key={i} className={`${styles.featureItem} ${styles.featureItemPremium}`}>
                    <Icon name="check" size={14} color="#000" /> {f}
                  </li>
                ))}
              </ul>
              {isPremium ? (
                <button className={`btn btn-secondary ${styles.btnPlanAction} ${styles.btnPremiumDisabled}`} disabled>
                  <Icon name="premium" size={16} color="#000" /> Ya eres Premium
                </button>
              ) : (
                <button className={`btn ${styles.btnPlanAction} ${styles.btnPremiumBuy}`} onClick={() => setShowCheckout(true)}>
                  Obtener Premium
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
