import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PropertyCard from '../../components/PropertyCard';
import { MapPin, Search, Sparkles } from 'lucide-react';

export default function TenantDashboard() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const { data } = await api.get('/recommendations');
        setRecommendations(data.recommendations || []);
      } catch (err) {
        console.error('Failed to fetch recommendations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  return (
    <div className="page">
      <div className="container">
        {/* Welcome Banner */}
        <div className="card-glass p-4 mb-4 flex items-center justify-between bg-card" style={{ background: 'var(--bg-card)' }}>
          <div>
            <h1 style={{ fontSize: '2rem' }}>Welcome back, {user.name.split(' ')[0]} 👋</h1>
            <p className="text-muted">Find your next perfect stay today.</p>
          </div>
          <div className="flex gap-4">
            <Link to="/search" className="btn btn-primary"><Search size={18} /> Search Properties</Link>
            <Link to="/my-bookings" className="btn btn-secondary">My Bookings</Link>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="mt-4" style={{ marginTop: '48px' }}>
          <div className="flex items-center gap-2 mb-4">
            <div style={{ background: 'var(--gradient-warm)', padding: '8px', borderRadius: '8px', color: '#fff' }}>
              <Sparkles size={20} />
            </div>
            <h2 className="section-title" style={{ margin: 0, fontSize: '1.5rem' }}>Top Matches For You</h2>
          </div>
          <p className="text-muted mb-4">Powered by AI and tailored to your preferences.</p>

          {loading ? (
            <div className="loading"><div className="spinner"></div></div>
          ) : recommendations.length > 0 ? (
            <div className="grid grid-3">
              {recommendations.map(prop => (
                <PropertyCard key={prop._id} property={prop} />
              ))}
            </div>
          ) : (
            <div className="empty-state card">
              <div className="empty-state-icon">🏢</div>
              <h3>No recommendations yet</h3>
              <p className="text-muted">Start searching and booking to get personalized recommendations.</p>
              <Link to="/search" className="btn btn-primary mt-4">Start Exploring</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
