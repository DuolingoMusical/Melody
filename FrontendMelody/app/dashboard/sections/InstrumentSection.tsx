"use client";
import React, { useState, useEffect } from "react";
import { GiGuitarHead } from "react-icons/gi";
import { Icon } from "../../../components/Icon";
import { useQueryClient } from "@tanstack/react-query";
import { useInstruments } from "../../../hooks/useQueries";
import { usersAPI } from "../../../lib/api";
import toast from "react-hot-toast";
import { useAuthStore } from "../../../store/useAuthStore";

interface Instrument {
  id: number;
  name: string;
  emoji: string;
  category: string;
  description: string;
}

interface InstrumentSectionProps {
  setActive: (id: string) => void;
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
}

export const InstrumentSection = ({
  setActive,
  Sk,
}: InstrumentSectionProps) => {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const { data: instruments = [] } = useInstruments({ enabled: true });
  
  const [selectedInstrument, setSelectedInstrument] = useState<number | null>(null);

  useEffect(() => {
    if (user?.instrument) {
      setSelectedInstrument(user.instrument);
    }
  }, [user]);

  const handleSelectInstrument = async (id: number) => {
    setSelectedInstrument(id);
    if (user) {
      setUser({ ...user, instrument: id });
    }
    try {
      await usersAPI.updateInstrument(String(id));
      toast.success("¡Instrumento guardado! Ahora completa tu evaluación inicial 🎯");
      queryClient.invalidateQueries({ queryKey: ["assessment", "initial"] });
      setTimeout(() => setActive("assessment"), 800);
    } catch {
      toast.error("No se pudo guardar el instrumento");
    }
  };
  const [exploring, setExploring] = React.useState<Set<number>>(() => {
    try {
      return new Set(
        JSON.parse(
          localStorage.getItem("melodypath_exploring_instruments") || "[]"
        )
      );
    } catch {
      return new Set();
    }
  });

  const toggleExplore = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setExploring((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(
          "melodypath_exploring_instruments",
          JSON.stringify(Array.from(next))
        );
      } catch {}
      return next;
    });
  };

  const suggestedTab = (name: string = "") => {
    const n = name.toLowerCase();
    if (n.includes("piano")) return "piano";
    if (n.includes("guitar")) return "chords";
    if (n.includes("bater")) return "drums";
    if (n.includes("cant")) return "karaoke";
    return "practice";
  };

  const exploringList = instruments.filter(
    (ins: any) => exploring.has(ins.id) && ins.id !== selectedInstrument
  );

  return (
    <div>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          marginBottom: "8px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <GiGuitarHead size={22} />
        Mi Instrumento
      </h2>
      <p className="text-secondary mb-2">
        Selecciona el instrumento principal que deseas aprender.
      </p>
      <p className="text-sm mb-6" style={{ color: "var(--accent-light)" }}>
        Después de elegir, realizarás una evaluación inicial con preguntas
        específicas de tu instrumento. También puedes marcar otros como "en
        exploración" para tener accesos rápidos sin cambiar tu instrumento
        principal.
      </p>
      {instruments.length === 0 ? (
        <div className="grid-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`card fade-in-up delay-${(i % 6) + 1}`}
              style={{ textAlign: "center" }}
            >
              <Sk w="50px" h="50px" r="50%" mb="12px" />
              <Sk w="70%" h="18px" mb="8px" />
              <Sk w="90%" h="13px" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid-3">
          {instruments.map((ins) => (
            <div
              key={ins.id}
              className={`instrument-card ${
                selectedInstrument === ins.id ? "selected" : ""
              }`}
              onClick={() => handleSelectInstrument(ins.id)}
              style={{ position: "relative" }}
            >
              <span className="emoji">{ins.emoji}</span>
              <div className="name">{ins.name}</div>
              <div className="sublabel">
                {ins.description?.slice(0, 50)}...
              </div>
              {selectedInstrument === ins.id && (
                <div className="badge badge-accent mt-2">✓ Principal</div>
              )}
              {selectedInstrument !== ins.id && (
                <button
                  onClick={(e) => toggleExplore(e, ins.id)}
                  className={`badge mt-2 ${
                    exploring.has(ins.id) ? "badge-green" : "badge-muted"
                  }`}
                  style={{ border: "none", cursor: "pointer" }}
                >
                  {exploring.has(ins.id) ? "✓ Explorando" : "+ Explorar"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {exploringList.length > 0 && (
        <div className="card mt-6 fade-in-up">
          <h3
            className="section-title mb-3"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Icon name="visibility" size={18}/> Explorando también
          </h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {exploringList.map((ins: any) => (
              <button
                key={ins.id}
                className="btn btn-secondary btn-sm"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                onClick={() => setActive(suggestedTab(ins.name))}
              >
                <span>{ins.emoji}</span> Practicar {ins.name} →
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
