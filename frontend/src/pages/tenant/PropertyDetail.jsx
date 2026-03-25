import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MapPin, Star, Users, CheckCircle, Wifi, Shield, Coffee, Tv } from 'lucide-react';

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Booking state
  const [selectedRoom, setSelectedRoom] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [duration, setDuration] = useState(1);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        setData(res.data);
      } catch (err) {
        toast.error('Failed to load property');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to book');
    
    setIsBooking(true);
    try {
      await api.post('/bookings', {
        property: id,
        room: selectedRoom,
        checkIn,
        checkOut,
        duration: Number(duration)
      });
      toast.success('Booking requested! Check your dashboard for updates.');
      setSelectedRoom('');
      setCheckIn('');
      setCheckOut('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setIsBooking(false);
    }
  };

  if (loading) return <div className="page loading"><div className="spinner"></div></div>;
  if (!data || !data.property) return <div className="page text-center">Property not found</div>;

  const { property, rooms, reviews } = data;

  return (
    <div className="page">
      <div className="container">
        {/* Gallery */}
        <div className="grid grid-2 mb-4" style={{ gap: '8px', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <img src={property.images[0] || 'https://via.placeholder.com/800'} alt="Main" style={{ width: '100%', height: '400px', objectFit: 'cover' }} />
          <div className="grid grid-2" style={{ gap: '8px' }}>
            <img src={property.images[1] || 'https://via.placeholder.com/400'} alt="Img 1" style={{ width: '100%', height: '196px', objectFit: 'cover' }} />
            <img src={property.images[2] || 'https://via.placeholder.com/400'} alt="Img 2" style={{ width: '100%', height: '196px', objectFit: 'cover' }} />
            <img src={property.images[3] || 'https://via.placeholder.com/400'} alt="Img 3" style={{ width: '100%', height: '196px', objectFit: 'cover' }} />
            <div style={{ background: 'var(--bg-card2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <span>View All</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
          {/* Main Info */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge badge-primary uppercase">{property.type}</span>
              {property.isVerified && <span className="badge badge-success"><CheckCircle size={12} /> Verified</span>}
            </div>
            <h1 className="section-title mb-2">{property.name}</h1>
            <p className="flex items-center gap-2 text-muted mb-4"><MapPin size={16} /> {property.address.street}, {property.address.city}, {property.address.state}</p>
            
            <div className="divider"></div>
            
            <h3 className="mb-2">About this place</h3>
            <p className="text-muted leading-relaxed mb-4">{property.description}</p>
            
            <div className="divider"></div>
            
            <h3 className="mb-4">Amenities</h3>
            <div className="grid grid-2 gap-4">
              {property.amenities.map(item => (
                <div key={item} className="flex items-center gap-2 text-sm">
                  {item.includes('WiFi') ? <Wifi size={16} className="text-primary" /> : 
                   item.includes('Security') ? <Shield size={16} className="text-success" /> :
                   item.includes('Meals') ? <Coffee size={16} className="text-warning" /> :
                   <CheckCircle size={16} className="text-primary-light" />}
                  {item}
                </div>
              ))}
            </div>

            <div className="divider"></div>
            
            <h3 className="mb-4">Available Rooms</h3>
            <div className="flex flex-col gap-4">
              {rooms.filter(r => r.isAvailable).map(room => (
                <div key={room._id} className="card flex items-center justify-between p-4" style={{ cursor: 'pointer', border: selectedRoom === room._id ? '2px solid var(--primary)' : '1px solid var(--border)' }} onClick={() => setSelectedRoom(room._id)}>
                  <div>
                    <h4 className="flex items-center gap-2">{room.type.toUpperCase()} Room <span className="badge badge-warning">{room.capacity} Pax</span></h4>
                    <p className="text-sm text-muted mt-1">Room No. {room.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gradient">₹{room.price}</div>
                    <div className="text-xs text-muted">per month</div>
                  </div>
                </div>
              ))}
              {rooms.filter(r => r.isAvailable).length === 0 && <p className="text-muted text-center py-4">No rooms currently available.</p>}
            </div>

            <div className="divider"></div>
            
            <h3 className="flex items-center gap-2 mb-4"><Star size={20} className="text-warning" fill="currentColor" /> {property.rating} · {property.reviewCount} Reviews</h3>
            <div className="flex flex-col gap-4">
              {reviews.slice(0, 3).map(rv => (
                <div key={rv._id} className="card p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-bold flex items-center gap-2">
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>{rv.tenant?.name?.[0]}</div>
                      {rv.tenant?.name}
                    </div>
                    <div className="flex items-center text-warning text-sm"><Star size={12} fill="currentColor" /> {rv.rating}</div>
                  </div>
                  <p className="text-sm text-muted">{rv.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Booking / Action Card */}
          <div style={{ position: 'sticky', top: '96px', height: 'fit-content' }}>
            <div className="card shadow-lg" style={{ borderTop: '4px solid var(--primary)' }}>
              <div className="mb-4 text-center">
                <span className="text-muted text-sm text-uppercase tracking-wider">Starting at</span>
                <div className="text-3xl font-bold text-gradient">₹{property.priceRange.min} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span></div>
              </div>

              <form onSubmit={handleBook} className="flex flex-col gap-4">
                <div className="form-group">
                  <label className="form-label">Select Room</label>
                  <select className="form-input" value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)} required>
                    <option value="" disabled>Choose a room...</option>
                    {rooms.filter(r => r.isAvailable).map(room => (
                      <option key={room._id} value={room._id}>{room.type} Room (₹{room.price})</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-2" style={{ gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Check-In</label>
                    <input type="date" className="form-input" value={checkIn} onChange={e => setCheckIn(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Check-Out</label>
                    <input type="date" className="form-input" value={checkOut} onChange={e => setCheckOut(e.target.value)} required min={checkIn || new Date().toISOString().split('T')[0]} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Duration (Months)</label>
                  <input type="number" className="form-input" min="1" max="12" value={duration} onChange={e => setDuration(e.target.value)} required />
                </div>

                {!user ? (
                  <Link to="/login" className="btn btn-primary w-full mt-2" style={{ justifyContent: 'center' }}>Login to Book</Link>
                ) : user.role === 'tenant' ? (
                  <button type="submit" className="btn btn-primary w-full mt-2" disabled={isBooking} style={{ justifyContent: 'center' }}>
                    {isBooking ? <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div> : 'Request To Book'}
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary w-full mt-2" disabled>Only tenants can book</button>
                )}
              </form>

              <div className="divider" style={{ margin: '16px 0' }}></div>
              
              <div className="flex items-center gap-3">
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-card2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {property.owner.name[0]}
                </div>
                <div>
                  <div className="text-sm text-muted">Listed by</div>
                  <div className="font-bold">{property.owner.name}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
