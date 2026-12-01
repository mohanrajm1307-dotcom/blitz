/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import {WorkspaceLayout} from './components/WorkspaceLayout';
import {DisastraProvider, useDisastra} from './context/DisastraContext';
import {AgentControlPage} from './pages/AgentControlPage';
import {AnalysisPage} from './pages/AnalysisPage';
import {DamageAssessmentPage} from './pages/DamageAssessmentPage';
import {DashboardPage} from './pages/DashboardPage';
import {GisMapPage} from './pages/GisMapPage';
import {LandingPage} from './pages/LandingPage';
import {ReportsPage} from './pages/ReportsPage';
import {ResourcesPage} from './pages/ResourcesPage';
import {RoutesPage} from './pages/RoutesPage';

function DisastraRouter() {
  const {activePage} = useDisastra();

  if (activePage === 'landing') {
    return <LandingPage />;
  }

  return (
    <WorkspaceLayout>
      {activePage === 'dashboard' && <DashboardPage />}
      {activePage === 'analysis' && <AnalysisPage />}
      {activePage === 'damage' && <DamageAssessmentPage />}
      {activePage === 'map' && <GisMapPage />}
      {activePage === 'agents' && <AgentControlPage />}
      {activePage === 'resources' && <ResourcesPage />}
      {activePage === 'routes' && <RoutesPage />}
      {activePage === 'reports' && <ReportsPage />}
    </WorkspaceLayout>
  );
}

export default function App() {
  return (
    <DisastraProvider>
      <DisastraRouter />
    </DisastraProvider>
  );
}
