import { Card, PageWrapper } from "../components/shared";
import { historyItems } from "../data/mockData";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

// ── History ────────────────────────────────────────────
export function HistoryPage() {
  return (
    <PageWrapper>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>History</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {historyItems.map(group => (
          <div key={group.date}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", marginBottom: 10 }}>{group.date}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {group.events.map(ev => (
                <Card key={ev.id} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{ev.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{ev.property}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>📍 {ev.address}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700, color: "var(--blue)" }}>{ev.price}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{ev.date}</div>
                  </div>
                  <div style={{
                    padding: "4px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                    background: ev.type === "Sold" ? "var(--blue-light)" : ev.type === "Rented" ? "var(--green-light)" : "#f5f3ff",
                    color: ev.type === "Sold" ? "var(--blue)" : ev.type === "Rented" ? "var(--green-text)" : "#6366f1",
                  }}>{ev.type}</div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </PageWrapper>
  );
}

// ── Insight ────────────────────────────────────────────
export function InsightPage() {
  const metrics = [
    { label: "Avg. Days on Market", value: "24", sub: "days", trend: "▼ 3 days vs last month" },
    { label: "Occupancy Rate",      value: "87%", sub: "occupied", trend: "▲ 4% vs last month" },
    { label: "Avg. Rental Price",   value: "$3,200", sub: "per month", trend: "▲ $150 vs last month" },
    { label: "Renewal Rate",        value: "72%", sub: "tenants renewed", trend: "▲ 5% vs last month" },
  ];

  return (
    <PageWrapper>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Insight</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
        {metrics.map(m => (
          <Card key={m.label}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>{m.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--blue)" }}>{m.value}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.sub}</div>
            <div style={{ fontSize: 11, color: "var(--green-text)", marginTop: 6 }}>{m.trend}</div>
          </Card>
        ))}
      </div>
      <Card>
        <div style={{ padding: "40px 0", textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
          <div style={{ fontWeight: 600, color: "var(--text-secondary)" }}>Advanced analytics coming soon</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Detailed market insights and predictive analytics</div>
        </div>
      </Card>
    </PageWrapper>
  );
}

// ── Pricing ────────────────────────────────────────────
export function PricingPage() {
  const plans = [
    { name: "Starter", price: "$29", period: "/mo", features: ["Up to 5 listings", "Basic analytics", "Email support", "1 agent account"], color: "#64748b" },
    { name: "Pro",     price: "$79", period: "/mo", features: ["Up to 25 listings", "Full analytics", "Priority support", "5 agent accounts", "API access"], color: "#3b82f6", popular: true },
    { name: "Enterprise", price: "$199", period: "/mo", features: ["Unlimited listings", "Custom analytics", "24/7 support", "Unlimited agents", "White-label", "SLA guarantee"], color: "#6366f1" },
  ];

  return (
    <PageWrapper>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700 }}>Pricing Plans</h2>
        <p style={{ color: "var(--text-muted)", marginTop: 6 }}>Choose the plan that works best for your business</p>
      </div>
      <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
        {plans.map(plan => (
          <Card key={plan.name} style={{
            width: 260,
            border: plan.popular ? `2px solid ${plan.color}` : "1px solid var(--border-light)",
            position: "relative",
          }}>
            {plan.popular && (
              <div style={{
                position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
                background: plan.color, color: "white", borderRadius: 20,
                padding: "3px 14px", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap",
              }}>Most Popular</div>
            )}
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{plan.name}</div>
              <div style={{ fontSize: 36, fontWeight: 700, color: plan.color }}>{plan.price}<span style={{ fontSize: 14, fontWeight: 400, color: "var(--text-muted)" }}>{plan.period}</span></div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {plan.features.map(f => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span style={{ color: plan.color, fontWeight: 700 }}>✓</span>
                  <span>{f}</span>
                </div>
              ))}
            </div>
            <button style={{
              width: "100%", padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
              background: plan.popular ? plan.color : "white",
              color: plan.popular ? "white" : plan.color,
              border: `1.5px solid ${plan.color}`,
            }}>Get Started</button>
          </Card>
        ))}
      </div>
    </PageWrapper>
  );
}

// ── Settings ───────────────────────────────────────────
export function SettingsPage() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  async function handleLogout() {
    try {
      await signOut();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <PageWrapper>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Settings</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {[
          { section: "Profile", fields: [{ label: "Full Name", value: "Neurotic Spy", type: "text" }, { label: "Email", value: "neurotic@alias.com", type: "email" }, { label: "Phone", value: "+1 (555) 000-0001", type: "tel" }] },
          { section: "Notifications", fields: [{ label: "Email notifications", value: true, type: "toggle" }, { label: "Push notifications", value: false, type: "toggle" }, { label: "SMS alerts", value: true, type: "toggle" }] },
        ].map(group => (
          <Card key={group.section}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid var(--border-light)" }}>{group.section}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {group.fields.map(f => (
                <div key={f.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>{f.label}</label>
                  {f.type === "toggle" ? (
                    <div style={{
                      width: 40, height: 22, borderRadius: 11,
                      background: f.value ? "var(--blue)" : "var(--border)",
                      position: "relative", cursor: "pointer",
                    }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: "50%", background: "white",
                        position: "absolute", top: 2,
                        left: f.value ? 20 : 2,
                        transition: "left 0.15s",
                      }} />
                    </div>
                  ) : (
                    <input defaultValue={f.value} type={f.type} style={{
                      border: "1px solid var(--border)", borderRadius: 8,
                      padding: "7px 12px", fontSize: 13, outline: "none",
                      background: "var(--surface-2)", width: 240,
                    }} />
                  )}
                </div>
              ))}
            </div>
            <button style={{
              marginTop: 16, background: "var(--blue)", color: "white", border: "none",
              borderRadius: 8, padding: "9px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}>Save Changes</button>
          </Card>
        ))}

        <Card>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Sessão</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 14 }}>
            Encerre sua sessão para sair do painel com segurança.
          </div>
          <button
            onClick={handleLogout}
            style={{
              background: "var(--red-light)",
              color: "var(--red-text)",
              border: "1px solid #fecaca",
              borderRadius: 8,
              padding: "9px 20px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sair da conta
          </button>
        </Card>
      </div>
    </PageWrapper>
  );
}

