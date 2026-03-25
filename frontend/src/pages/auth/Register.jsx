import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    role: 'tenant'
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(formData);
      toast.success(`Account created! Welcome to StayHub.`);
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="page flex items-center justify-center pt-8 pb-8">
      <div className="card w-full" style={{ maxWidth: '480px' }}>
        <div className="text-center mb-4">
          <div style={{ background: 'var(--gradient-green)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', margin: '0 auto 16px' }}>
            <UserPlus size={24} />
          </div>
          <h2>Create an Account</h2>
          <p className="text-muted mt-2">Join thousands of others on StayHub</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          <div className="tabs">
            <button type="button" className={`tab-btn ${formData.role === 'tenant' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'tenant' })}>Looking for PG/Hostel</button>
            <button type="button" className={`tab-btn ${formData.role === 'owner' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'owner' })}>Property Owner</button>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" name="name" className="form-input" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className="form-input" placeholder="john@example.com" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-input" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required minLength="6" />
          </div>
          <div className="grid grid-2 gap-4">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="tel" name="phone" className="form-input" placeholder="Optional" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input type="text" name="city" className="form-input" placeholder="e.g. Bangalore" value={formData.city} onChange={handleChange} />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary w-full mt-2" disabled={loading} style={{ justifyContent: 'center' }}>
            {loading ? <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div> : 'Create Account'}
          </button>
        </form>

        <div className="text-center mt-4 text-sm text-muted">
          Already have an account? <Link to="/login" className="text-gradient font-bold">Log in here</Link>
        </div>
      </div>
    </div>
  );
}
