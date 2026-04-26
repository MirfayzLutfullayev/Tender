import { useState } from "react";

import { C } from "./theme/colors";
import { getBC } from "./utils/routing";

import { Sidebar } from "./components/Sidebar";
import { IntegrationSidebar } from "./components/IntegrationSidebar";
import { Header } from "./components/Header";

import { DashboardPage } from "./pages/Dashboard";
import { CandidatesPage } from "./pages/Candidates";
import { CandidateDetailPage } from "./pages/CandidateDetail";
import { DocumentsPage } from "./pages/Documents";
import { MezonlarPage } from "./pages/Mezonlar";
import { HisobotlarPage } from "./pages/Hisobotlar";
import { IntegratsiyaPage } from "./pages/Integratsiya";
import { NazoratPage } from "./pages/Nazorat";
import { ModullarPage } from "./pages/Modullar";

export default function App() {
  const [route, setRoute]       = useState("/");
  const [sidebarOpen, setOpen]  = useState(true);
  const [intSection, setIntSec] = useState("soliq");
  const [intTab,     setIntTab] = useState("royxatga-olish");

  const isIntegratsiya = route.startsWith("/integratsiya");

  const renderPage = () => {
    if (route === "/")                       return <DashboardPage />;
    if (route === "/nomzodlar")              return <CandidatesPage setRoute={setRoute} />;
    if (route.startsWith("/nomzodlar/"))     return <CandidateDetailPage />;
    if (route.startsWith("/hujjatlar"))      return <DocumentsPage />;
    if (route === "/mezonlar")               return <MezonlarPage />;
    if (route === "/hisobotlar")             return <HisobotlarPage />;
    if (isIntegratsiya)
      return <IntegratsiyaPage section={intSection} tab={intTab} setTab={setIntTab} />;
    if (route === "/nazorat")                return <NazoratPage />;
    if (route === "/modullar")               return <ModullarPage />;
    return <DashboardPage />;
  };

  const bc = getBC(route, isIntegratsiya ? { section: intSection, tab: intTab } : null);

  return (
    <div style={{
      display: "flex", height: "100vh",
      background: C.bg,
      fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
      overflow: "hidden",
    }}>
      {sidebarOpen && (
        <Sidebar
          route={route}
          setRoute={setRoute}
          collapsed={isIntegratsiya}
        />
      )}
      {sidebarOpen && isIntegratsiya && (
        <IntegrationSidebar
          section={intSection}
          setSection={k => { setIntSec(k); setIntTab("royxatga-olish"); }}
        />
      )}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        overflow: "hidden", minWidth: 0,
      }}>
        <Header
          bc={bc}
          onToggle={() => setOpen(p => !p)}
          setRoute={setRoute}
        />
        <div style={{ flex: 1, overflowY: "auto" }}>{renderPage()}</div>
      </div>
    </div>
  );
}
