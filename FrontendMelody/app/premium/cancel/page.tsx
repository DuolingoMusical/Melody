"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import styles from "../premium.module.css";

export default function PremiumCancelPage() {
  const router = useRouter();

  return (
    <div className={styles.container}>
      <div className={styles.successContainer}>
        <div className={styles.successIcon} style={{ background: "rgba(239, 68, 68, 0.1)" }}>
          <Icon name="error" size={56} color="var(--red)" />
        </div>
        <h1 className={styles.successTitle}>
          Pago Cancelado
        </h1>
        <p className={styles.successMessage}>
          Has cancelado el proceso de pago seguro. No se han realizado cargos en tu tarjeta. 
          Puedes volver a intentarlo cuando desees.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "20px" }}>
          <button 
            className={`btn btn-secondary`} 
            onClick={() => router.push("/dashboard")}
          >
            Volver al Dashboard
          </button>
          <button 
            className={`btn btn-primary`} 
            onClick={() => router.push("/premium")}
          >
            Reintentar
          </button>
        </div>
      </div>
    </div>
  );
}
