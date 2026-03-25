import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Home, Users, Wallet, TrendingUp, AlertCircle } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/analytics/owner');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="page loading"><div className="spinner"></div></div>;

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top', labels: { color: '#94a3b8' } },
    },
    scales: {
      x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } },
    },
  };

  const revenueData = {
    labels: stats.monthlyRevenue.map((m) => `${m._id.month}/${m._id.year}`),
    datasets: [{
      label: 'Revenue (₹)',
      data: stats.monthlyRevenue.map((m) => m.revenue),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99,102,241,0.2)',
      tension: 0.4,
      fill: true,
    }],
  };

  const propertyData = {
    labels: stats.bookingsByProperty.map((b) => stats.properties.find((p) => p._id === b._id)?.name || 'Unknown'),
    datasets: [{
      data: stats.bookingsByProperty.map((b) => b.count),
      backgroundColor: ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'],
      borderWidth: 0,
    }],
  };

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-label">Main</div>
        <Link to="/owner" className="sidebar-item active"><TrendingUp size={18} /> Dashboard</Link>
        <Link to="/owner/properties" className="sidebar-item"><Home size={18} /> My Properties</Link>
        <Link to="/owner/bookings" className="sidebar-item"><Users size={18} /> Booking Requests</Link>
        <Link to="/owner/chat" className="sidebar-item"><Wallet size={18} /> Messages</Link>
        
        <div className="sidebar-label mt-4">Settings</div>
        <Link to="#" className="sidebar-item"><AlertCircle size={18} /> Support</Link>
      </div>

      <div className="dash-main">
        <div className="dash-header">
          <div>
            <h1 className="text-2xl font-bold">Owner Dashboard</h1>
            <p className="text-muted">Welcome back, {user.name}</p>
          </div>
          <Link to="/owner/properties/add" className="btn btn-primary">Add New Listing</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-4 mb-4">
          <div className="stat-card">
            <div className="flex justify-between items-start">
              <div>
                <p className="stat-label">Total Properties</p>
                <div className="stat-value">{stats.properties.length}</div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)' }}><Home size={22} /></div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex justify-between items-start">
              <div>
                <p className="stat-label">Total Bookings</p>
                <div className="stat-value">{stats.totalBookings}</div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(14,165,223,0.1)', color: 'var(--secondary)' }}><Users size={22} /></div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex justify-between items-start">
              <div>
                <p className="stat-label">Active Tenants</p>
                <div className="stat-value">{stats.activeBookings}</div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}><TrendingUp size={22} /></div>
            </div>
          </div>
          <div className="stat-card glow" style={{ borderColor: 'var(--primary)' }}>
            <div className="flex justify-between items-start">
              <div>
                <p className="stat-label">Total Earnings</p>
                <div className="stat-value text-gradient">₹{stats.totalRevenue.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--gradient)', color: '#fff' }}><Wallet size={22} /></div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-2" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <div className="card">
            <h3 className="mb-4">Revenue Overview (Last 6 Months)</h3>
            <div style={{ height: '300px' }}>
              <Line data={revenueData} options={chartOptions} />
            </div>
          </div>
          <div className="card">
            <h3 className="mb-4">Bookings by Property</h3>
            <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
              {stats.bookingsByProperty.length > 0 ? (
                <Doughnut data={propertyData} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } }, cutout: '70%' }} />
              ) : (
                <div className="flex items-center text-muted">No booking data yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
