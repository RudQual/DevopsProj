import { NavLink } from 'react-router-dom';

const navItems = [
  { section: 'Overview' },
  { path: '/', icon: '📊', label: 'Dashboard' },
  { section: 'DevOps' },
  { path: '/pipelines', icon: '🔧', label: 'CI/CD Pipelines' },
  { path: '/deployments', icon: '🚀', label: 'Deployments' },
  { path: '/infrastructure', icon: '🖥️', label: 'Infrastructure' },
  { path: '/incidents', icon: '🚨', label: 'Incidents' },
  { section: 'Analytics' },
  { path: '/reports', icon: '📋', label: 'Reports' },
  { section: 'User Input' },
  { path: '/manage', icon: '✏️', label: 'Manage Data' },
  { path: '/github', icon: '🔍', label: 'GitHub Lookup' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">D</div>
        <div>
          <h1>DevOps Metrics</h1>
          <span>Dashboard v1.0</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, idx) =>
          item.section ? (
            <div key={idx} className="sidebar-section-title">{item.section}</div>
          ) : (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          )
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="status-dot"></span>
          All systems operational
        </div>
      </div>
    </aside>
  );
}
