"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import styles from "../premium.module.css";
import { useQueryClient } from "@tanstack/react-query";

export default function PremiumSuccessPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Invalidate premium status query so that dashboard gets the latest when user goes back
    queryClient.invalidateQueries({ queryKey: ["premium", "status"] });
  }, [queryClient]);

  return (
    <div className={styles.container}>
      <div className={styles.successContainer}>
        <div className={styles.successIcon}>
          <Icon name="celebration" size={56} color="var(--accent)" />
        </div>
        <h1 className={styles.successTitle}>
          ¡Bienvenido a Premium!
        </h1>
        <p className={styles.successMessage}>
          Tu pago fue procesado exitosamente mediante Stripe. Ya tienes acceso completo a todas las funciones de MelodyPath.
        </p>
        <button 
          className={`btn btn-primary ${styles.btnDashboard}`} 
          onClick={() => router.push("/dashboard")}
        >
          Ir al Dashboard →
        </button>
      </div>
    </div>
  );
}
