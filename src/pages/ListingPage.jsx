import { useState } from "react";
import { Card, Badge, PageWrapper } from "../components/shared";
import { listings } from "../data/mockData";

export default function ListingPage() {
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("grid");

  const filters = ["All", "Sale", "Rent", "Active", "Pending", "Sold"];
  const filtered = filter === "All" ? listings : listings.filter(l => l.type === filter || l.status === filter);

  return (
    <PageWrapper>
      {/* Header bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>My Listings</h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>{listings.length} properties total</p>
        </div>
        <button style={{
          background: "var(--blue)", color: "white",
          border: "none", borderRadius: 10,
          padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>+ Add Property</button>
      </div>

      {/* Filters + View toggle */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 6, background: "white", borderRadius: 10, padding: 4, border: "1px solid var(--border-light)" }}>
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 14px", borderRadius: 8, border: "none",
              background: filter === f ? "var(--blue)" : "transparent",
              color: filter === f ? "white" : "var(--text-secondary)",
              fontWeight: filter === f ? 600 : 400,
              fontSize: 12, cursor: "pointer", transition: "all 0.15s",
            }}>{f}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {["grid", "list"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              width: 34, height: 34, borderRadius: 8, border: "1px solid var(--border)",
              background: view === v ? "var(--blue-light)" : "white",
              color: view === v ? "var(--blue)" : "var(--text-muted)",
              cursor: "pointer", fontSize: 15,
            }}>{v === "grid" ? "⊞" : "☰"}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{
        display: view === "grid" ? "grid" : "flex",
        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        flexDirection: "column",
        gap: 16,
      }}>
        {filtered.map(item => (
          view === "grid"
            ? <PropertyCard key={item.id} item={item} />
            : <PropertyRow key={item.id} item={item} />
        ))}
      </div>
    </PageWrapper>
  );
}

function PropertyCard({ item }) {
  return (
    <Card padding="0" style={{ overflow: "hidden", cursor: "pointer", transition: "transform 0.15s, box-shadow 0.15s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
    >
      <div style={{ position: "relative", height: 160, overflow: "hidden" }}>
        <img src={item.img} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", top: 10, left: 10 }}><Badge label={item.type} /></div>
        <div style={{ position: "absolute", top: 10, right: 10 }}><Badge label={item.status} /></div>
      </div>
      <div style={{ padding: "14px 16px" }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{item.title}</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>📍 {item.address}</div>
        <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--text-secondary)", marginBottom: 12 }}>
          <span>🛏 {item.beds} beds</span>
          <span>🚿 {item.baths} baths</span>
          <span>📐 {item.sqft} sqft</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: "var(--blue)" }}>{item.price}</span>
          <button style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "5px 12px", background: "white", fontSize: 12, cursor: "pointer" }}>Details</button>
        </div>
      </div>
    </Card>
  );
}

function PropertyRow({ item }) {
  return (
    <Card style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <img src={item.img} alt={item.title} style={{ width: 80, height: 60, objectFit: "cover", borderRadius: 8, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{item.title}</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>📍 {item.address}</div>
      </div>
      <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--text-secondary)" }}>
        <span>🛏 {item.beds}</span><span>🚿 {item.baths}</span><span>📐 {item.sqft} sqft</span>
      </div>
      <Badge label={item.type} />
      <Badge label={item.status} />
      <div style={{ fontSize: 15, fontWeight: 700, color: "var(--blue)", minWidth: 90, textAlign: "right" }}>{item.price}</div>
      <button style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "6px 14px", background: "white", fontSize: 12, cursor: "pointer" }}>Details</button>
    </Card>
  );
}
