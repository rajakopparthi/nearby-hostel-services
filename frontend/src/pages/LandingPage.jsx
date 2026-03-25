import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building, MapPin, Search, Star, ShieldCheck, Zap } from 'lucide-react';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';

export default function LandingPage() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/recommendations/featured');
        setFeatured(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero-bg" style={{ minHeight: 'calc(100vh - 72px)', display: 'flex', alignItems: 'center', paddingTop: '40px', paddingBottom: '80px' }}>
        <div className="container text-center fade-in">
          <div className="badge badge-primary mb-4">✨ The Future of Accommodations</div>
          <h1 style={{ fontSize: '4.5rem', marginBottom: '24px', letterSpacing: '-0em' }}>
            Find Your <span className="text-gradient">Perfect Stay</span>
          </h1>
          <p className="text-muted" style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 40px' }}>
            Smart PG and Hostel recommendations, instant bookings, and seamless living experiences for students and professionals.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to={user ? `/${user.role}` : "/search"} className="btn btn-primary btn-lg"><Search size={20} /> Explore Places</Link>
            {!user && <Link to="/register" className="btn btn-secondary btn-lg"><Building size={20} /> List Your Property</Link>}
          </div>

          {/* Stats Bar */}
          <div className="flex justify-center gap-8 mt-12" style={{ borderTop: '1px solid var(--border)', paddingTop: '40px', maxWidth: '800px', margin: '60px auto 0' }}>
            <div>
              <div className="stat-value text-gradient">500+</div>
              <div className="stat-label">Verified Properties</div>
            </div>
            <div>
              <div className="stat-value text-gradient">10k+</div>
              <div className="stat-label">Happy Tenants</div>
            </div>
            <div>
              <div className="stat-value text-gradient">24/7</div>
              <div className="stat-label">Support & Chat</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="section" style={{ background: 'var(--bg-card)' }}>
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="section-title">Top Rated Stays</h2>
            <p className="section-sub">Discover the most loved places handpicked for you</p>
          </div>
          <div className="grid grid-4">
            {featured.map(prop => (
              <PropertyCard key={prop._id} property={prop} />
            ))}
          </div>
          <div className="text-center mt-4" style={{ marginTop: '40px' }}>
            <Link to="/search" className="btn btn-secondary">View All Properties</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="section-title">Why Choose StayHub?</h2>
            <p className="section-sub">Everything you need for a comfortable stay</p>
          </div>
          <div className="grid grid-3">
            <div className="card text-center">
              <div className="flex justify-center mb-4"><Zap size={40} className="text-primary-light" /></div>
              <h3>AI Recommendations</h3>
              <p className="mt-2 text-sm text-muted">Smart algorithms match you with properties based on your preferences, budget, and lifestyle.</p>
            </div>
            <div className="card text-center">
              <div className="flex justify-center mb-4"><ShieldCheck size={40} className="text-success" /></div>
              <h3>Verified Listings</h3>
              <p className="mt-2 text-sm text-muted">Every property is physically verified by our team to guarantee safety, hygiene, and amenities.</p>
            </div>
            <div className="card text-center">
              <div className="flex justify-center mb-4"><MapPin size={40} className="text-warning" /></div>
              <h3>Interactive Maps</h3>
              <p className="mt-2 text-sm text-muted">Search properties directly on the map. Find places near your university or workplace easily.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
