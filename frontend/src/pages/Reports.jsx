import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

export default function Reports() {
  const overview = useApi('/api/overview');
  const pipelines = useApi('/api/pipelines');
  const deployments = useApi('/api/deployments');
  const incidents = useApi('/api/incidents');
  const git = useApi('/api/git-analytics');

  const loading = overview.loading || pipelines.loading || deployments.loading || incidents.loading || git.loading;
  const error = overview.error || pipelines.error || deployments.error || incidents.error || git.error;

  const [exporting, setExporting] = useState(false);

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading reports…</p></div>;
  if (error) return <div className="loading-container"><p>Error: {error}</p></div>;

  const ov = overview.data;
  const pl = pipelines.data;
  const dep = deployments.data;
  const inc = incidents.data;
  const ga = git.data;

  // Generate CSV
  const exportCSV = () => {
    setExporting(true);
    const rows = [
      ['Metric', 'Value', 'Unit'],
      ['Deployment Frequency', ov.dora.deploymentFrequency.value, ov.dora.deploymentFrequency.unit],
      ['Lead Time', ov.dora.leadTime.value, ov.dora.leadTime.unit],
      ['MTTR', ov.dora.mttr.value, ov.dora.mttr.unit],
      ['Change Failure Rate', ov.dora.changeFailureRate.value, ov.dora.changeFailureRate.unit],
      ['Total Deployments (30d)', ov.summary.totalDeployments, ''],
      ['Active Pipelines', ov.summary.activePipelines, ''],
      ['Open Incidents', ov.summary.openIncidents, ''],
      ['Uptime', ov.summary.uptimePercent, '%'],
      ['Pipelines Passed', ov.pipelineSuccess.passed, ''],
      ['Pipelines Failed', ov.pipelineSuccess.failed, ''],
      ['Open PRs', ga.pullRequests.open, ''],
      ['Merged PRs', ga.pullRequests.merged, ''],
      ['Avg Review Time', ga.pullRequests.avgReviewTime, ''],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devops-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setExporting(false), 1000);
  };

  // Commit activity chart
  const commitChart = {
    labels: ga.commitActivity.map(d => d.date.slice(5)),
    datasets: [{
      label: 'Commits',
      data: ga.commitActivity.map(d => d.value),
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      fill: true, tension: 0.4, pointRadius: 2,
    }]
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } },
      y: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } }
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>📋 Reports & Analytics</h2>
          <p>Comprehensive DevOps performance summary and Git analytics</p>
        </div>
        <button className="btn btn-primary" onClick={exportCSV} disabled={exporting} id="export-csv-btn">
          {exporting ? '✓ Exported!' : '📥 Export CSV'}
        </button>
      </div>

      {/* DORA Summary */}
      <div className="kpi-grid">
        <div className="kpi-card indigo">
          <div className="kpi-card-header"><div className="kpi-card-icon indigo">🚀</div></div>
          <div className="kpi-card-value">{ov.dora.deploymentFrequency.value}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 4 }}>/day</span></div>
          <div className="kpi-card-label">Deployment Frequency</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-card-header"><div className="kpi-card-icon cyan">⏱️</div></div>
          <div className="kpi-card-value">{ov.dora.leadTime.value}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 4 }}>hrs</span></div>
          <div className="kpi-card-label">Lead Time</div>
        </div>
        <div className="kpi-card emerald">
          <div className="kpi-card-header"><div className="kpi-card-icon emerald">🔄</div></div>
          <div className="kpi-card-value">{ov.dora.mttr.value}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 4 }}>hrs</span></div>
          <div className="kpi-card-label">MTTR</div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-card-header"><div className="kpi-card-icon rose">⚠️</div></div>
          <div className="kpi-card-value">{ov.dora.changeFailureRate.value}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 4 }}>%</span></div>
          <div className="kpi-card-label">Change Failure Rate</div>
        </div>
      </div>

      {/* Git Analytics */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-title">🔀 Commit Activity (30 days)</div>
          <div style={{ height: '240px' }}>
            <Line data={commitChart} options={chartOptions} />
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-card-title">📂 Git Summary</div>
          <div style={{ padding: '10px 0' }}>
            <div className="summary-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="summary-item">
                <div className="summary-item-value" style={{ color: 'var(--accent-emerald)' }}>{ga.pullRequests.open}</div>
                <div className="summary-item-label">Open PRs</div>
              </div>
              <div className="summary-item">
                <div className="summary-item-value" style={{ color: 'var(--accent-indigo)' }}>{ga.pullRequests.merged}</div>
                <div className="summary-item-label">Merged PRs</div>
              </div>
              <div className="summary-item">
                <div className="summary-item-value">{ga.branches.total}</div>
                <div className="summary-item-label">Total Branches</div>
              </div>
              <div className="summary-item">
                <div className="summary-item-value">{ga.pullRequests.avgReviewTime}</div>
                <div className="summary-item-label">Avg Review Time</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Contributors */}
      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">👥 Top Contributors</div>
        </div>
        <table className="data-table" id="contributors-table">
          <thead>
            <tr>
              <th>Developer</th>
              <th>Commits</th>
              <th>Additions</th>
              <th>Deletions</th>
              <th>Net</th>
            </tr>
          </thead>
          <tbody>
            {ga.topContributors.map(c => (
              <tr key={c.name}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>{c.commits}</td>
                <td style={{ color: 'var(--accent-emerald)' }}>+{c.additions}</td>
                <td style={{ color: 'var(--accent-rose)' }}>-{c.deletions}</td>
                <td style={{ fontWeight: 600, color: c.additions - c.deletions > 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                  {c.additions - c.deletions > 0 ? '+' : ''}{c.additions - c.deletions}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
