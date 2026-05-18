import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSidebar } from "./SidebarContext";
import { useAuth } from "../../features/auth/AuthContext";
import { getInitials, getUserProfile } from "../../features/auth/userProfile";
import { useUsuario } from "../../hooks/useUsuario";
import { useIsMobile } from "../../hooks/useIsMobile";
import simboloAzul from "../../assets/Imagens/Simbolo-Azul.svg";

const NAV_SECTIONS = [
  {
    label: "Menu",
    items: [
      { path: "/dashboard-1", icon: "⊞", label: "Dashboard" },
      { path: "/dashboard-2", icon: "⊞", label: "Dashboard" },
      { path: "/settings", icon: "⚙", label: "Setting" },
    ],
  },
];

export default function Sidebar() {
  const { collapsed, toggle, mobileOpen, closeMobile } = useSidebar();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { currentUser, signOut } = useAuth();
  const { usuario } = useUsuario();
  const [, setProfileVersion] = useState(0);

  const expanded = isMobile || !collapsed;
  const w = isMobile ? "228px" : collapsed ? "64px" : "228px";
  const email = currentUser?.email ?? "";
  const profile = getUserProfile(currentUser);
  const fullName = profile.fullName || "Usuario";
  const initials = getInitials(fullName || email);
  const perfil = Number(usuario?.perfil || 0);
  const isAdmin = perfil === 1;
  const isEmpreendimento = perfil === 3;
  const navSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      if (item.path === "/dashboard-2" && isAdmin) return false;
      if (item.path === "/dashboard-1" && isEmpreendimento) return false;
      if (item.adminOnly && !isAdmin) return false;
      return true;
    }),
  }));

  useEffect(() => {
    function handleProfileUpdate() {
      setProfileVersion((v) => v + 1);
    }

    window.addEventListener("monetare-profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("monetare-profile-updated", handleProfileUpdate);
  }, []);

  async function handleLogout() {
    try {
      await signOut();
    } finally {
      closeMobile?.();
      navigate("/login", { replace: true });
    }
  }

  function handleNavItemClick() {
    if (isMobile) {
      closeMobile();
      return;
    }
    if (!collapsed) toggle();
  }

  const sidebar = (
    <aside
      style={{
        width: w,
        background: "white",
        display: "flex",
        flexDirection: "column",
        height: isMobile ? "100dvh" : "calc(100vh / var(--ui-scale, 1))",
        position: "fixed",
        left: 0,
        top: 0,
        borderRight: "1px solid var(--border-light)",
        zIndex: isMobile ? 110 : 100,
        overflowX: "hidden",
        overflowY: expanded ? "auto" : "hidden",
        transform: isMobile && !mobileOpen ? "translateX(-100%)" : "translateX(0)",
        transition: isMobile ? "transform 0.22s cubic-bezier(.4,0,.2,1)" : "width 0.22s cubic-bezier(.4,0,.2,1)",
        boxShadow: isMobile && mobileOpen ? "0 18px 48px rgba(15,23,42,0.24)" : "none",
      }}
    >
      <div
        style={{
          height: "var(--topbar-height)",
          display: "flex",
          alignItems: "center",
          justifyContent: expanded ? "space-between" : "center",
          padding: expanded ? "0 14px 0 16px" : "0",
          borderBottom: "1px solid var(--border-light)",
          flexShrink: 0,
          gap: 8,
        }}
      >
        {expanded && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden" }}>
            <LogoIcon />
            <span style={{ fontWeight: 700, fontSize: 17, color: "var(--text-primary)", whiteSpace: "nowrap" }}>
              Monetare
            </span>
          </div>
        )}

        <button
          onClick={isMobile ? closeMobile : toggle}
          title={isMobile ? "Fechar menu" : collapsed ? "Expandir menu" : "Recolher menu"}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            padding: 7,
            borderRadius: 8,
            transition: "background 0.12s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-2)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
        >
          <HamburgerIcon collapsed={!expanded} />
        </button>
      </div>

      <div style={{ flex: 1, padding: "8px 0", overflowY: "auto", overflowX: "hidden" }}>
        {navSections.map((section) => (
          <div key={section.label}>
            {expanded ? (
              <div
                style={{
                  padding: "12px 16px 4px",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                {section.label}
              </div>
            ) : (
              <div style={{ height: 1, background: "var(--border-light)", margin: "6px 10px" }} />
            )}

            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={handleNavItemClick}
                title={expanded ? undefined : item.label}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: expanded ? "flex-start" : "center",
                  gap: expanded ? 10 : 0,
                  padding: expanded ? "9px 12px" : "10px 0",
                  margin: "1px 8px",
                  borderRadius: 8,
                  color: isActive ? "var(--blue)" : "var(--text-secondary)",
                  background: isActive ? "var(--blue-light)" : "transparent",
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 14,
                  transition: "color 0.12s, background 0.12s",
                  textDecoration: "none",
                  position: "relative",
                  overflow: "hidden",
                })}
              >
                <span
                  style={{
                    fontSize: 12,
                    width: expanded ? 18 : "auto",
                    textAlign: "center",
                    flexShrink: 0,
                    lineHeight: 1,
                  }}
                >
                  {item.icon}
                </span>

                {expanded && (
                  <>
                    <span style={{ flex: 1, whiteSpace: "nowrap" }}>{item.label}</span>
                    {item.badge && (
                      <span
                        style={{
                          background: "var(--red)",
                          color: "white",
                          borderRadius: 10,
                          padding: "1px 6px",
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}

                {!expanded && item.badge && (
                  <span
                    style={{
                      position: "absolute",
                      top: 7,
                      right: 8,
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: "var(--red)",
                    }}
                  />
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      <div
        style={{
          padding: expanded ? "12px 14px" : "12px 0",
          borderTop: "1px solid var(--border-light)",
          background: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: expanded ? "flex-start" : "center",
          gap: 10,
          flexShrink: 0,
          marginTop: "auto",
          position: isMobile ? "sticky" : "static",
          bottom: 0,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #f59e0b, #ef4444)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: 700,
            fontSize: 11,
            flexShrink: 0,
          }}
        >
          {initials}
        </div>

        {expanded && (
          <>
            <div style={{ overflow: "hidden", flex: 1 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {fullName}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: "var(--text-muted)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {email || "sem-email"}
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
                fontSize: 12,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              Sair
            </button>
          </>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {isMobile && mobileOpen && (
        <div
          onClick={closeMobile}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.32)",
            zIndex: 109,
          }}
        />
      )}
      {sidebar}
    </>
  );
}

function LogoIcon() {
  return (
    <img
      src={simboloAzul}
      alt="Monetare"
      style={{
        width: 28,
        height: 28,
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}

function HamburgerIcon({ collapsed }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: 18 }}>
      {[18, collapsed ? 18 : 12, 18].map((w, i) => (
        <span
          key={i}
          style={{
            display: "block",
            height: 2,
            width: w,
            borderRadius: 2,
            background: "var(--text-secondary)",
            transition: `width 0.22s ${i * 0.04}s ease`,
          }}
        />
      ))}
    </div>
  );
}
