"use client";

import React, { Component, ReactNode } from "react";
import { FiAlertCircle, FiRefreshCcw } from "react-icons/fi";

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    // Actualiza el estado para que el siguiente renderizado muestre la interfaz de repuesto.
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Puedes registrar el error en un servicio de reporte de errores
    console.error("ErrorBoundary atrapó un error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      // Puedes renderizar cualquier interfaz de repuesto personalizada
      return (
        <div className="card fade-in" style={{ 
          border: "1px solid rgba(239, 68, 68, 0.4)", 
          background: "rgba(239, 68, 68, 0.05)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "32px 20px",
          gap: "12px",
          margin: "16px 0"
        }}>
          <FiAlertCircle size={36} color="var(--red, #ef4444)" />
          <h4 style={{ margin: 0, color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
            Error al cargar componente
          </h4>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: "300px" }}>
            {this.props.fallbackMessage || this.state.error?.message || "Ocurrió un problema con esta función."}
          </p>
          <button 
            className="btn btn-sm" 
            onClick={this.handleReset}
            style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <FiRefreshCcw size={14} />
            Reintentar
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
