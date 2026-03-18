import { useState } from 'react';

const SERVICES = ['api-gateway', 'auth-service', 'user-service', 'payment-service', 'notification-service', 'analytics-engine', 'search-service', 'cdn-worker'];
const ENVIRONMENTS = ['Production', 'Staging', 'Development', 'QA'];
const SEVERITY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];
const PIPELINE_STATUSES = ['Success', 'Failed', 'Running', 'Cancelled'];
const DEPLOYMENT_STATUSES = ['Success', 'Failed', 'Rolled Back', 'In Progress'];
const INCIDENT_STATUSES = ['Open', 'Investigating', 'Resolved'];

function Toast({ message, onClose }) {
  return (
    <div className="toast-success" onAnimationEnd={onClose}>
      <span>✅</span> {message}
    </div>
  );
}

function FormSection({ title, icon, children, isOpen, onToggle }) {
  return (
    <div className="form-card">
      <div className="form-card-header" onClick={onToggle}>
        <div className="form-card-title">
          <span>{icon}</span> {title}
        </div>
        <span className={`form-card-chevron ${isOpen ? 'open' : ''}`}>▾</span>
      </div>
      {isOpen && <div className="form-card-body">{children}</div>}
    </div>
  );
}

export default function ManageData() {
  const [openSection, setOpenSection] = useState('pipeline');
  const [toast, setToast] = useState(null);
  const [userCounts, setUserCounts] = useState({ pipelines: 0, deployments: 0, incidents: 0 });

  // Pipeline form
  const [plService, setPlService] = useState(SERVICES[0]);
  const [plBranch, setPlBranch] = useState('main');
  const [plTriggeredBy, setPlTriggeredBy] = useState('');
  const [plStatus, setPlStatus] = useState('Success');

  // Deployment form
  const [depService, setDepService] = useState(SERVICES[0]);
  const [depVersion, setDepVersion] = useState('');
  const [depEnv, setDepEnv] = useState('Production');
  const [depStatus, setDepStatus] = useState('Success');
  const [depBy, setDepBy] = useState('');

  // Incident form
  const [incTitle, setIncTitle] = useState('');
  const [incSeverity, setIncSeverity] = useState('Medium');
  const [incService, setIncService] = useState(SERVICES[0]);
  const [incAssignee, setIncAssignee] = useState('');
  const [incStatus, setIncStatus] = useState('Open');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const refreshCounts = () => {
    fetch('/api/user-data')
      .then(r => r.json())
      .then(d => setUserCounts({
        pipelines: d.pipelines.length,
        deployments: d.deployments.length,
        incidents: d.incidents.length,
      }))
      .catch(() => {});
  };

  // Load counts on mount
  useState(() => { refreshCounts(); });

  const submitPipeline = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/pipelines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service: plService, branch: plBranch, triggeredBy: plTriggeredBy || undefined, status: plStatus }),
    });
    if (res.ok) {
      showToast('Pipeline added! View it on the Pipelines page.');
      setPlBranch('main'); setPlTriggeredBy('');
      refreshCounts();
    }
  };

  const submitDeployment = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/deployments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service: depService, version: depVersion || undefined, environment: depEnv, status: depStatus, deployedBy: depBy || undefined }),
    });
    if (res.ok) {
      showToast('Deployment added! View it on the Deployments page.');
      setDepVersion(''); setDepBy('');
      refreshCounts();
    }
  };

  const submitIncident = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: incTitle, severity: incSeverity, service: incService, assignee: incAssignee || undefined, status: incStatus }),
    });
    if (res.ok) {
      showToast('Incident added! View it on the Incidents page.');
      setIncTitle(''); setIncAssignee('');
      refreshCounts();
    }
  };

  const clearAll = async () => {
    if (!confirm('Clear all manually entered data?')) return;
    await fetch('/api/user-data', { method: 'DELETE' });
    showToast('All user data cleared.');
    refreshCounts();
  };

  const toggle = (section) => setOpenSection(prev => prev === section ? null : section);

  return (
    <div>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>✏️ Manage Data</h2>
          <p>Manually add pipelines, deployments, and incidents — they appear alongside demo data</p>
        </div>
        <button className="btn btn-danger" onClick={clearAll} id="clear-all-btn">
          🗑️ Clear All User Data
        </button>
      </div>

      {/* User data summary */}
      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        <div className="kpi-card indigo">
          <div className="kpi-card-value">{userCounts.pipelines}</div>
          <div className="kpi-card-label">Your Pipelines</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-card-value">{userCounts.deployments}</div>
          <div className="kpi-card-label">Your Deployments</div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-card-value">{userCounts.incidents}</div>
          <div className="kpi-card-label">Your Incidents</div>
        </div>
      </div>

      {/* Pipeline Form */}
      <FormSection title="Add Pipeline" icon="🔧" isOpen={openSection === 'pipeline'} onToggle={() => toggle('pipeline')}>
        <form onSubmit={submitPipeline}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Service *</label>
              <select className="form-select" value={plService} onChange={e => setPlService(e.target.value)}>
                {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Branch</label>
              <input className="form-input" value={plBranch} onChange={e => setPlBranch(e.target.value)} placeholder="e.g. main" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Triggered By</label>
              <input className="form-input" value={plTriggeredBy} onChange={e => setPlTriggeredBy(e.target.value)} placeholder="e.g. Your Name" />
            </div>
            <div className="form-group">
              <label className="form-label">Status *</label>
              <select className="form-select" value={plStatus} onChange={e => setPlStatus(e.target.value)}>
                {PIPELINE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" id="add-pipeline-btn">+ Add Pipeline</button>
        </form>
      </FormSection>

      {/* Deployment Form */}
      <FormSection title="Add Deployment" icon="🚀" isOpen={openSection === 'deployment'} onToggle={() => toggle('deployment')}>
        <form onSubmit={submitDeployment}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Service *</label>
              <select className="form-select" value={depService} onChange={e => setDepService(e.target.value)}>
                {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Version</label>
              <input className="form-input" value={depVersion} onChange={e => setDepVersion(e.target.value)} placeholder="e.g. v2.1.0" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Environment *</label>
              <select className="form-select" value={depEnv} onChange={e => setDepEnv(e.target.value)}>
                {ENVIRONMENTS.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status *</label>
              <select className="form-select" value={depStatus} onChange={e => setDepStatus(e.target.value)}>
                {DEPLOYMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Deployed By</label>
              <input className="form-input" value={depBy} onChange={e => setDepBy(e.target.value)} placeholder="e.g. Your Name" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" id="add-deployment-btn">+ Add Deployment</button>
        </form>
      </FormSection>

      {/* Incident Form */}
      <FormSection title="Add Incident" icon="🚨" isOpen={openSection === 'incident'} onToggle={() => toggle('incident')}>
        <form onSubmit={submitIncident}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Title *</label>
              <input className="form-input" value={incTitle} onChange={e => setIncTitle(e.target.value)} placeholder="e.g. High CPU Usage" required />
            </div>
            <div className="form-group">
              <label className="form-label">Severity *</label>
              <select className="form-select" value={incSeverity} onChange={e => setIncSeverity(e.target.value)}>
                {SEVERITY_LEVELS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Service *</label>
              <select className="form-select" value={incService} onChange={e => setIncService(e.target.value)}>
                {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <input className="form-input" value={incAssignee} onChange={e => setIncAssignee(e.target.value)} placeholder="e.g. Your Name" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={incStatus} onChange={e => setIncStatus(e.target.value)}>
                {INCIDENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" id="add-incident-btn">+ Add Incident</button>
        </form>
      </FormSection>
    </div>
  );
}
