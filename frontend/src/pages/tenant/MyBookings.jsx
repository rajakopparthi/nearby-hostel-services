import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Wallet, XCircle, CheckCircle } from 'lucide-react';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingFor, setPayingFor] = useState(null); // booking id

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data);
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.put(`/bookings/${id}/status`, { status: 'cancelled', cancelReason: 'User requested cancellation' });
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err) {
      toast.error('Could not cancel booking');
    }
  };

  const handlePayment = async () => {
    try {
      await api.put(`/bookings/${payingFor}/pay`, { paymentMethod: 'card' });
      toast.success('Payment successful!');
      setPayingFor(null);
      fetchBookings();
    } catch (err) {
      toast.error('Payment failed');
    }
  };

  const handleArrive = async (id) => {
    try {
      await api.post(`/bookings/${id}/arrive`);
      toast.success('Check-in OTP generated!');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate OTP');
    }
  };


  if (loading) return <div className="page loading"><div className="spinner"></div></div>;

  return (
    <div className="page pb-8">
      <div className="container">
        <h1 className="section-title flex items-center gap-2 mb-6"><Calendar /> My Bookings</h1>
        
        {bookings.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">🎟️</div>
            <h3>No Bookings Yet</h3>
            <p className="text-muted">You haven't made any booking requests.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {bookings.map(book => (
              <div key={book._id} className="card flex flex-col md:flex-row items-center gap-6" style={{ flexDirection: 'row' }}>
                <img src={book.property.images?.[0] || 'https://via.placeholder.com/150'} alt="Property" style={{ width: '120px', height: '120px', borderRadius: '8px', objectFit: 'cover' }} />
                
                <div style={{ flex: 1 }}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{book.property.name}</h3>
                      <p className="text-sm text-muted">{book.room.type.toUpperCase()} Room • No. {book.room.roomNumber}</p>
                    </div>
                    <span className={`badge ${
                      book.status === 'approved' ? 'badge-success' : 
                      book.status === 'rejected' || book.status === 'cancelled' ? 'badge-danger' : 
                      'badge-warning'
                    }`} style={{ textTransform: 'uppercase' }}>
                      {book.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-3 gap-2 mt-4 text-sm">
                    <div>
                      <span className="text-muted block">Duration</span>
                      <strong className="text-primary">{book.duration} Month(s)</strong>
                    </div>
                    <div>
                      <span className="text-muted block">Total Amount</span>
                      <strong>₹{book.totalAmount}</strong>
                    </div>
                    <div>
                      <span className="text-muted block">Payment</span>
                      <span className={`flex items-center gap-1 ${book.paymentStatus === 'paid' ? 'text-success' : 'text-warning'}`}>
                        {book.paymentStatus === 'paid' ? <CheckCircle size={14} /> : <Wallet size={14} />}
                        {book.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2" style={{ minWidth: '150px' }}>
                  {book.status === 'pending' && (
                    <button onClick={() => handleCancel(book._id)} className="btn btn-secondary btn-sm text-danger w-full"><XCircle size={14} /> Cancel Request</button>
                  )}
                  {book.status === 'approved' && book.paymentStatus === 'pending' && (
                    <button onClick={() => setPayingFor(book._id)} className="btn btn-primary btn-sm w-full"><Wallet size={14} /> Pay Now</button>
                  )}
                  {book.status === 'approved' && book.paymentStatus === 'paid' && (
                    <div className="flex flex-col gap-2 w-full">
                      <div className="badge badge-success w-full justify-center py-2" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={14} /> Booked</div>
                      
                      {!book.isCheckedIn ? (
                        <>
                          <button 
                            onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(book.property?.address?.city + ' ' + (book.property?.address?.street || ''))}`, '_blank')} 
                            className="btn btn-secondary btn-sm w-full"
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                            📍 Track Location
                          </button>
                          
                          {book.otp ? (
                            <div className="text-center p-2 rounded" style={{ border: '1px solid var(--primary)', background: 'rgba(99,102,241,0.05)' }}>
                              <div className="text-xs text-muted mb-1">Check-in OTP</div>
                              <div className="font-bold text-lg tracking-widest">{book.otp}</div>
                            </div>
                          ) : (
                            <button onClick={() => handleArrive(book._id)} className="btn btn-primary btn-sm w-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                              🔑 Get Verification OTP
                            </button>
                          )}
                        </>
                      ) : (
                         <div className="badge badge-primary w-full justify-center py-2 mt-2" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>✓ Checked In</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mock Payment Modal */}
      {payingFor && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="modal-close" onClick={() => setPayingFor(null)}><XCircle size={20} /></button>
            <h2 className="mb-4">Complete Payment</h2>
            <div className="alert alert-success mb-4">You are securely paying via SSL Mock Gateway</div>
            
            <div className="card-glass p-4 mb-4" style={{ border: '1px solid var(--primary)', background: 'rgba(99,102,241,0.05)' }}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-muted">Total Amount</span>
                <span className="font-bold text-xl">₹{bookings.find(b => b._id === payingFor)?.totalAmount}</span>
              </div>
              <div className="divider my-2"></div>
              <p className="text-xs text-muted">By clicking pay, you agree to StayHub's Terms of Service and Cancellation Policy.</p>
            </div>

            <button onClick={handlePayment} className="btn btn-primary w-full btn-lg mt-4" style={{ justifyContent: 'center' }}>
              Confirm Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
