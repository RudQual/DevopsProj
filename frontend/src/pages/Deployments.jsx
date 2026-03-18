import { useApi, timeAgo, getBadgeClass } from '../hooks/useApi';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function Deployments() {
  const { data, loading, error, refetch } = useApi('/api/deployments');

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading deployments…</p></div>;
  if (error) return <div className="loading-container"><p>Error: {error}</p><button className="btn" onClick={refetch}>Retry</button></div>;

  const { deployments, frequencyByEnv } = data;

  const envColors = {
    'Production': '#f43f5e',
    'Staging': '#f59e0b',
    'Development': '#6366f1',
    'QA': '#06b6d4',
  };

  const barData = {
    labels: frequencyByEnv[0]?.series.map(d => d.date.slice(5)) || [],
    datasets: frequencyByEnv.map(env => ({
      label: env.environment,
      data: env.series.map(d => d.value),
      backgroundColor: envColors[env.environment] || '#64748b',
      borderRadius: 4,
      barPercentage: 0.7,
    }))
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#94a3b8', font: { size: 11 }, usePointStyle: true, pointStyle: 'circle', padding: 16 }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(99, 102, 241, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
      }
    },
    scales: {
      x: {
        stacked: true,
        grid: { color: 'rgba(99, 102, 241, 0.06)' },
        ticks: { color: '#64748b', font: { size: 10 } }
      },
      y: {
        stacked: true,
        grid: { color: 'rgba(99, 102, 241, 0.06)' },
        ticks: { color: '#64748b', font: { size: 10 } }
      }
    }
  };

  const counts = {
    total: deployments.length,
    success: deployments.filter(d => d.status === 'Success').length,
    rolledBack: deployments.filter(d => d.status === 'Rolled Back').length,
    failed: deployments.filter(d => d.status === 'Failed').length,
  };

  return (
    <div>
      <div className="page-header">
        <h2>🚀 Deployments</h2>
        <p>Track deployment history and frequency across environments</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card indigo">
          <div className="kpi-card-value">{counts.total}</div>
          <div className="kpi-card-label">Total Deployments</div>
        </div>
        <div className="kpi-card emerald">
          <div className="kpi-card-value" style={{ color: 'var(--accent-emerald)' }}>{counts.success}</div>
          <div className="kpi-card-label">Successful</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-card-value" style={{ color: 'var(--accent-amber)' }}>{counts.rolledBack}</div>
          <div className="kpi-card-label">Rolled Back</div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-card-value" style={{ color: 'var(--accent-rose)' }}>{counts.failed}</div>
          <div className="kpi-card-label">Failed</div>
        </div>
      </div>

      {/* Deployment Frequency Chart */}
      <div className="charts-grid">
        <div className="chart-card" style={{ gridColumn: 'span 2' }}>
          <div className="chart-card-title">📊 Deployment Frequency by Environment (14 days)</div>
          <div style={{ height: '280px' }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>

      {/* Deployments Table */}
      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">Recent Deployments</div>
          <button className="btn" onClick={refetch}>↻ Refresh</button>
        </div>
        <table className="data-table" id="deployments-table">
          <thead>
            <tr>
              <th>Deploy ID</th>
              <th>Service</th>
              <th>Version</th>
              <th>Environment</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Deployed By</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {deployments.map(d => (
              <tr key={d.id}>
                <td style={{ fontFamily: 'monospace', color: 'var(--accent-indigo)' }}>{d.id}</td>
                <td>{d.service}</td>
                <td><span className="badge medium">{d.version}</span></td>
                <td><span className="badge open">{d.environment}</span></td>
                <td>
                  <span className={`badge ${getBadgeClass(d.status)}`}>
                    <span className="badge-dot"></span>
                    {d.status}
                  </span>
                </td>
                <td>{d.duration}</td>
                <td>{d.deployedBy}</td>
                <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(d.deployedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
