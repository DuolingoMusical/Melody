import { LeaderboardRow, type LeaderboardEntry } from "./LeaderboardRow";

export function LeaderboardTable({
  entries,
  currentUserId,
  isLoading,
}: {
  entries: LeaderboardEntry[];
  currentUserId: number | null;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
        Cargando ranking...
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
        No hay datos de ranking esta semana.
      </div>
    );
  }

  return (
    <div className="card" style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border-color, #333)", color: "var(--text-secondary)" }}>
            <th style={{ padding: "0.6rem 0.8rem", textAlign: "center", fontWeight: 600 }}>#</th>
            <th style={{ padding: "0.6rem 0.8rem", textAlign: "left", fontWeight: 600 }}>Estudiante</th>
            <th style={{ padding: "0.6rem 0.8rem", textAlign: "center", fontWeight: 600 }}>Nivel</th>
            <th style={{ padding: "0.6rem 0.8rem", textAlign: "center", fontWeight: 600 }}>XP</th>
            <th style={{ padding: "0.6rem 0.8rem", textAlign: "center", fontWeight: 600 }}>Racha</th>
            <th style={{ padding: "0.6rem 0.8rem", textAlign: "center", fontWeight: 600 }}>Lecciones</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <LeaderboardRow
              key={entry.user_id}
              entry={entry}
              isCurrentUser={entry.user_id === currentUserId}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
