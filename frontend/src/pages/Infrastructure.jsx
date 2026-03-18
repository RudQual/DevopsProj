import { useApi, getBadgeClass } from '../hooks/useApi';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

function GaugeCircle({ value, max, label, unit, color }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const percent = Math.min(value / max, 1);
  const offset = circumference * (1 - percent);

  const strokeColor = percent > 0.85 ? '#f43f5e' : percent > 0.65 ? '#f59e0b' : color;

  return (
    <div className="gauge-card">
      <div className="gauge-circle">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle className="gauge-bg" cx="60" cy="60" r={radius} />
          <circle
            className="gauge-fill"
            cx="60" cy="60" r={radius}
            stroke={strokeColor}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="gauge-value" style={{ color: strokeColor }}>
          {typeof value === 'number' && value % 1 !== 0 ? value.toFixed(1) : value}
        </div>
      </div>
      <div className="gauge-label">{label}</div>
      <div className="gauge-detail">{value}{unit} / {max}{unit}</div>
    </div>
  );
}

export default function Infrastructure() {
  const { data, loading, error, refetch } = useApi('/api/infrastructure');

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading infrastructure…</p></div>;
  if (error) return <div className="loading-container"><p>Error: {error}</p><button className="btn" onClick={refetch}>Retry</button></div>;

  const { cluster, containers, nodes, pods, namespaces } = data;

  const cpuChart = {
    labels: cluster.cpu.series.map((_, i) => `${24 - i}h`),
    datasets: [{
      label: 'CPU %',
      data: cluster.cpu.series.map(d => d.value),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true, tension: 0.4, pointRadius: 1,
    }]
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b', font: { size: 9 } } },
      y: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#64748b', font: { size: 9 } }, min: 0, max: 100 }
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>🖥️ Infrastructure Monitoring</h2>
        <p>Cluster resources, container health, and system performance</p>
      </div>

      {/* Cluster Summary */}
      <div className="summary-grid">
        <div className="summary-item">
          <div className="summary-item-value">{nodes}</div>
          <div className="summary-item-label">Cluster Nodes</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{pods}</div>
          <div className="summary-item-label">Running Pods</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{namespaces}</div>
          <div className="summary-item-label">Namespaces</div>
        </div>
        <div className="summary-item">
          <div className="summary-item-value">{containers.filter(c => c.status === 'Running').length}/{containers.length}</div>
          <div className="summary-item-label">Healthy Containers</div>
        </div>
      </div>

      {/* Resource Gauges */}
      <div className="gauge-grid">
        <GaugeCircle value={cluster.cpu.used} max={cluster.cpu.total} label="CPU Usage" unit="%" color="#6366f1" />
        <GaugeCircle value={cluster.memory.used} max={cluster.memory.total} label="Memory" unit=" GB" color="#06b6d4" />
        <GaugeCircle value={cluster.disk.used} max={cluster.disk.total} label="Disk" unit=" GB" color="#8b5cf6" />
        <GaugeCircle value={cluster.network.inbound} max={500} label="Network In" unit=" MB/s" color="#10b981" />
      </div>

      {/* CPU Time Series */}
      <div className="charts-grid">
        <div className="chart-card" style={{ gridColumn: 'span 2' }}>
          <div className="chart-card-title">📈 CPU Usage (24h)</div>
          <div style={{ height: '200px' }}>
            <Line data={cpuChart} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Container Table */}
      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">🐳 Container Status</div>
          <button className="btn" onClick={refetch}>↻ Refresh</button>
        </div>
        <table className="data-table" id="containers-table">
          <thead>
            <tr>
              <th>Container</th>
              <th>Status</th>
              <th>CPU</th>
              <th>Memory</th>
              <th>Restarts</th>
              <th>Uptime</th>
              <th>Image</th>
            </tr>
          </thead>
          <tbody>
            {containers.map(c => (
              <tr key={c.name}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>
                  <span className={`badge ${getBadgeClass(c.status)}`}>
                    <span className="badge-dot"></span>
                    {c.status}
                  </span>
                </td>
                <td>{c.cpu}%</td>
                <td>{c.memory} / {c.memoryLimit} MB</td>
                <td style={{ color: c.restarts > 5 ? 'var(--accent-rose)' : 'inherit' }}>{c.restarts}</td>
                <td>{c.uptime}</td>
                <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.image}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
