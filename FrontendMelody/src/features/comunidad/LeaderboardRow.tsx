export interface LeaderboardEntry {
  position: number;
  user_id: number;
  user_name: string;
  avatar_initial: string;
  level: number;
  xp: number;
  streak: number;
  instrument: string | null;
  lessons_completed: number;
  is_current_user: boolean;
}

export function LeaderboardRow({
  entry,
  isCurrentUser,
}: {
  entry: LeaderboardEntry;
  isCurrentUser: boolean;
}) {
  const medal =
    entry.position === 1 ? "🥇" : entry.position === 2 ? "🥈" : entry.position === 3 ? "🥉" : `#${entry.position}`;

  return (
    <tr style={{
      background: isCurrentUser ? "rgba(124,58,237,0.15)" : undefined,
      fontWeight: isCurrentUser ? 600 : 400,
    }}>
      <td style={{ padding: "0.6rem 0.8rem", textAlign: "center" }}>{medal}</td>
      <td style={{ padding: "0.6rem 0.8rem" }}>
        <span style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 28, height: 28, borderRadius: "50%",
          background: "var(--accent, #7c3aed)", color: "#fff", fontSize: "0.75rem",
          fontWeight: 700, marginRight: 8,
        }}>
          {entry.avatar_initial}
        </span>
        {entry.user_name}
      </td>
      <td style={{ padding: "0.6rem 0.8rem", textAlign: "center" }}>{entry.level}</td>
      <td style={{ padding: "0.6rem 0.8rem", textAlign: "center" }}>{entry.xp} XP</td>
      <td style={{ padding: "0.6rem 0.8rem", textAlign: "center" }}>{entry.streak}🔥</td>
      <td style={{ padding: "0.6rem 0.8rem", textAlign: "center" }}>{entry.lessons_completed}</td>
    </tr>
  );
}
