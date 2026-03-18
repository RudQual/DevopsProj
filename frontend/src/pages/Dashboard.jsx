import { useApi } from '../hooks/useApi';
import KPICard from '../components/KPICard';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, BarElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, BarElement, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      borderColor: 'rgba(99, 102, 241, 0.2)',
      borderWidth: 1,
      cornerRadius: 8,
      padding: 10,
    }
  },
  scales: {
    x: {
      grid: { color: 'rgba(99, 102, 241, 0.06)' },
      ticks: { color: '#64748b', font: { size: 10 } }
    },
    y: {
      grid: { color: 'rgba(99, 102, 241, 0.06)' },
      ticks: { color: '#64748b', font: { size: 10 } }
    }
  }
};

export default function Dashboard() {
  const { data, loading, error, refetch } = useApi('/api/overview');

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading dashboard…</p></div>;
  if (error) return <div className="loading-container"><p>Error: {error}</p><button className="btn" onClick={refetch}>Retry</button></div>;

  const { dora, summary, pipelineSuccess } = data;

  // Line chart data
  const deployFreqChart = {
    labels: dora.deploymentFrequency.series.map(d => d.date.slice(5)),
    datasets: [{
      label: 'Deployments',
      data: dora.deploymentFrequency.series.map(d => d.value),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 2,
      pointHoverRadius: 5,
    }]
  };

  // Doughnut chart data
  const pipelineChart = {
    labels: ['Passed', 'Failed', 'Cancelled'],
    datasets: [{
      data: [pipelineSuccess.passed, pipelineSuccess.failed, pipelineSuccess.cancelled],
      backgroundColor: ['#10b981', '#f43f5e', '#64748b'],
      borderColor: 'transparent',
      borderWidth: 0,
      spacing: 3,
      borderRadius: 4,
    }]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', font: { size: 11 }, padding: 16, usePointStyle: true, pointStyle: 'circle' }
      },
      tooltip: chartDefaults.plugins.tooltip
    }
  };

  // Lead time chart
  const leadTimeChart = {
    labels: dora.leadTime.series.map(d => d.date.slice(5)),
    datasets: [{
      label: 'Lead Time (hrs)',
      data: dora.leadTime.series.map(d => d.value),
      borderColor: '#06b6d4',
      backgroundColor: 'rgba(6, 182, 212, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 2,
      pointHoverRadius: 5,
    }]
  };

  return (
    <div>
      <div className="page-header">
        <h2>📊 Dashboard Overview</h2>
        <p>Real-time DevOps metrics and DORA performance indicators</p>
      </div>

      {/* DORA KPI Cards */}
      <div className="kpi-grid">
        <KPICard icon="🚀" label="Deployment Frequency" value={dora.deploymentFrequency.value} unit={dora.deploymentFrequency.unit} trend={dora.deploymentFrequency.trend} color="indigo" />
        <KPICard icon="⏱️" label="Lead Time for Changes" value={dora.leadTime.value} unit={dora.leadTime.unit} trend={dora.leadTime.trend} color="cyan" />
        <KPICard icon="🔄" label="Mean Time to Recovery" value={dora.mttr.value} unit={dora.mttr.unit} trend={dora.mttr.trend} color="emerald" />
        <KPICard icon="⚠️" label="Change Failure Rate" value={dora.changeFailureRate.value} unit={dora.changeFailureRate.unit} trend={dora.changeFailureRate.trend} color="rose" />
      </div>

      {/* Summary Stats */}
      <div className="summary-grid">
        <div className="summary-item">
          <div className="summary-item-value">{summary.totalDeployments}</div>
          <div className="summary-item-label">Total Deployments (30d)</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{summary.activePipelines}</div>
          <div className="summary-item-label">Active Pipelines</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value" style={{ color: summary.openIncidents > 3 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>{summary.openIncidents}</div>
          <div className="summary-item-label">Open Incidents</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{summary.uptimePercent}%</div>
          <div className="summary-item-label">Uptime</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{summary.totalServices}</div>
          <div className="summary-item-label">Services</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{summary.containersRunning}</div>
          <div className="summary-item-label">Containers Running</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-title">📈 Deployment Frequency (30 days)</div>
          <div style={{ height: '260px' }}>
            <Line data={deployFreqChart} options={chartDefaults} />
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-card-title">🎯 Pipeline Success Rate</div>
          <div style={{ height: '260px' }}>
            <Doughnut data={pipelineChart} options={doughnutOptions} />
          </div>
        </div>
        <div className="chart-card" style={{ gridColumn: 'span 2' }}>
          <div className="chart-card-title">⏱️ Lead Time for Changes (30 days)</div>
          <div style={{ height: '220px' }}>
            <Line data={leadTimeChart} options={chartDefaults} />
          </div>
        </div>
      </div>
    </div>
  );
}
