export default function AnalyticsPanel({ analytics }) {
  const { overview, byCarrier, recentActivity } = analytics;

  const metrics = [
    {
      label: 'Total Shipments',
      value: overview.totalShipments,
      color: 'var(--primary)',
      icon: '📦'
    },
    {
      label: 'In Transit',
      value: overview.inTransit,
      color: 'var(--warning)',
      icon: '🚚'
    },
    {
      label: 'Delivered',
      value: overview.delivered,
      color: 'var(--success)',
      icon: '✅'
    },
    {
      label: 'Delayed',
      value: overview.delayed,
      color: 'var(--danger)',
      icon: '⚠️'
    }
  ];

  return (
    <div className="animate-slide-in">
      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        {metrics.map(metric => (
          <div
            key={metric.label}
            className="glass"
            style={{
              padding: '24px',
              borderRadius: '12px',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>{metric.icon}</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
              {metric.label}
            </div>
            <div style={{ fontSize: '32px', fontWeight: '800', color: metric.color }}>
              {metric.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* Performance Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <div className="glass" style={{ padding: '24px', borderRadius: '12px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            Delivery Performance
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Average Delivery Time
              </div>
              <div style={{ fontSize: '24px', fontWeight: '700' }}>
                {overview.avgDeliveryTimeHours ? `${overview.avgDeliveryTimeHours}h` : 'N/A'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                On-Time Rate
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--success)' }}>
                  {overview.onTimePercentage || 'N/A'}
                </div>
                {overview.onTimePercentage && <span style={{ fontSize: '14px' }}>%</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="glass" style={{ padding: '24px', borderRadius: '12px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            Carriers Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {byCarrier.slice(0, 5).map(carrier => (
              <div key={carrier.carrier} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: '500' }}>{carrier.carrier}</span>
                <span style={{ 
                  fontSize: '14px', 
                  fontWeight: '600',
                  color: 'var(--primary)',
                  padding: '4px 12px',
                  background: 'rgba(0, 102, 255, 0.1)',
                  borderRadius: '12px'
                }}>
                  {carrier.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Chart */}
      {recentActivity.length > 0 && (
        <div className="glass" style={{ padding: '24px', borderRadius: '12px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            Recent Activity (7 Days)
          </h3>
          <div style={{ 
            display: 'flex', 
            alignItems: 'flex-end', 
            gap: '8px', 
            height: '200px',
            padding: '16px 0'
          }}>
            {recentActivity.map((day, i) => {
              const maxCount = Math.max(...recentActivity.map(d => d.count));
              const height = (day.count / maxCount) * 100;

              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: `${height}%`,
                      background: 'linear-gradient(180deg, var(--primary), var(--secondary))',
                      borderRadius: '4px',
                      transition: 'height 0.3s ease',
                      minHeight: '4px'
                    }}
                  ></div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
