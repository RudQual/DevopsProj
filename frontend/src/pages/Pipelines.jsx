import { useApi, timeAgo, getBadgeClass } from '../hooks/useApi';

export default function Pipelines() {
  const { data, loading, error, refetch } = useApi('/api/pipelines');

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading pipelines…</p></div>;
  if (error) return <div className="loading-container"><p>Error: {error}</p><button className="btn" onClick={refetch}>Retry</button></div>;

  const pipelines = data;

  const counts = {
    total: pipelines.length,
    success: pipelines.filter(p => p.status === 'Success').length,
    failed: pipelines.filter(p => p.status === 'Failed').length,
    running: pipelines.filter(p => p.status === 'Running').length,
  };

  return (
    <div>
      <div className="page-header">
        <h2>🔧 CI/CD Pipelines</h2>
        <p>Monitor build, test, and deployment pipeline executions</p>
      </div>

      {/* Quick Stats */}
      <div className="kpi-grid">
        <div className="kpi-card indigo">
          <div className="kpi-card-value">{counts.total}</div>
          <div className="kpi-card-label">Total Pipelines</div>
        </div>
        <div className="kpi-card emerald">
          <div className="kpi-card-value" style={{ color: 'var(--accent-emerald)' }}>{counts.success}</div>
          <div className="kpi-card-label">Successful</div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-card-value" style={{ color: 'var(--accent-rose)' }}>{counts.failed}</div>
          <div className="kpi-card-label">Failed</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-card-value" style={{ color: 'var(--accent-cyan)' }}>{counts.running}</div>
          <div className="kpi-card-label">Running</div>
        </div>
      </div>

      {/* Pipeline Table */}
      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">Recent Pipeline Runs</div>
          <button className="btn" onClick={refetch}>↻ Refresh</button>
        </div>
        <table className="data-table" id="pipelines-table">
          <thead>
            <tr>
              <th>Pipeline ID</th>
              <th>Service</th>
              <th>Branch</th>
              <th>Stages</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Triggered By</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {pipelines.map(p => (
              <tr key={p.id}>
                <td style={{ fontFamily: 'monospace', color: 'var(--accent-indigo)' }}>{p.id}</td>
                <td>{p.service}</td>
                <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{p.branch}</td>
                <td>
                  <div className="stage-pills">
                    {p.stages.map((s, i) => (
                      <div
                        key={i}
                        className={`stage-pill ${s.status.toLowerCase()}`}
                        title={`${s.name}: ${s.status}${s.duration ? ` (${s.duration})` : ''}`}
                      />
                    ))}
                  </div>
                </td>
                <td>
                  <span className={`badge ${getBadgeClass(p.status)}`}>
                    <span className="badge-dot"></span>
                    {p.status}
                  </span>
                </td>
                <td>{p.duration || '—'}</td>
                <td>{p.triggeredBy}</td>
                <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(p.triggeredAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
