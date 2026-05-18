import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { SidebarProvider, useSidebar } from "./SidebarContext";
import { useIsMobile } from "../../hooks/useIsMobile";

function Layout() {
  const { collapsed } = useSidebar();
  const isMobile = useIsMobile();
  const location = useLocation();
  const sideW = isMobile ? "0px" : collapsed ? "64px" : "228px";
  const hideTopbar = location.pathname === "/settings";

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100%",
        background: "var(--bg)",
        position: "fixed",
        top: 0,
        left: 0,
        overflow: "hidden",
      }}
    >
      <Sidebar />
      <div style={{
        marginLeft: sideW,
        flex: 1,
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        transition: "margin-left 0.22s cubic-bezier(.4,0,.2,1)",
        overflow: "hidden",
      }}>
        {!hideTopbar && <Topbar />}
        <main style={{
          marginTop: hideTopbar ? 0 : "var(--topbar-height)",
          flex: 1,
          overflowY: "auto",
          minHeight: 0,
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function AppLayout() {
  return (
    <SidebarProvider>
      <Layout />
    </SidebarProvider>
  );
}
