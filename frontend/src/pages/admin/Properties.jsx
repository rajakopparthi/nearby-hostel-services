import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Activity, Users, Home, CheckCircle, XCircle } from 'lucide-react';

export default function AdminProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = async () => {
    try {
      const { data } = await api.get('/properties?limit=50');
      // Sort to show unverified first
      const sorted = data.properties.sort((a, b) => Number(a.isVerified) - Number(b.isVerified));
      setProperties(sorted);
    } catch (err) {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleVerify = async (id, isVerified) => {
    try {
      await api.put(`/properties/${id}/verify`, { isVerified });
      toast.success(`Property ${isVerified ? 'verified' : 'unverified'}`);
      fetchProperties();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="dash-layout"><div className="dash-main loading"><div className="spinner"></div></div></div>;

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <div className="sidebar border-r border-red-500/20" style={{ borderRight: '1px solid rgba(239, 68, 68, 0.2)' }}>
        <div className="sidebar-label text-danger" style={{ color: 'var(--danger)' }}>Admin Panel</div>
        <Link to="/admin" className="sidebar-item"><Activity size={18} /> Overview</Link>
        <Link to="/admin/users" className="sidebar-item"><Users size={18} /> User Management</Link>
        <Link to="/admin/properties" className="sidebar-item active"><Home size={18} /> Verifications</Link>
      </div>

      <div className="dash-main">
        <h1 className="text-2xl font-bold mb-6">Property Verifications</h1>

        {properties.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">🏢</div>
            <h3>No Properties</h3>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Property Name</th>
                  <th>Location</th>
                  <th>Owner</th>
                  <th>Type / Stats</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map(p => (
                  <tr key={p._id} style={{ background: !p.isVerified ? 'rgba(245,158,11,0.05)' : '' }}>
                    <td>
                      <div className="font-bold">{p.name}</div>
                      <a href={`/property/${p._id}`} target="_blank" rel="noreferrer" className="text-xs text-primary">View Listing ↗</a>
                    </td>
                    <td>
                      <div>{p.address.city}</div>
                      <div className="text-xs text-muted">{p.address.state}</div>
                    </td>
                    <td>
                      <div>{p.owner?.name}</div>
                      <div className="text-xs text-muted">{p.owner?.email}</div>
                    </td>
                    <td>
                      <span className="uppercase text-xs font-bold block">{p.type}</span>
                      <span className="text-xs text-muted">{p.totalRooms} Rooms | ⭐ {p.rating}</span>
                    </td>
                    <td>
                      {p.isVerified ? (
                        <span className="badge badge-success"><CheckCircle size={12} /> Verified</span>
                      ) : (
                        <span className="badge badge-warning"><XCircle size={12} /> Pending</span>
                      )}
                    </td>
                    <td>
                      {!p.isVerified ? (
                        <button onClick={() => handleVerify(p._id, true)} className="btn btn-sm btn-success p-1" title="Approve Verification"><CheckCircle size={16} /> Approve</button>
                      ) : (
                        <button onClick={() => handleVerify(p._id, false)} className="btn btn-sm btn-ghost p-1 text-danger" title="Revoke Verification"><XCircle size={16} /> Revoke</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
