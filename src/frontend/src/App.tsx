import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import AppLayout from "./components/layout/AppLayout";
import { DocumentsProvider } from "./context/DocumentsContext";
import Calls from "./pages/Calls";
import Contacts from "./pages/Contacts";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import FollowUps from "./pages/FollowUps";
import Leads from "./pages/Leads";
import Pipeline from "./pages/Pipeline";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Training from "./pages/Training";

export type Page =
  | "dashboard"
  | "leads"
  | "contacts"
  | "pipeline"
  | "calls"
  | "followups"
  | "documents"
  | "training"
  | "reports"
  | "settings";

const pageComponents: Record<Page, React.FC> = {
  dashboard: Dashboard,
  leads: Leads,
  contacts: Contacts,
  pipeline: Pipeline,
  calls: Calls,
  followups: FollowUps,
  documents: Documents,
  training: Training,
  reports: Reports,
  settings: Settings,
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const PageComponent = pageComponents[currentPage];

  return (
    <DocumentsProvider>
      <Toaster position="top-right" />
      <AppLayout currentPage={currentPage} onNavigate={setCurrentPage}>
        <PageComponent />
      </AppLayout>
    </DocumentsProvider>
  );
}
