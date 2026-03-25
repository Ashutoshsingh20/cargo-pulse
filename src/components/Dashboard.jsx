import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';
import AnalyticsPanel from './AnalyticsPanel';
import ShipmentList from './ShipmentList';
import ShipmentDetail from './ShipmentDetail';
import CreateShipment from './CreateShipment';

export default function Dashboard() {
  const { token } = useAuth();
  const [view, setView] = useState('overview');
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [token]);

  const loadData = async () => {
    try {
      const [analyticsData, shipmentsData] = await Promise.all([
        apiClient.get('/analytics/dashboard', token),
        apiClient.get('/shipments?limit=50', token)
      ]);

      setAnalytics(analyticsData);
      setShipments(shipmentsData.shipments || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShipmentClick = (shipment) => {
    setSelectedShipment(shipment);
    setView('detail');
  };

  const handleCreateSuccess = () => {
    setShowCreate(false);
    loadData();
  };

  if (loading) {
    return (
      <div style={{ padding: '32px' }}>
        <div className="skeleton" style={{ height: '200px', marginBottom: '24px' }}></div>
        <div className="skeleton" style={{ height: '400px' }}></div>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1600px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '32px' 
      }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
            Logistics Command Center
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Real-time tracking and analytics for your freight operations
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            color: 'white',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 12px rgba(0, 102, 255, 0.3)'
          }}
          onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
        >
          + New Shipment
        </button>
      </div>

      {/* Navigation */}
      <div style={{ 
        display: 'flex', 
        gap: '16px', 
        marginBottom: '32px',
        borderBottom: '1px solid var(--border)',
        paddingBottom: '0'
      }}>
        {['overview', 'shipments'].map(tab => (
          <button
            key={tab}
            onClick={() => setView(tab)}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: 'transparent',
              color: view === tab ? 'var(--primary)' : 'var(--text-secondary)',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              borderBottom: view === tab ? '2px solid var(--primary)' : 'none',
              transition: 'color 0.2s'
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      {view === 'overview' && analytics && (
        <AnalyticsPanel analytics={analytics} />
      )}

      {view === 'shipments' && (
        <ShipmentList 
          shipments={shipments} 
          onShipmentClick={handleShipmentClick}
        />
      )}

      {view === 'detail' && selectedShipment && (
        <ShipmentDetail 
          shipment={selectedShipment}
          onBack={() => setView('shipments')}
        />
      )}

      {/* Create Modal */}
      {showCreate && (
        <CreateShipment
          onClose={() => setShowCreate(false)}
          onSuccess={handleCreateSuccess}
        />
      )}
    </div>
  );
}
