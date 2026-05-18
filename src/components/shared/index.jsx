// â”€â”€ Avatar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function Avatar({ initials, color = "#003a5d", size = 34 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "white", fontWeight: 700,
      fontSize: size * 0.32, flexShrink: 0,
    }}>{initials}</div>
  );
}

// â”€â”€ Badge â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const badgeColors = {
  Active:    { bg: "#dcfce7", color: "#16a34a" },
  Approved:  { bg: "#dcfce7", color: "#16a34a" },
  Completed: { bg: "#dcfce7", color: "#16a34a" },
  Pending:   { bg: "#fef9c3", color: "#ca8a04" },
  Rejected:  { bg: "#fee2e2", color: "#dc2626" },
  Refunded:  { bg: "#fee2e2", color: "#dc2626" },
  Sold:      { bg: "#eff6ff", color: "#003a5d" },
  Sale:      { bg: "#eff6ff", color: "#003a5d" },
  Rent:      { bg: "#f5f3ff", color: "#6366f1" },
  Listed:    { bg: "#f5f3ff", color: "#6366f1" },
  Rented:    { bg: "#dcfce7", color: "#16a34a" },
};

export function Badge({ label }) {
  const c = badgeColors[label] || { bg: "#f1f5f9", color: "#475569" };
  return (
    <span style={{
      background: c.bg, color: c.color,
      borderRadius: 6, padding: "3px 10px",
      fontSize: 11, fontWeight: 600, whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

// â”€â”€ Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function Card({ children, style = {}, padding = "20px 24px" }) {
  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding,
      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      ...style,
    }}>
      {children}
    </div>
  );
}

// â”€â”€ Section Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function SectionHeader({ title, action }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between",
      alignItems: "center", marginBottom: 18,
    }}>
      <h2 style={{ fontSize: 15, fontWeight: 700 }}>{title}</h2>
      {action}
    </div>
  );
}

// â”€â”€ Select â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function Select({ options, value, onChange }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      border: "1px solid var(--border)", borderRadius: 8,
      padding: "6px 12px", fontSize: 12, color: "var(--text-secondary)",
      background: "white", cursor: "pointer", outline: "none",
    }}>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

// â”€â”€ Empty State â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function EmptyState({ icon = "ðŸ“­", title, subtitle }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "60px 20px", color: "var(--text-muted)",
    }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontWeight: 600, color: "var(--text-secondary)", marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13 }}>{subtitle}</div>
    </div>
  );
}

// â”€â”€ Page Wrapper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function PageWrapper({ children }) {
  return (
    <div className="page-wrapper" style={{
      padding: "20px 24px",
      animation: "fadeSlide 0.2s ease",
    }}>
      <style>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 768px) {
          .page-wrapper {
            padding: 12px !important;
          }
        }
      `}</style>
      {children}
    </div>
  );
}

// â”€â”€ Sparkline SVG â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function Sparkline({ up = true }) {
  const path = up
    ? "M0,20 C10,18 20,10 30,8 S50,4 60,2"
    : "M0,4 C10,6 20,14 30,16 S50,20 60,22";
  return (
    <svg width="70" height="28" viewBox="0 0 60 28" fill="none">
      <path d={path} stroke={up ? "#22c55e" : "#ef4444"} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

