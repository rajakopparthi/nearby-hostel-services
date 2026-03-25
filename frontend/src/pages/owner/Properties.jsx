import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Home, Edit, Trash2, Plus, BedDouble, CheckCircle, XCircle } from 'lucide-react';

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = async () => {
    try {
      const { data } = await api.get('/properties/owner/my');
      setProperties(data);
    } catch (err) {
      toast.error('Failed to load your properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this listing?')) return;
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Property deactivated');
      fetchProperties();
    } catch (err) {
      toast.error('Could not delete property');
    }
  };

  if (loading) return <div className="dash-layout"><div className="dash-main loading"><div className="spinner"></div></div></div>;

  return (
    <div className="dash-layout">
      {/* Sidebar Same as Dashboard (component reuse IRL) */}
      <div className="sidebar">
        <div className="sidebar-label">Main</div>
        <Link to="/owner" className="sidebar-item"><Home size={18} /> Dashboard</Link>
        <Link to="/owner/properties" className="sidebar-item active"><Home size={18} /> My Properties</Link>
        <Link to="/owner/bookings" className="sidebar-item"><Users size={18} /> Booking Requests</Link>
        <Link to="/owner/chat" className="sidebar-item"><Wallet size={18} /> Messages</Link>
      </div>

      <div className="dash-main">
        <div className="dash-header">
          <div>
            <h1 className="text-2xl font-bold">My Properties</h1>
            <p className="text-muted">Manage your listings and rooms</p>
          </div>
          <Link to="/owner/properties/add" className="btn btn-primary"><Plus size={18} /> Add New Listing</Link>
        </div>

        {properties.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">🏢</div>
            <h3>No Properties Yet</h3>
            <p className="text-muted">You haven't added any hostels or PGs yet.</p>
            <Link to="/owner/properties/add" className="btn btn-primary mt-4">Create First Listing</Link>
          </div>
        ) : (
          <div className="grid grid-3">
            {properties.map(prop => (
              <div key={prop._id} className="prop-card flex flex-col h-full" style={{ height: '100%' }}>
                <img src={prop.images[0] || 'https://via.placeholder.com/400x250'} alt={prop.name} className="prop-card-img" />
                <div className="prop-card-body flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="prop-card-title truncate" style={{ flex: 1 }}>{prop.name}</h3>
                    {prop.isVerified ? (
                      <span className="badge badge-success"><CheckCircle size={12} /> Verified</span>
                    ) : (
                      <span className="badge badge-warning"><XCircle size={12} /> Unverified</span>
                    )}
                  </div>
                  <p className="text-sm text-muted mb-4">{prop.address.city}, {prop.address.state}</p>
                  
                  <div className="grid grid-2 gap-2 text-sm bg-card2 p-2 rounded mb-4" style={{ background: 'var(--bg-card2)', borderRadius: '6px', padding: '8px' }}>
                    <div><span className="text-muted">Type:</span> <span className="uppercase font-bold">{prop.type}</span></div>
                    <div><span className="text-muted">Rooms:</span> <span className="font-bold">{prop.totalRooms}</span></div>
                    <div><span className="text-muted">Available:</span> <span className="font-bold text-success">{prop.availableRooms}</span></div>
                    <div><span className="text-muted">Rating:</span> <span className="font-bold text-warning">⭐ {prop.rating}</span></div>
                  </div>

                  <div className="mt-auto flex gap-2">
                    <Link to={`/owner/properties/${prop._id}/rooms`} className="btn btn-primary btn-sm flex-1" style={{ justifyContent: 'center' }}><BedDouble size={14} /> Rooms</Link>
                    <button className="btn btn-secondary btn-sm" title="Edit"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(prop._id)} className="btn btn-danger btn-sm" title="Deactivate"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Stub mock imports for the sidebar to not error
import { Users, Wallet } from 'lucide-react';
