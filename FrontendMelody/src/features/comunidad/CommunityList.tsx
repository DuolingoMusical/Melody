import type { Community, CommunityMember } from "@/types/gamification";

interface CommunityListProps {
  communities: Community[];
  memberships: CommunityMember[];
  onJoin: (communityId: number) => void;
  loading: boolean;
}

export default function CommunityList({ communities, memberships, onJoin, loading }: CommunityListProps) {
  if (loading) {
    return (
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="card" style={{ padding: "1.2rem", animation: "pulse 1.5s ease-in-out infinite" }}>
            <div style={{ height: 20, width: "60%", background: "var(--bg-secondary)", borderRadius: 6, marginBottom: 8 }} />
            <div style={{ height: 14, width: "90%", background: "var(--bg-secondary)", borderRadius: 6, marginBottom: 12 }} />
            <div style={{ height: 32, width: "40%", background: "var(--bg-secondary)", borderRadius: 6 }} />
          </div>
        ))}
      </div>
    );
  }

  if (communities.length === 0) {
    return (
      <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
        No hay comunidades disponibles.
      </div>
    );
  }

  const joinedIds = new Set(memberships.map((m) => m.community_id));

  return (
    <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
      {communities.map((c) => {
        const isMember = joinedIds.has(c.id);
        return (
          <div key={c.id} className="card" style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontSize: "1.4rem" }}>{c.icon || "👥"}</span>
              <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 600 }}>{c.name}</h3>
            </div>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-secondary)", flex: 1 }}>
              {c.description}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                {c.member_count} miembros
              </span>
              {isMember ? (
                <span style={{
                  padding: "0.3rem 0.8rem", borderRadius: 6,
                  background: "rgba(107,203,119,0.15)", color: "#6bcb77",
                  fontSize: "0.8rem", fontWeight: 600,
                }}>
                  Miembro
                </span>
              ) : (
                <button
                  onClick={() => onJoin(c.id)}
                  style={{
                    padding: "0.3rem 0.8rem", borderRadius: 6,
                    border: "none", background: "var(--accent, #7c3aed)",
                    color: "#fff", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
                  }}
                >
                  Unirse
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
