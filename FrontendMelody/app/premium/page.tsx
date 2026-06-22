"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { authAPI } from "../../lib/api";
import Icon from "@/components/Icon";
import { useAuthStore } from "../../store/useAuthStore";
import { usePremiumStatus, useCreateCheckoutSession } from "../../hooks/usePremium";
import styles from "./premium.module.css";

export default function PremiumPage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  
  const { data: premiumStatus, isLoading: premiumLoading } = usePremiumStatus();
  const createCheckoutMutation = useCreateCheckoutSession();

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (!token) { router.push("/login"); return; }
    if (!user) {
      authAPI.me()
        .then(r => r.data)
        .then(d => { setUser(d); })
        .catch(() => router.push("/login"));
    }
  }, [router, user, setUser]);

  const handlePay = async () => {
    try {
      const resData = await createCheckoutMutation.mutateAsync();
      if (resData.url) {
        window.location.href = resData.url;
      } else {
        toast.error("No se recibió una URL válida de pago.");
      }
    } catch (e: any) {
      const detail = e?.response?.data?.detail;
      if (detail?.includes("Ya eres")) {
        toast.success(detail);
      } else {
        toast.error(detail || "Error al iniciar el pago con Stripe");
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
            Desbloquea todo el potencial de MelodyPath con el plan Premium. Pago seguro procesado por Stripe.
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
                <button 
                  className={`btn ${styles.btnPlanAction} ${styles.btnPremiumBuy}`} 
                  onClick={handlePay}
                  disabled={createCheckoutMutation.isPending}
                >
                  {createCheckoutMutation.isPending ? "Redirigiendo a Stripe..." : "Comprar 30 días"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
