import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, Activity, Home, Search, ShieldBan, CheckCircle } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', role: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams({ page, limit: 10 });
      if (filters.search) query.append('search', filters.search);
      if (filters.role) query.append('role', filters.role);
      
      const { data } = await api.get(`/users?${query.toString()}`);
      setUsers(data.users);
      setTotalPages(data.pages);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, filters.role]); // Refetch on page or role change

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleBanToggle = async (userId, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'unban' : 'ban'} this user?`)) return;
    try {
      await api.put(`/users/${userId}/ban`, { isBanned: !currentStatus });
      toast.success(`User ${currentStatus ? 'unbanned' : 'banned'} successfully`);
      fetchUsers();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  return (
    <div className="dash-layout">
      {/* Sidebar - Same as AdminDash */}
      <div className="sidebar border-r border-red-500/20" style={{ borderRight: '1px solid rgba(239, 68, 68, 0.2)' }}>
        <div className="sidebar-label text-danger" style={{ color: 'var(--danger)' }}>Admin Panel</div>
        <Link to="/admin" className="sidebar-item"><Activity size={18} /> Overview</Link>
        <Link to="/admin/users" className="sidebar-item active"><Users size={18} /> User Management</Link>
        <Link to="/admin/properties" className="sidebar-item"><Home size={18} /> Verifications</Link>
      </div>

      <div className="dash-main">
        <h1 className="text-2xl font-bold mb-6">User Management</h1>

        <div className="card mb-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="form-group flex-1">
              <input 
                type="text" 
                className="form-input" 
                placeholder="Search by name or email..." 
                value={filters.search}
                onChange={e => setFilters({...filters, search: e.target.value})}
              />
            </div>
            <div className="form-group">
              <select 
                className="form-input" 
                value={filters.role}
                onChange={e => setFilters({...filters, role: e.target.value})}
              >
                <option value="">All Roles</option>
                <option value="tenant">Tenants</option>
                <option value="owner">Owners</option>
                <option value="admin">Admins</option>
              </select>
            </div>
            <button type="submit" className="btn btn-secondary px-6"><Search size={18} /></button>
          </form>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : users.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">👥</div>
            <h3>No Users Found</h3>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Phone / City</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} style={{ opacity: u.isBanned ? 0.6 : 1 }}>
                      <td>
                        <div className="font-bold">{u.name}</div>
                        <div className="text-xs text-muted">{u.email}</div>
                      </td>
                      <td>
                        <span className={`badge ${
                          u.role === 'admin' ? 'badge-danger' : 
                          u.role === 'owner' ? 'badge-primary' : 'badge-success'
                        }`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div>{u.phone || 'N/A'}</div>
                        <div className="text-xs text-muted">{u.city || 'N/A'}</div>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        {u.isBanned ? (
                          <span className="badge badge-danger text-xs"><ShieldBan size={12} /> Banned</span>
                        ) : (
                          <span className="badge badge-success text-xs"><CheckCircle size={12} /> Active</span>
                        )}
                      </td>
                      <td>
                        {u.role !== 'admin' && (
                          <button 
                            onClick={() => handleBanToggle(u._id, u.isBanned)} 
                            className={`btn btn-sm ${u.isBanned ? 'btn-success' : 'btn-danger'}`}
                          >
                            {u.isBanned ? 'Unban' : 'Ban'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button 
                  disabled={page === 1} 
                  onClick={() => setPage(p => p - 1)} 
                  className="btn btn-secondary btn-sm"
                >Prev</button>
                <span className="px-4 py-1 bg-card2 rounded flex items-center">{page} / {totalPages}</span>
                <button 
                  disabled={page === totalPages} 
                  onClick={() => setPage(p => p + 1)} 
                  className="btn btn-secondary btn-sm"
                >Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
