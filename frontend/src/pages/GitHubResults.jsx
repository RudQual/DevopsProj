import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, ArcElement,
  Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

function timeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function BadgeStatus({ status }) {
  const map = { success: 'success', completed: 'success', failure: 'failed', cancelled: 'cancelled', Open: 'open', Closed: 'cancelled', Merged: 'resolved', open: 'open', closed: 'cancelled' };
  return <span className={`badge ${map[status] || 'medium'}`}><span className="badge-dot"></span>{status}</span>;
}

export default function GitHubResults() {
  const { owner, repo } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = `${owner}/${repo} — GitHub Analysis`;
    fetch(`/api/github/${owner}/${repo}`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(json => {
        if (json.error) throw new Error(json.error);
        setData(json);
        setLoading(false);
      })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [owner, repo]);

  if (loading) return (
    <div className="loading-container" style={{ minHeight: '100vh' }}>
      <div className="spinner"></div>
      <p>Fetching data from GitHub for <strong>{owner}/{repo}</strong>…</p>
    </div>
  );

  if (error) return (
    <div className="loading-container" style={{ minHeight: '100vh' }}>
      <p style={{ color: 'var(--accent-rose)' }}>❌ {error}</p>
      <a href={`https://github.com/${owner}/${repo}`} target="_blank" className="btn" rel="noreferrer">View on GitHub</a>
    </div>
  );

  const { repo: r, commits, pullRequests, issues, contributors, languages, workflows } = data;

  // Languages chart
  const totalBytes = Object.values(languages).reduce((a, b) => a + b, 0);
  const langEntries = Object.entries(languages).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const langColors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#3b82f6', '#64748b'];

  const langChart = {
    labels: langEntries.map(([name, bytes]) => `${name} (${((bytes / totalBytes) * 100).toFixed(1)}%)`),
    datasets: [{
      data: langEntries.map(([, bytes]) => bytes),
      backgroundColor: langColors.slice(0, langEntries.length),
      borderWidth: 0,
      spacing: 2,
      borderRadius: 4,
    }]
  };

  const langOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#94a3b8', font: { size: 11 }, padding: 12, usePointStyle: true, pointStyle: 'circle' }
      }
    }
  };

  // PR status chart
  const prChart = {
    labels: ['Open', 'Merged', 'Closed'],
    datasets: [{
      data: [pullRequests.open, pullRequests.merged, pullRequests.closed],
      backgroundColor: ['#06b6d4', '#10b981', '#64748b'],
      borderWidth: 0,
      borderRadius: 6,
      barPercentage: 0.6,
    }]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b' } },
      y: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b' } }
    }
  };

  return (
    <div style={{ padding: '24px 32px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>📦 {r.name}</h2>
          <p>{r.description || 'No description'}</p>
        </div>
        <a href={r.url} target="_blank" rel="noreferrer" className="btn btn-primary">🔗 View on GitHub</a>
      </div>

      {/* Repo Stats */}
      <div className="kpi-grid">
        <div className="kpi-card indigo">
          <div className="kpi-card-value">⭐ {r.stars.toLocaleString()}</div>
          <div className="kpi-card-label">Stars</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-card-value">🍴 {r.forks.toLocaleString()}</div>
          <div className="kpi-card-label">Forks</div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-card-value">🐛 {r.openIssues}</div>
          <div className="kpi-card-label">Open Issues</div>
        </div>
        <div className="kpi-card emerald">
          <div className="kpi-card-value">📏 {(r.size / 1024).toFixed(1)} MB</div>
          <div className="kpi-card-label">Repo Size</div>
        </div>
      </div>

      {/* Meta */}
      <div className="summary-grid">
        <div className="summary-item">
          <div className="summary-item-value">{r.language || '—'}</div>
          <div className="summary-item-label">Primary Language</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{r.defaultBranch}</div>
          <div className="summary-item-label">Default Branch</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{new Date(r.createdAt).toLocaleDateString()}</div>
          <div className="summary-item-label">Created</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{timeAgo(r.updatedAt)}</div>
          <div className="summary-item-label">Last Updated</div>
        </div>
      </div>

      {/* Topics */}
      {r.topics.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {r.topics.map(t => <span key={t} className="badge medium">{t}</span>)}
        </div>
      )}

      {/* Charts: Languages + PR Status */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-title">📊 Languages</div>
          <div style={{ height: 240 }}>
            {langEntries.length > 0 ? <Doughnut data={langChart} options={langOptions} /> : <p style={{ color: 'var(--text-muted)' }}>No language data</p>}
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-card-title">🔀 Pull Request Status</div>
          <div style={{ height: 240 }}>
            <Bar data={prChart} options={barOptions} />
          </div>
        </div>
      </div>

      {/* Contributors */}
      {contributors.length > 0 && (
        <div className="data-table-wrapper" style={{ marginBottom: 24 }}>
          <div className="data-table-header">
            <div className="data-table-title">👥 Top Contributors</div>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Contributor</th><th>Contributions</th></tr>
            </thead>
            <tbody>
              {contributors.map(c => (
                <tr key={c.login}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={c.avatar} alt={c.login} width={28} height={28} style={{ borderRadius: '50%' }} />
                    <span style={{ fontWeight: 600 }}>{c.login}</span>
                  </td>
                  <td>{c.contributions.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Recent Commits */}
      <div className="data-table-wrapper" style={{ marginBottom: 24 }}>
        <div className="data-table-header">
          <div className="data-table-title">📝 Recent Commits ({commits.length})</div>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>SHA</th><th>Message</th><th>Author</th><th>Time</th></tr>
          </thead>
          <tbody>
            {commits.map(c => (
              <tr key={c.sha}>
                <td style={{ fontFamily: 'monospace', color: 'var(--accent-indigo)' }}>{c.sha}</td>
                <td style={{ maxWidth: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.message}</td>
                <td>{c.author}</td>
                <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(c.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pull Requests */}
      {pullRequests.recent.length > 0 && (
        <div className="data-table-wrapper" style={{ marginBottom: 24 }}>
          <div className="data-table-header">
            <div className="data-table-title">🔀 Recent Pull Requests</div>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Title</th><th>Status</th><th>Author</th><th>Time</th></tr>
            </thead>
            <tbody>
              {pullRequests.recent.map(p => (
                <tr key={p.number}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--accent-indigo)' }}>#{p.number}</td>
                  <td style={{ maxWidth: 350, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</td>
                  <td><BadgeStatus status={p.state} /></td>
                  <td>{p.author}</td>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Issues */}
      {issues.recent.length > 0 && (
        <div className="data-table-wrapper" style={{ marginBottom: 24 }}>
          <div className="data-table-header">
            <div className="data-table-title">🐛 Recent Issues</div>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Title</th><th>Status</th><th>Labels</th><th>Time</th></tr>
            </thead>
            <tbody>
              {issues.recent.map(i => (
                <tr key={i.number}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--accent-indigo)' }}>#{i.number}</td>
                  <td style={{ maxWidth: 350, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.title}</td>
                  <td><BadgeStatus status={i.state} /></td>
                  <td>{i.labels.length > 0 ? i.labels.map(l => <span key={l} className="badge low" style={{ marginRight: 4 }}>{l}</span>) : '—'}</td>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(i.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Workflows / CI-CD */}
      {workflows.length > 0 && (
        <div className="data-table-wrapper" style={{ marginBottom: 24 }}>
          <div className="data-table-header">
            <div className="data-table-title">⚙️ CI/CD Workflow Runs</div>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Workflow</th><th>Status</th><th>Branch</th><th>Triggered By</th><th>Time</th></tr>
            </thead>
            <tbody>
              {workflows.map(w => (
                <tr key={w.id}>
                  <td style={{ fontWeight: 600 }}>{w.name}</td>
                  <td><BadgeStatus status={w.status} /></td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{w.branch}</td>
                  <td>{w.triggeredBy}</td>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(w.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
