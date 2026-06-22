"use client";
import React from "react";
import { FiTarget } from "react-icons/fi";
import { Icon } from "../../../components/Icon";

interface MetronomeSectionProps {
  metronome: {
    bpm: number;
    setBpm: (bpm: number) => void;
    beatsPerMeasure: number;
    setBeatsPerMeasure: (b: number) => void;
    beat: number;
    isPlaying: boolean;
    start: () => void;
    stop: () => void;
  };
}

export const MetronomeSection = ({ metronome }: MetronomeSectionProps) => (
  <div className="fade-in">
    <h2
      style={{
        fontFamily: "var(--font-display)",
        fontSize: "1.5rem",
        marginBottom: "6px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
      }}
    >
      <FiTarget size={22} />
      Metrónomo
    </h2>
    <p className="text-secondary mb-4">
      Herramienta esencial para practicar con ritmo constante.
    </p>

    <div
      className="card"
      style={{ maxWidth: "400px", textAlign: "center", padding: "30px" }}
    >
      <div
        style={{
          fontSize: "4rem",
          fontWeight: 900,
          fontFamily: "var(--font-display)",
          color: "var(--accent-light)",
          marginBottom: "4px",
        }}
      >
        {metronome.bpm}
      </div>
      <div
        style={{
          fontSize: "0.8rem",
          color: "var(--text-muted)",
          marginBottom: "20px",
        }}
      >
        BPM
      </div>

      <input
        type="range"
        min={40}
        max={220}
        value={metronome.bpm}
        onChange={(e) => metronome.setBpm(Number(e.target.value))}
        style={{ width: "100%", marginBottom: "16px", accentColor: "var(--accent)" }}
      />

      <div
        style={{
          display: "flex",
          gap: "6px",
          justifyContent: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        {[60, 80, 100, 120, 140, 160].map((b) => (
          <button
            key={b}
            className={`btn btn-sm ${
              metronome.bpm === b ? "btn-primary" : "btn-secondary"
            }`}
            onClick={() => metronome.setBpm(b)}
          >
            {b}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          Compás:
        </span>
        {[2, 3, 4, 6].map((b) => (
          <button
            key={b}
            className={`btn btn-sm ${
              metronome.beatsPerMeasure === b ? "btn-primary" : "btn-secondary"
            }`}
            onClick={() => metronome.setBeatsPerMeasure(b)}
          >
            {b}/4
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "10px",
          marginBottom: "24px",
        }}
      >
        {Array.from({ length: metronome.beatsPerMeasure }).map((_, i) => (
          <div
            key={i}
            style={{
              width: "20px",
              height: "20px",
              borderRadius: "50%",
              background:
                metronome.isPlaying && metronome.beat === i
                  ? i === 0
                    ? "var(--accent)"
                    : "var(--accent)"
                  : "var(--bg-secondary)",
              border: `2px solid ${i === 0 ? "var(--accent)" : "var(--accent)"}`,
              transition: "all 0.1s",
              transform:
                metronome.isPlaying && metronome.beat === i
                  ? "scale(1.3)"
                  : "scale(1)",
            }}
          />
        ))}
      </div>

      <button
        className={`btn ${
          metronome.isPlaying ? "btn-secondary" : "btn-primary"
        }`}
        style={{ width: "100%", fontSize: "1rem" }}
        onClick={() =>
          metronome.isPlaying ? metronome.stop() : metronome.start()
        }
      >
        {metronome.isPlaying ? <><Icon name="stop" size={16}/> Detener</> : <><Icon name="play" size={16}/> Iniciar</>}
      </button>

      <p className="text-xs text-muted mt-4">
        Tempo:{" "}
        {metronome.bpm < 60
          ? "Largo"
          : metronome.bpm < 80
          ? "Adagio"
          : metronome.bpm < 100
          ? "Andante"
          : metronome.bpm < 120
          ? "Moderato"
          : metronome.bpm < 140
          ? "Allegro"
          : metronome.bpm < 168
          ? "Vivace"
          : "Presto"}
      </p>
    </div>
  </div>
);
