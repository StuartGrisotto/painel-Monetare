import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { SidebarProvider, useSidebar } from "./SidebarContext";

function Layout() {
  const { collapsed } = useSidebar();
  const location = useLocation();
  const sideW = collapsed ? "64px" : "228px";
  const [uiScale, setUiScale] = useState(1.15);
  const hideTopbar = location.pathname === "/settings";

  useEffect(() => {
    function handleResize() {
      setUiScale(window.innerWidth <= 1024 ? 1 : 1.15);
    }

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      style={{
        "--ui-scale": uiScale,
        display: "flex",
        minHeight: `calc(100vh / ${uiScale})`,
        width: `calc(100% / ${uiScale})`,
        background: "var(--bg)",
        transform: `scale(${uiScale})`,
        transformOrigin: "top left",
      }}
    >
      <Sidebar />
      <div style={{
        marginLeft: sideW,
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        transition: "margin-left 0.22s cubic-bezier(.4,0,.2,1)",
      }}>
        {!hideTopbar && <Topbar />}
        <main style={{
          marginTop: hideTopbar ? 0 : "var(--topbar-height)",
          flex: 1,
          overflowY: "auto",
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
