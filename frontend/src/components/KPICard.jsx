export default function KPICard({ icon, label, value, unit, trend, color = 'indigo' }) {
  const isPositive = trend > 0;
  // For MTTR and change failure rate, negative trend is good
  const isGood = label.includes('MTTR') || label.includes('Failure')
    ? trend < 0
    : trend > 0;

  return (
    <div className={`kpi-card ${color}`}>
      <div className="kpi-card-header">
        <div className={`kpi-card-icon ${color}`}>{icon}</div>
        {trend !== undefined && (
          <span className={`kpi-trend ${isGood ? 'positive' : 'negative'}`}>
            {isPositive ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="kpi-card-value">
        {value}<span style={{ fontSize: '0.9rem', fontWeight: 500, marginLeft: '4px', color: 'var(--text-muted)' }}>{unit}</span>
      </div>
      <div className="kpi-card-label">{label}</div>
    </div>
  );
}
