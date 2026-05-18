import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSidebar } from "./SidebarContext";
import { useEmpreendimento } from "../../hooks/useEmpreendimento";
import { useUsuario } from "../../hooks/useUsuario";
import { useIsMobile } from "../../hooks/useIsMobile";

const PAGE_TITLES = {
  "/dashboard-1":  "Dashboard Geral",
  "/dashboard-2":  "Dashboard Empreendimentos",
  "/insight":      "Insight",
  "/listing":      "My Listing",
  "/pricing":      "Pricing Plan",
  "/applications": "Rent Application",
  "/transactions": "Transaction",
  "/history":      "History",
  "/messages":     "Messages",
  "/app-pages":    "App Pages",
  "/agents":       "Agent",
  "/settings":     "Settings",
  "/support":      "Support",
  "/faq":          "FAQ",
};

export default function Topbar() {
  const location = useLocation();
  const { collapsed, openMobile } = useSidebar();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState("");
  const { usuario } = useUsuario();
  const userBitrixId = usuario?.idBitrix ?? usuario?.ID_Bitrix ?? null;
  const { empreendimento } = useEmpreendimento(userBitrixId);
  const empreendimentoName = empreendimento?.name?.trim() || "";

  const title = useMemo(() => {
    if (location.pathname === "/dashboard-1") {
      return "Dashboard Geral";
    }
    return PAGE_TITLES[location.pathname] || "Monetare";
  }, [location.pathname, empreendimentoName]);

  const leftOffset = isMobile ? "0px" : collapsed ? "64px" : "228px";

  return (
    <header style={{
      position: "fixed",
      top: 0,
      left: leftOffset,
      right: 0,
      transition: "left 0.22s cubic-bezier(.4,0,.2,1)",
      height: "var(--topbar-height)",
      background: "white",
      borderBottom: "1px solid var(--border-light)",
      display: "flex", alignItems: "center",
      padding: isMobile ? "0 16px" : "0 24px", gap: isMobile ? 12 : 16,
      zIndex: 99,
    }}>
      {isMobile && (
        <button
          onClick={openMobile}
          title="Abrir menu"
          style={{
            width: 40,
            height: 40,
            border: "none",
            background: "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            borderRadius: 8,
            flexShrink: 0,
          }}
        >
          <span style={{ display: "flex", flexDirection: "column", gap: 5, width: 24 }}>
            {[24, 18, 24].map((w, index) => (
              <span
                key={index}
                style={{
                  width: w,
                  height: 2.5,
                  borderRadius: 3,
                  background: "var(--text-secondary)",
                  display: "block",
                }}
              />
            ))}
          </span>
        </button>
      )}

      {/* Page title (mobile) */}
      <h1 style={{ fontSize: isMobile ? 18 : 15, fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {title}
      </h1>

      {/* Search */}
      {/* <div style={{
        display: "flex", alignItems: "center", gap: 8,
        background: "var(--surface-2)",
        border: "1px solid var(--border-light)",
        borderRadius: 8,
        padding: "7px 14px",
        flex: 1, maxWidth: 340,
      }}>
        <span style={{ color: "var(--text-muted)", fontSize: 13 }}>🔍</span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search anything..."
          style={{
            border: "none", background: "transparent", outline: "none",
            fontSize: 13, color: "var(--text-secondary)", width: "100%",
          }}
        />
        <span style={{
          fontSize: 10, color: "var(--text-muted)",
          background: "var(--border)", padding: "2px 6px", borderRadius: 4,
        }}>⌘K</span>
      </div> */}

      {/* Right side */}
      {/* <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
        <IconBtn>🔔</IconBtn>
        <IconBtn>♡</IconBtn>

        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "6px 10px 6px 6px",
          borderRadius: 10,
          background: "var(--surface-2)",
          marginLeft: 6,
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%",
            background: "linear-gradient(135deg, #f59e0b, #ef4444)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontWeight: 700, fontSize: 11,
          }}>NS</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>Neurotic Spy</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>neurotic@alias.com</div>
          </div>
        </div>
      </div> */}
    </header>
  );
}

function IconBtn({ children }) {
  return (
    <button style={{
      background: "var(--surface-2)", border: "1px solid var(--border-light)",
      borderRadius: 8, width: 34, height: 34,
      display: "flex", alignItems: "center", justifyContent: "center",
      cursor: "pointer", fontSize: 15,
    }}>{children}</button>
  );
}
