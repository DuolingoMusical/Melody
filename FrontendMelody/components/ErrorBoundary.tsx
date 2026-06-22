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
          background: "var(--red-glow)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "32px 24px",
          gap: "16px",
          margin: "16px 0",
          borderRadius: "16px",
          border: "1px solid rgba(241, 94, 108, 0.2)"
        }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            background: "rgba(241, 94, 108, 0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <FiAlertCircle size={24} color="var(--red)" />
          </div>
          <div>
            <h4 style={{ margin: "0 0 8px 0", color: "var(--red)", fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>
              Componente Caído
            </h4>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-secondary)", maxWidth: "320px", lineHeight: 1.5 }}>
              {this.props.fallbackMessage || this.state.error?.message || "Ocurrió un problema aisaldo con esta sección."}
            </p>
          </div>
          <button 
            className="btn" 
            onClick={this.handleReset}
            style={{ 
              marginTop: "4px", 
              display: "flex", 
              alignItems: "center", 
              gap: "8px",
              background: "var(--red)",
              color: "#000",
              fontWeight: 600,
              padding: "8px 20px"
            }}
          >
            <FiRefreshCcw size={16} />
            Reintentar
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
