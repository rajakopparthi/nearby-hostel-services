import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Home, Map, Calendar, Settings, ShieldAlert, BarChart3, MessageSquare } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{ background: 'rgba(26,26,46,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 50 }}>
      <div className="container flex items-center justify-between" style={{ height: '72px' }}>
        <Link to="/" className="flex items-center gap-2">
          <div style={{ background: 'var(--gradient)', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold', fontSize: '1.2rem' }}>S</div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Outfit' }}>StayHub</span>
        </Link>
        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost">Log In</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </>
          ) : (
            <>
              {user.role === 'tenant' && (
                <>
                  <Link to="/search" className="btn btn-ghost"><Map size={18} /> Search</Link>
                  <Link to="/my-bookings" className="btn btn-ghost"><Calendar size={18} /> Bookings</Link>
                  <Link to="/tenant/chat" className="btn btn-ghost"><MessageSquare size={18} /></Link>
                  <Link to="/tenant" className="btn btn-primary">Dashboard</Link>
                </>
              )}
              {user.role === 'owner' && (
                <>
                  <Link to="/owner" className="btn btn-ghost"><BarChart3 size={18} /> Analytics</Link>
                  <Link to="/owner/properties" className="btn btn-ghost"><Home size={18} /> Properties</Link>
                  <Link to="/owner/chat" className="btn btn-ghost"><MessageSquare size={18} /></Link>
                  <Link to="/owner/properties/add" className="btn btn-primary">Add Listing</Link>
                </>
              )}
              {user.role === 'admin' && (
                <>
                  <Link to="/admin" className="btn btn-ghost"><ShieldAlert size={18} /> Panel</Link>
                  <Link to="/admin/users" className="btn btn-ghost"><User size={18} /> Users</Link>
                </>
              )}
              <div style={{ height: '32px', width: '1px', background: 'var(--border)', margin: '0 8px' }}></div>
              <button onClick={handleLogout} className="btn btn-ghost" style={{ padding: '8px' }}>
                <LogOut size={18} className="text-muted" />
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
