import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Pipelines from './pages/Pipelines';
import Deployments from './pages/Deployments';
import Infrastructure from './pages/Infrastructure';
import Incidents from './pages/Incidents';
import Reports from './pages/Reports';
import ManageData from './pages/ManageData';
import GitHubLookup from './pages/GitHubLookup';
import GitHubResults from './pages/GitHubResults';

export default function App() {
  const location = useLocation();
  const isResultsPage = location.pathname.startsWith('/github-results');

  // GitHub results open in a new tab — render without sidebar
  if (isResultsPage) {
    return (
      <Routes>
        <Route path="/github-results/:owner/:repo" element={<GitHubResults />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pipelines" element={<Pipelines />} />
          <Route path="/deployments" element={<Deployments />} />
          <Route path="/infrastructure" element={<Infrastructure />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/manage" element={<ManageData />} />
          <Route path="/github" element={<GitHubLookup />} />
        </Routes>
      </main>
    </div>
  );
}
