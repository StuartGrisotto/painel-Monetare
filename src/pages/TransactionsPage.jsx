import { useState } from "react";
import { Card, Badge, PageWrapper } from "../components/shared";
import { transactions } from "../data/mockData";

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const filtered = transactions.filter(t =>
    t.property.toLowerCase().includes(search.toLowerCase()) ||
    t.tenant.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toLowerCase().includes(search.toLowerCase())
  );

  const total = transactions.reduce((sum, t) => {
    const val = parseFloat(t.amount.replace(/[^0-9.-]/g, ""));
    return sum + (t.amount.startsWith("+") ? val : -val);
  }, 0);

  return (
    <PageWrapper>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Transactions</h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>Complete payment history</p>
        </div>
        <button style={{ background: "var(--blue)", color: "white", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          Export CSV
        </button>
      </div>

      {/* Summary cards */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total Income",  value: "$14,075", color: "var(--green)", bg: "var(--green-light)",  icon: "↑" },
          { label: "Total Expense", value: "$650",    color: "var(--red)",   bg: "var(--red-light)",    icon: "↓" },
          { label: "Net Balance",   value: `$${total.toLocaleString()}`, color: "var(--blue)", bg: "var(--blue-light)", icon: "=" },
          { label: "Transactions",  value: transactions.length,          color: "#6366f1", bg: "#f5f3ff", icon: "#" },
        ].map(c => (
          <Card key={c.label} style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", color: c.color, fontWeight: 700, fontSize: 16 }}>{c.icon}</div>
              <div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{c.label}</div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{c.value}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface-2)", border: "1px solid var(--border-light)", borderRadius: 8, padding: "8px 14px" }}>
            <span style={{ color: "var(--text-muted)" }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..."
              style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, width: 220 }} />
          </div>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-light)" }}>
              {["ID", "Date", "Type", "Property", "Tenant", "Amount", "Status"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => (
              <tr key={row.id} style={{ borderBottom: "1px solid var(--border-light)" }}>
                <td style={{ padding: "13px 14px", fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace" }}>{row.id}</td>
                <td style={{ padding: "13px 14px", fontSize: 12 }}>{row.date}</td>
                <td style={{ padding: "13px 14px", fontSize: 12, fontWeight: 500 }}>{row.type}</td>
                <td style={{ padding: "13px 14px", fontSize: 12, color: "var(--text-secondary)", maxWidth: 160 }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.property}</div>
                </td>
                <td style={{ padding: "13px 14px", fontSize: 12 }}>{row.tenant}</td>
                <td style={{ padding: "13px 14px", fontWeight: 700, color: row.amount.startsWith("+") ? "var(--green-text)" : "var(--red-text)" }}>
                  {row.amount}
                </td>
                <td style={{ padding: "13px 14px" }}><Badge label={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </PageWrapper>
  );
}
