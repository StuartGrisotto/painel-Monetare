import { Card, Avatar, PageWrapper } from "../components/shared";
import { agents } from "../data/mockData";

export default function AgentsPage() {
  return (
    <PageWrapper>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Agents</h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>{agents.length} agents in your team</p>
        </div>
        <button style={{ background: "var(--blue)", color: "white", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          + Invite Agent
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {agents.map(agent => (
          <Card key={agent.id} style={{ textAlign: "center", cursor: "pointer", transition: "transform 0.15s, box-shadow 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 14 }}>
              <Avatar initials={agent.avatar} color={agent.color} size={56} />
              <div style={{ marginTop: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{agent.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{agent.role}</div>
              </div>
              <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} style={{ color: i < Math.floor(agent.rating) ? "#f59e0b" : "#e2e8f0", fontSize: 13 }}>★</span>
                ))}
                <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: 4 }}>{agent.rating}</span>
              </div>
            </div>

            <div style={{ display: "flex", borderTop: "1px solid var(--border-light)", paddingTop: 14, gap: 0 }}>
              {[
                { label: "Deals", value: agent.deals },
                { label: "Revenue", value: agent.revenue },
              ].map((stat, i) => (
                <div key={stat.label} style={{
                  flex: 1, textAlign: "center",
                  borderRight: i === 0 ? "1px solid var(--border-light)" : "none",
                }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{stat.value}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{stat.label}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
              <a href={`tel:${agent.phone}`} style={{ flex: 1, padding: "8px", background: "var(--blue-light)", color: "var(--blue)", borderRadius: 8, fontSize: 12, fontWeight: 600, textAlign: "center", textDecoration: "none" }}>
                📞 Call
              </a>
              <a href={`mailto:${agent.email}`} style={{ flex: 1, padding: "8px", background: "var(--surface-2)", color: "var(--text-secondary)", borderRadius: 8, fontSize: 12, fontWeight: 600, textAlign: "center", textDecoration: "none" }}>
                ✉ Email
              </a>
            </div>
          </Card>
        ))}
      </div>
    </PageWrapper>
  );
}
