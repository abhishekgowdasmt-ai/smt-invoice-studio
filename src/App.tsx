import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ClientsPage } from "./pages/ClientsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { InvoiceEditorPage } from "./pages/InvoiceEditorPage";
import { InvoiceViewPage } from "./pages/InvoiceViewPage";
import { InvoicesPage } from "./pages/InvoicesPage";
import { MonthlyRunPage } from "./pages/MonthlyRunPage";
import { NdcPage } from "./pages/NdcPage";
import { ReportsPage } from "./pages/ReportsPage";
import { SettingsPage } from "./pages/SettingsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/invoices/new" element={<InvoiceEditorPage />} />
        <Route path="/invoices/:id" element={<InvoiceViewPage />} />
        <Route path="/invoices/:id/edit" element={<InvoiceEditorPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/monthly" element={<MonthlyRunPage />} />
        <Route path="/ndc" element={<NdcPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
