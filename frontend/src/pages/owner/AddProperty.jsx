import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function AddProperty() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', type: 'pg', description: '', street: '', city: '', state: '', pincode: '',
    latitude: '', longitude: '', gender: 'co-ed', amenities: '', images: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = {
        name: formData.name,
        type: formData.type,
        description: formData.description,
        address: { street: formData.street, city: formData.city, state: formData.state, pincode: formData.pincode },
        location: { type: 'Point', coordinates: [parseFloat(formData.longitude) || 0, parseFloat(formData.latitude) || 0] },
        gender: formData.gender,
        amenities: formData.amenities.split(',').map(s => s.trim()).filter(Boolean),
        images: formData.images.split(',').map(s => s.trim()).filter(Boolean) || ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'],
      };

      const { data } = await api.post('/properties', payload);
      toast.success('Property created! Now add some rooms.');
      navigate(`/owner/properties/${data._id}/rooms`);
    } catch (err) {
      toast.error('Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dash-layout">
      <div className="dash-main flex justify-center">
        <div className="card w-full" style={{ maxWidth: '800px' }}>
          <div className="mb-6 border-b pb-4" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '24px' }}>
            <h2>List Your Property</h2>
            <p className="text-muted">Fill in the details to start renting out.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Basic Info */}
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Property Name</label>
                <input type="text" name="name" className="form-input" required value={formData.name} onChange={handleChange} />
              </div>
              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select name="type" className="form-input" value={formData.type} onChange={handleChange}>
                    <option value="pg">PG / Paying Guest</option>
                    <option value="hostel">Hostel</option>
                    <option value="apartment">Apartment</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select name="gender" className="form-input" value={formData.gender} onChange={handleChange}>
                    <option value="co-ed">Co-ed</option>
                    <option value="male">Male Only</option>
                    <option value="female">Female Only</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" className="form-input" rows="3" required value={formData.description} onChange={handleChange}></textarea>
            </div>

            {/* Address */}
            <div className="p-4 bg-card2 rounded" style={{ background: 'var(--bg-card2)', borderRadius: '12px', padding: '16px' }}>
              <h4 className="mb-4">Address & Location</h4>
              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Street / Area</label>
                  <input type="text" name="street" className="form-input" required value={formData.street} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input type="text" name="city" className="form-input" required value={formData.city} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input type="text" name="state" className="form-input" required value={formData.state} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pincode</label>
                  <input type="text" name="pincode" className="form-input" required value={formData.pincode} onChange={handleChange} />
                </div>
              </div>
            </div>

            {/* Arrays */}
            <div className="form-group">
              <label className="form-label">Amenities (Comma separated)</label>
              <input type="text" name="amenities" className="form-input" placeholder="WiFi, AC, Meals, Gym..." value={formData.amenities} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Image URLs (Comma separated)</label>
              <textarea name="images" className="form-input" rows="2" placeholder="https://unsplash.com/..., https://..." value={formData.images} onChange={handleChange}></textarea>
            </div>

            <div className="flex justify-end gap-4 mt-4 py-4 border-t" style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '16px' }}>
              <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Continue to Room Setup'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
