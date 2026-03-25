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
import "./styles/global.css";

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
            <Route index             element={<Navigate to="/dashboard-1" replace />} />
            <Route path="dashboard-1"   element={<DashboardPage1 />} />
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
            <Route path="*"             element={<Navigate to="/dashboard-1" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard-1" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