// ── Support ────────────────────────────────────────────
export function SupportPage() {
  const topics = ["Billing", "Technical Issue", "Account", "Property", "Other"];
  return (
    <PageWrapper>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Support</h2>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Card style={{ flex: 1, minWidth: 300 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Send a Message</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <FieldGroup label="Topic">
              <select style={{ width: "100%", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", fontSize: 13, background: "var(--surface-2)", outline: "none" }}>
                {topics.map(t => <option key={t}>{t}</option>)}
              </select>
            </FieldGroup>
            <FieldGroup label="Subject">
              <input placeholder="Brief description..." style={{ width: "100%", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", fontSize: 13, background: "var(--surface-2)", outline: "none", boxSizing: "border-box" }} />
            </FieldGroup>
            <FieldGroup label="Message">
              <textarea rows={5} placeholder="Describe your issue..." style={{ width: "100%", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", fontSize: 13, background: "var(--surface-2)", outline: "none", resize: "none", boxSizing: "border-box" }} />
            </FieldGroup>
            <button style={{ background: "var(--blue)", color: "white", border: "none", borderRadius: 8, padding: "10px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Send Message</button>
          </div>
        </Card>
        <div style={{ width: 280, display: "flex", flexDirection: "column", gap: 12 }}>
          {[{ icon: "📞", label: "Phone", value: "+1 (800) 555-0100" }, { icon: "✉", label: "Email", value: "support@realdash.com" }, { icon: "💬", label: "Live Chat", value: "Available 9am–6pm EST" }].map(c => (
            <Card key={c.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--blue-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{c.icon}</div>
              <div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{c.label}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{c.value}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

function FieldGroup({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

// ── FAQ ────────────────────────────────────────────────
export function FAQPage() {
  const faqs = [
    { q: "How do I add a new property listing?", a: "Go to My Listing and click the '+ Add Property' button in the top right corner. Fill in the property details, upload photos, and set the price." },
    { q: "How can I approve a rental application?", a: "Navigate to Rent Application, find the application you want to review, and click the green checkmark button under Actions." },
    { q: "How do I contact an agent?", a: "Go to the Agent page to see all available agents. You can call or email them directly using the buttons on their profile card." },
    { q: "Where can I see my payment history?", a: "All payment records are available in the Transaction page. You can also export them as CSV for accounting purposes." },
    { q: "How do I upgrade my plan?", a: "Visit the Pricing Plan page to compare plans and click 'Get Started' on your preferred tier." },
  ];

  return (
    <PageWrapper>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Frequently Asked Questions</h2>
      <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Can't find an answer? Contact our support team.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 760 }}>
        {faqs.map((faq, i) => (
          <Card key={i}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Q: {faq.q}</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{faq.a}</div>
          </Card>
        ))}
      </div>
    </PageWrapper>
  );
}

// ── App Pages (placeholder) ────────────────────────────
export function AppPagesPage() {
  return (
    <PageWrapper>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>App Pages</h2>
      <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>Manage public-facing pages and content</p>
      <Card>
        <div style={{ padding: "60px 0", textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🗂</div>
          <div style={{ fontWeight: 600, color: "var(--text-secondary)" }}>App Pages editor coming soon</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Manage landing pages, property listings page and more</div>
        </div>
      </Card>
    </PageWrapper>
  );
}
