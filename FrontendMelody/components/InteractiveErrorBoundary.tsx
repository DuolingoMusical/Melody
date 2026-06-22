import React, { Component, ReactNode } from "react";
import Icon from "./Icon";

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class InteractiveErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("InteractiveErrorBoundary atrapó un error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-card flex-col-gap-16" style={{ padding: "32px", textAlign: "center", border: "1px solid var(--red-glow)", animation: "fadeIn 0.3s ease-out" }}>
          <div style={{ display: "inline-flex", padding: "16px", borderRadius: "50%", background: "var(--red-glow)", color: "var(--red)", margin: "0 auto 8px auto" }}>
            <Icon name="error" size={32} />
          </div>
          <h3 style={{ margin: 0, color: "var(--text-primary)" }}>Algo salió mal</h3>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            {this.props.fallbackMessage || "Ocurrió un error inesperado al cargar este componente intermedio. Intenta recargarlo."}
          </p>
          <div style={{ marginTop: "8px" }}>
            <button onClick={this.handleReset} className="btn btn-secondary">
              <Icon name="refresh" size={16} /> Reintentar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
