import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Navbar from './components/Navbar';

function AppContent() {
  const { token, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (loading || !mounted) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg-dark)'
      }}>
        <div className="skeleton" style={{ width: '200px', height: '40px' }}></div>
      </div>
    );
  }

  if (!token) {
    return <Login />;
  }

  return (
    <SocketProvider>
      <div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }}>
        <Navbar />
        <Dashboard />
      </div>
    </SocketProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
