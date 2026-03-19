import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./pages/DashboardPage";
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
import "./styles/global.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index             element={<DashboardPage />} />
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
          <Route path="*"             element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
