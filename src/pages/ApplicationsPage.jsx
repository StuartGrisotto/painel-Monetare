import { useState } from "react";
import { Card, Badge, Avatar, PageWrapper } from "../components/shared";
import { rentalApplications } from "../data/mockData";

export default function ApplicationsPage() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const statuses = ["All", "Pending", "Approved", "Rejected"];
  const filtered = rentalApplications
    .filter(a => filter === "All" || a.status === filter)
    .filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.property.toLowerCase().includes(search.toLowerCase()));

  const counts = {
    All: rentalApplications.length,
    Pending: rentalApplications.filter(a => a.status === "Pending").length,
    Approved: rentalApplications.filter(a => a.status === "Approved").length,
    Rejected: rentalApplications.filter(a => a.status === "Rejected").length,
  };

  return (
    <PageWrapper>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Rent Applications</h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>Manage and review all tenant applications</p>
        </div>
        <button style={{ background: "var(--blue)", color: "white", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          + New Application
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            flex: 1,
            padding: "14px 16px",
            background: filter === s ? "var(--blue)" : "white",
            border: "1px solid",
            borderColor: filter === s ? "var(--blue)" : "var(--border-light)",
            borderRadius: 12,
            cursor: "pointer",
            transition: "all 0.15s",
          }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: filter === s ? "white" : "var(--text-primary)" }}>{counts[s]}</div>
            <div style={{ fontSize: 12, color: filter === s ? "rgba(255,255,255,0.8)" : "var(--text-muted)", marginTop: 2 }}>{s}</div>
          </button>
        ))}
      </div>

      {/* Search + Table */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface-2)", border: "1px solid var(--border-light)", borderRadius: 8, padding: "8px 14px" }}>
            <span style={{ color: "var(--text-muted)" }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search applicant or property..."
              style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, width: 240 }} />
          </div>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{filtered.length} results</span>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-light)" }}>
              {["ID", "Applicant", "Property", "Applied", "Price", "Status", "Actions"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, i) => (
              <tr key={row.id} style={{ borderBottom: "1px solid var(--border-light)" }}>
                <td style={{ padding: "13px 14px", fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace" }}>{row.id}</td>
                <td style={{ padding: "13px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Avatar initials={row.name.split(" ").map(n => n[0]).join("")} color={`hsl(${i * 55 + 190}, 65%, 58%)`} size={30} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{row.name}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{row.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "13px 14px", fontSize: 12, color: "var(--text-secondary)", maxWidth: 180 }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.property}</div>
                </td>
                <td style={{ padding: "13px 14px", fontSize: 12, color: "var(--text-secondary)" }}>
                  <div>{row.applied}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{row.time}</div>
                </td>
                <td style={{ padding: "13px 14px", fontWeight: 600, color: "var(--blue)" }}>{row.price}</td>
                <td style={{ padding: "13px 14px" }}><Badge label={row.status} /></td>
                <td style={{ padding: "13px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <ActionBtn color="var(--green-light)" textColor="var(--green-text)">✓</ActionBtn>
                    <ActionBtn color="var(--red-light)" textColor="var(--red-text)">✕</ActionBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </PageWrapper>
  );
}

function ActionBtn({ children, color, textColor }) {
  return (
    <button style={{
      width: 28, height: 28, borderRadius: 6, border: "none",
      background: color, color: textColor,
      cursor: "pointer", fontWeight: 700, fontSize: 13,
    }}>{children}</button>
  );
}
