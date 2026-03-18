import { useApi, timeAgo, getBadgeClass } from '../hooks/useApi';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export default function Incidents() {
  const { data, loading, error, refetch } = useApi('/api/incidents');

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading incidents…</p></div>;
  if (error) return <div className="loading-container"><p>Error: {error}</p><button className="btn" onClick={refetch}>Retry</button></div>;

  const { incidents, mttrTrend, bySeverity } = data;

  const openCount = incidents.filter(i => i.status !== 'Resolved').length;
  const resolvedCount = incidents.filter(i => i.status === 'Resolved').length;
  const avgMttr = incidents.filter(i => i.mttr).map(i => parseInt(i.mttr)).reduce((a, b) => a + b, 0) / (resolvedCount || 1);

  // MTTR Trend Chart
  const mttrChart = {
    labels: mttrTrend.map(d => d.date.slice(5)),
    datasets: [{
      label: 'MTTR (min)',
      data: mttrTrend.map(d => d.value),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true, tension: 0.4, pointRadius: 2,
    }]
  };

  // Severity Bar Chart
  const severityChart = {
    labels: Object.keys(bySeverity),
    datasets: [{
      label: 'Incidents',
      data: Object.values(bySeverity),
      backgroundColor: ['#f43f5e', '#f59e0b', '#3b82f6', '#8b5cf6'],
      borderRadius: 6,
      barPercentage: 0.5,
    }]
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false },
      tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: 'rgba(99,102,241,0.2)', borderWidth: 1, cornerRadius: 8 }
    },
    scales: {
      x: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } },
      y: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } }
    }
  };

  const barOptions = {
    ...chartOptions,
    indexAxis: 'y',
  };

  return (
    <div>
      <div className="page-header">
        <h2>🚨 Incidents & Alerts</h2>
        <p>Track, triage, and resolve production incidents</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card rose">
          <div className="kpi-card-value" style={{ color: 'var(--accent-rose)' }}>{openCount}</div>
          <div className="kpi-card-label">Open Incidents</div>
        </div>
        <div className="kpi-card emerald">
          <div className="kpi-card-value" style={{ color: 'var(--accent-emerald)' }}>{resolvedCount}</div>
          <div className="kpi-card-label">Resolved</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-card-value">{Math.round(avgMttr)}</div>
          <div className="kpi-card-label">Avg MTTR (min)</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-card-value" style={{ color: 'var(--accent-amber)' }}>{bySeverity.Critical + bySeverity.High}</div>
          <div className="kpi-card-label">High Priority</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-title">📉 MTTR Trend (14 days)</div>
          <div style={{ height: '240px' }}>
            <Line data={mttrChart} options={chartOptions} />
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-card-title">📊 Incidents by Severity</div>
          <div style={{ height: '240px' }}>
            <Bar data={severityChart} options={barOptions} />
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">Incident Log</div>
          <button className="btn" onClick={refetch}>↻ Refresh</button>
        </div>
        <table className="data-table" id="incidents-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Service</th>
              <th>Assignee</th>
              <th>MTTR</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map(inc => (
              <tr key={inc.id}>
                <td style={{ fontFamily: 'monospace', color: 'var(--accent-indigo)' }}>{inc.id}</td>
                <td style={{ fontWeight: 500 }}>{inc.title}</td>
                <td>
                  <span className={`badge ${getBadgeClass(inc.severity)}`}>
                    {inc.severity}
                  </span>
                </td>
                <td>
                  <span className={`badge ${getBadgeClass(inc.status)}`}>
                    <span className="badge-dot"></span>
                    {inc.status}
                  </span>
                </td>
                <td>{inc.service}</td>
                <td>{inc.assignee}</td>
                <td>{inc.mttr || '—'}</td>
                <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{timeAgo(inc.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
