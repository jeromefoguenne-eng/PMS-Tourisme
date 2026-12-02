import React, { useEffect, useState } from 'react';
import { AdminPanelModule } from './components/AdminPanelModule';
import { AuthModal } from './components/AuthModal';
import { CatalogModule } from './components/CatalogModule';
import { CircuitsModule } from './components/CircuitsModule';
import { CrmModule } from './components/CrmModule';
import { CurriculumModule } from './components/CurriculumModule';
import { DashboardView } from './components/DashboardView';
import { DemoAnimationOverlay } from './components/DemoAnimationOverlay';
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
  const { isAuthenticated, state } = usePms();
  const [showLanding, setShowLanding] = useState(!isAuthenticated);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [showDemoOverlay, setShowDemoOverlay] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      setShowLanding(false);
      setIsDemoMode(false);
      setShowDemoOverlay(false);
    }
  }, [isAuthenticated]);

  // Trigger interactive animation every time a tab is clicked in Demo mode
  useEffect(() => {
    if (isDemoMode && !showLanding) {
      setShowDemoOverlay(true);
    }
  }, [state.activeModule, isDemoMode, showLanding]);

  const handleStartDemo = () => {
    setIsDemoMode(true);
    setShowDemoOverlay(true);
    setShowLanding(false);
  };

  const handleExitDemo = () => {
    setIsDemoMode(false);
    setShowDemoOverlay(false);
    setShowLanding(true);
  };

  return (
    <>
      {showLanding ? (
        <LandingPage
          onEnterApp={() => {
            setIsDemoMode(false);
            setShowLanding(false);
          }}
          onStartDemo={handleStartDemo}
        />
      ) : (
        <Layout
          onGoHome={() => setShowLanding(true)}
          isDemoMode={isDemoMode}
          onExitDemo={handleExitDemo}
        >
          <ModuleRouter />
          {isDemoMode && showDemoOverlay && (
            <DemoAnimationOverlay
              activeModule={state.activeModule}
              onClose={() => setShowDemoOverlay(false)}
            />
          )}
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
