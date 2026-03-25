export default function ShipmentList({ shipments, onShipmentClick }) {
  const getStatusColor = (status) => {
    const colors = {
      pending: 'var(--text-secondary)',
      picked_up: 'var(--warning)',
      in_transit: 'var(--primary)',
      customs: 'var(--secondary)',
      out_for_delivery: 'var(--warning)',
      delivered: 'var(--success)',
      delayed: 'var(--danger)'
    };
    return colors[status] || 'var(--text-secondary)';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pending',
      picked_up: 'Picked Up',
      in_transit: 'In Transit',
      customs: 'Customs',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered',
      delayed: 'Delayed'
    };
    return labels[status] || status;
  };

  if (shipments.length === 0) {
    return (
      <div className="glass" style={{
        padding: '64px',
        borderRadius: '12px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📦</div>
        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>
          No Shipments Yet
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Create your first shipment to start tracking
        </p>
      </div>
    );
  }

  return (
    <div className="animate-slide-in">
      <div style={{
        display: 'grid',
        gap: '16px'
      }}>
        {shipments.map(shipment => (
          <div
            key={shipment.id}
            className="glass"
            onClick={() => onShipmentClick(shipment)}
            style={{
              padding: '24px',
              borderRadius: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              border: '1px solid transparent'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateX(8px)';
              e.currentTarget.style.borderColor = 'var(--primary)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    {shipment.tracking_number}
                  </span>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600',
                    background: `${getStatusColor(shipment.status)}20`,
                    color: getStatusColor(shipment.status)
                  }}>
                    {getStatusLabel(shipment.status)}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                  marginTop: '16px'
                }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Origin
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>{shipment.origin}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Destination
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>{shipment.destination}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Carrier
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>{shipment.carrier}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Weight
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>{shipment.weight_kg} kg</div>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  ETA
                </div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>
                  {new Date(shipment.estimated_delivery).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
