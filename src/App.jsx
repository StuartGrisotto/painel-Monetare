import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import DashboardPage1 from "./pages/DashboardPage1";
import DashboardPage2 from "./pages/DashboardPage2";
import ListingPage from "./pages/ListingPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import TransactionsPage from "./pages/TransactionsPage";
import MessagesPage from "./pages/MessagesPage";
import AgentsPage from "./pages/AgentsPage";
import {
  HistoryPage,
  InsightPage,
  PricingPage,
  SettingsPage,
  SupportPage,
  FAQPage,
  AppPagesPage,
} from "./pages/OtherPages";
import AuthPage from "./features/auth/AuthPage";
import { AuthProvider } from "./features/auth/AuthContext";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import PublicRoute from "./features/auth/PublicRoute";
import { useUsuario } from "./hooks/useUsuario";
import "./styles/global.css";

function RoleHomeRedirect() {
  const { usuario, loading } = useUsuario();
  if (loading) return null;
  const isEmpreendimento = Number(usuario?.perfil || 0) === 3;
  return <Navigate to={isEmpreendimento ? "/dashboard-2" : "/dashboard-1"} replace />;
}

function Dashboard1Guard() {
  const { usuario, loading } = useUsuario();
  if (loading) return null;
  const isEmpreendimento = Number(usuario?.perfil || 0) === 3;
  if (isEmpreendimento) return <Navigate to="/dashboard-2" replace />;
  return <DashboardPage1 />;
}

function AdminOnlyRoute({ children }) {
  const { usuario, loading } = useUsuario();
  if (loading) return null;
  const isAdmin = Number(usuario?.perfil || 0) === 1;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <AuthPage />
              </PublicRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index             element={<RoleHomeRedirect />} />
            <Route path="dashboard-1"   element={<Dashboard1Guard />} />
            <Route path="dashboard-2"   element={<DashboardPage2 />} />
            <Route path="insight"       element={<InsightPage />} />
            <Route path="listing"       element={<ListingPage />} />
            <Route path="pricing"       element={<PricingPage />} />
            <Route path="applications"  element={<ApplicationsPage />} />
            <Route path="transactions"  element={<TransactionsPage />} />
            <Route path="history"       element={<HistoryPage />} />
            <Route path="messages"      element={<MessagesPage />} />
            <Route path="app-pages"     element={<AppPagesPage />} />
            <Route path="agents"        element={<AgentsPage />} />
            <Route path="settings"      element={<SettingsPage />} />
            <Route path="support"       element={<SupportPage />} />
            <Route path="faq"           element={<FAQPage />} />
            <Route path="*"             element={<RoleHomeRedirect />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
