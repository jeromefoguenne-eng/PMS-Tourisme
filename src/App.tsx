import React, { useEffect, useState } from 'react';
import { AdminPanelModule } from './components/AdminPanelModule';
import { AuthModal } from './components/AuthModal';
import { CatalogModule } from './components/CatalogModule';
import { CircuitsModule } from './components/CircuitsModule';
import { CrmModule } from './components/CrmModule';
import { CurriculumModule } from './components/CurriculumModule';
import { DashboardView } from './components/DashboardView';
import { GdsModule } from './components/GdsModule';
import { LandingPage } from './components/LandingPage';
import { Layout } from './components/Layout';
import { ProjectsHubView } from './components/ProjectsHubView';
import { ReportsModule } from './components/ReportsModule';
import { ReservationsModule } from './components/ReservationsModule';
import { StaffManagementModule } from './components/StaffManagementModule';
import { TicketingModule } from './components/TicketingModule';
import { TourismInfoModule } from './components/TourismInfoModule';
import { PmsProvider, usePms } from './store/PmsContext';

const ModuleRouter: React.FC = () => {
  const { state, currentMember } = usePms();

  switch (state.activeModule) {
    case 'projects_hub':
      return <ProjectsHubView />;
    case 'dashboard':
      return <DashboardView />;
    case 'catalog':
      return <CatalogModule />;
    case 'reservations':
      return <ReservationsModule />;
    case 'crm':
      return <CrmModule />;
    case 'circuits':
      return <CircuitsModule />;
    case 'tourism_info':
      return <TourismInfoModule />;
    case 'ticketing':
      return <TicketingModule />;
    case 'gds':
      return <GdsModule />;
    case 'reports':
      return <ReportsModule />;
    case 'staff_team':
      return currentMember.employerId ? <DashboardView /> : <StaffManagementModule />;
    case 'curriculum':
      return <CurriculumModule />;
    case 'admin_panel':
      return currentMember.role === 'admin' ? <AdminPanelModule /> : <ProjectsHubView />;
    default:
      return <ProjectsHubView />;
  }
};

const AppShell: React.FC = () => {
  const { isAuthenticated } = usePms();
  const [showLanding, setShowLanding] = useState(!isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      setShowLanding(false);
    }
  }, [isAuthenticated]);

  return (
    <>
      {showLanding ? (
        <LandingPage onEnterApp={() => setShowLanding(false)} />
      ) : (
        <Layout onGoHome={() => setShowLanding(true)}>
          <ModuleRouter />
        </Layout>
      )}
      <AuthModal />
    </>
  );
};

export function App() {
  return (
    <PmsProvider>
      <AppShell />
    </PmsProvider>
  );
}

export default App;
