import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { SidebarProvider, useSidebar } from "./SidebarContext";

function Layout() {
  const { collapsed } = useSidebar();
  const sideW = collapsed ? "64px" : "228px";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />
      <div style={{
        marginLeft: sideW,
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        transition: "margin-left 0.22s cubic-bezier(.4,0,.2,1)",
      }}>
        <Topbar />
        <main style={{
          marginTop: "var(--topbar-height)",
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
