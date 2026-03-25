import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Home, Users, BarChart3, AlertTriangle, Activity } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/analytics/admin');
        setStats(data);
      } catch (err) {
        toast.error('Failed to load admin stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="dash-layout"><div className="dash-main loading"><div className="spinner"></div></div></div>;

  const revenueData = {
    labels: stats.monthlyBookings.map((m) => `${m._id.month}/${m._id.year}`),
    datasets: [{
      label: 'Site Revenue (₹)',
      data: stats.monthlyBookings.map((m) => m.revenue),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16,185,129,0.2)',
      tension: 0.4,
      fill: true,
    }],
  };

  const usersData = {
    labels: stats.roleStats.map((r) => r._id.toUpperCase()),
    datasets: [{
      data: stats.roleStats.map((r) => r.count),
      backgroundColor: ['#f59e0b', '#6366f1', '#10b981'],
      borderWidth: 0,
    }],
  };

  return (
    <div className="dash-layout">
      {/* Admin Sidebar */}
      <div className="sidebar border-r border-red-500/20" style={{ borderRight: '1px solid rgba(239, 68, 68, 0.2)' }}>
        <div className="sidebar-label text-danger" style={{ color: 'var(--danger)' }}>Admin Panel</div>
        <Link to="/admin" className="sidebar-item active"><Activity size={18} /> Overview</Link>
        <Link to="/admin/users" className="sidebar-item"><Users size={18} /> User Management</Link>
        <Link to="/admin/properties" className="sidebar-item"><Home size={18} /> Verifications 
          {stats.unverifiedProperties > 0 && <span className="badge badge-danger ml-auto">{stats.unverifiedProperties}</span>}
        </Link>
      </div>

      <div className="dash-main">
        <div className="dash-header mb-8">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Shield size={24} className="text-danger" /> Platform Overview</h1>
            <p className="text-muted">High-level view of StayHub operations</p>
          </div>
        </div>

        {/* Global KPIs */}
        <div className="grid grid-4 mb-6">
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="flex items-center justify-between mt-2">
              <div className="stat-value">{stats.totalUsers}</div>
              <Users size={24} className="text-primary-light" />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Properties</div>
            <div className="flex items-center justify-between mt-2">
              <div className="stat-value">{stats.totalProperties}</div>
              <Home size={24} className="text-secondary" />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="flex items-center justify-between mt-2">
              <div className="stat-value">{stats.totalBookings}</div>
              <BarChart3 size={24} className="text-success" />
            </div>
          </div>
          <div className="stat-card bg-[rgba(99,102,241,0.1)] border-[var(--primary)]" style={{ background: 'rgba(99,102,241,0.05)', borderColor: 'var(--primary)' }}>
            <div className="stat-label text-primary-light font-bold">Total Processed Vol.</div>
            <div className="flex items-center justify-between mt-2">
              <div className="stat-value text-gradient">₹{(stats.totalRevenue).toLocaleString('en-IN')}</div>
              <Wallet size={24} className="text-primary" />
            </div>
          </div>
        </div>

        {stats.unverifiedProperties > 0 && (
          <div className="alert alert-error flex justify-between items-center mb-6" style={{ background: 'rgba(245,158,11,0.1)', borderColor: 'rgba(245,158,11,0.3)', color: '#fbbf24' }}>
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} />
              <span>There are <strong>{stats.unverifiedProperties} properties</strong> pending verification.</span>
            </div>
            <Link to="/admin/properties" className="btn btn-sm btn-primary" style={{ background: '#f59e0b', color: '#000' }}>Review Now</Link>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-2" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <div className="card">
            <h3 className="mb-4">Platform Gross Volume (6 Months)</h3>
            <div style={{ height: '320px' }}>
              <Line data={revenueData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } }, scales: { x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } }, y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } } } }} />
            </div>
          </div>
          <div className="card">
            <h3 className="mb-4">User Demographics</h3>
            <div style={{ height: '320px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Doughnut data={usersData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } }, cutout: '75%' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Stub for react-router bug with lucide imports inside the same file block
import { Shield, Wallet } from 'lucide-react';
