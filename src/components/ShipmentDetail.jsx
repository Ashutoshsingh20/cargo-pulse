import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { apiClient } from '../utils/api';

export default function ShipmentDetail({ shipment, onBack }) {
  const { token } = useAuth();
  const { socket } = useSocket();
  const [details, setDetails] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShipmentDetails();

    if (socket) {
      socket.emit('subscribe_shipment', shipment.id);

      socket.on('tracking_update', (update) => {
        if (update.shipmentId === shipment.id) {
          handleTrackingUpdate(update);
        }
      });

      return () => {
        socket.emit('unsubscribe_shipment', shipment.id);
        socket.off('tracking_update');
      };
    }
  }, [shipment.id, socket]);

  const loadShipmentDetails = async () => {
    try {
      const data = await apiClient.get(`/shipments/${shipment.id}`, token);
      setDetails(data.shipment);
      setEvents(data.events || []);
    } catch (error) {
      console.error('Failed to load shipment details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackingUpdate = (update) => {
    console.log('Real-time update received:', update);
    
    // Update shipment details
    setDetails(prev => ({
      ...prev,
      status: update.status,
      current_location: update.location,
      updated_at: update.timestamp
    }));

    // Add new event
    setEvents(prev => [...prev, {
      id: Date.now().toString(),
      timestamp: update.timestamp,
      location: update.location,
      status_code: update.status.toUpperCase(),
      description: update.description,
      latitude: update.coordinates?.latitude,
      longitude: update.coordinates?.longitude
    }]);
  };

  if (loading || !details) {
    return (
      <div>
        <div className="skeleton" style={{ height: '300px', marginBottom: '24px' }}></div>
        <div className="skeleton" style={{ height: '400px' }}></div>
      </div>
    );
  }

  return (
    <div className="animate-slide-in">
      <button
        onClick={onBack}
        style={{
          padding: '8px 16px',
          marginBottom: '24px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          background: 'var(--bg-hover)',
          color: 'var(--text-primary)',
          fontSize: '14px',
          cursor: 'pointer'
        }}
      >
        ← Back to Shipments
      </button>

      {/* Header Card */}
      <div className="glass" style={{ padding: '32px', borderRadius: '12px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
              Tracking: {details.tracking_number}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              {details.carrier} • {details.cargo_type}
            </p>
          </div>

          <div style={{
            padding: '12px 24px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            {details.status.replace(/_/g, ' ').toUpperCase()}
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px'
        }}>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Origin</div>
            <div style={{ fontSize: '16px', fontWeight: '600' }}>{details.origin}</div>
          </div>

          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Destination</div>
            <div style={{ fontSize: '16px', fontWeight: '600' }}>{details.destination}</div>
          </div>

          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Current Location</div>
            <div style={{ fontSize: '16px', fontWeight: '600' }}>{details.current_location}</div>
          </div>

          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Weight</div>
            <div style={{ fontSize: '16px', fontWeight: '600' }}>{details.weight_kg} kg</div>
          </div>

          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Estimated Delivery</div>
            <div style={{ fontSize: '16px', fontWeight: '600' }}>
              {new Date(details.estimated_delivery).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Priority</div>
            <div style={{ fontSize: '16px', fontWeight: '600', textTransform: 'capitalize' }}>
              {details.priority_level}
            </div>
          </div>
        </div>
      </div>

      {/* Tracking Timeline */}
      <div className="glass" style={{ padding: '32px', borderRadius: '12px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>
          Tracking History
        </h3>

        <div style={{ position: 'relative', paddingLeft: '32px' }}>
          {/* Timeline line */}
          <div style={{
            position: 'absolute',
            left: '7px',
            top: '8px',
            bottom: '8px',
            width: '2px',
            background: 'var(--border)'
          }}></div>

          {events.map((event, index) => (
            <div
              key={event.id}
              style={{
                position: 'relative',
                marginBottom: index === events.length - 1 ? '0' : '32px',
                animation: index === events.length - 1 ? 'slideIn 0.3s ease-out' : 'none'
              }}
            >
              {/* Dot */}
              <div style={{
                position: 'absolute',
                left: '-28px',
                top: '4px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: index === events.length - 1 ? 'var(--primary)' : 'var(--border)',
                border: '3px solid var(--bg-card)',
                boxShadow: index === events.length - 1 ? '0 0 0 4px rgba(0, 102, 255, 0.2)' : 'none'
              }}></div>

              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                  {event.description}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  {new Date(event.timestamp).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  📍 {event.location}
                  {event.latitude && event.longitude && (
                    <span style={{ marginLeft: '8px', fontFamily: 'JetBrains Mono, monospace' }}>
                      ({event.latitude.toFixed(4)}, {event.longitude.toFixed(4)})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {events.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-secondary)' }}>
            No tracking events yet
          </div>
        )}
      </div>
    </div>
  );
}
