import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, Home, Wallet, TrendingUp, CheckCircle, XCircle } from 'lucide-react';

export default function BookingRequests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/owner');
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

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      toast.success(`Booking ${status}`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleVerifyOTP = async (id) => {
    const otp = window.prompt('Enter the 6-digit Check-in OTP provided by the tenant:');
    if (!otp) return;
    try {
      await api.post(`/bookings/${id}/verify-otp`, { otp });
      toast.success('Check-in verified successfully!');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    }
  };

  if (loading) return <div className="dash-layout"><div className="dash-main loading"><div className="spinner"></div></div></div>;

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-label">Main</div>
        <Link to="/owner" className="sidebar-item"><TrendingUp size={18} /> Dashboard</Link>
        <Link to="/owner/properties" className="sidebar-item"><Home size={18} /> My Properties</Link>
        <Link to="/owner/bookings" className="sidebar-item active"><Users size={18} /> Booking Requests</Link>
        <Link to="/owner/chat" className="sidebar-item"><Wallet size={18} /> Messages</Link>
      </div>

      <div className="dash-main">
        <div className="dash-header">
          <div>
            <h1 className="text-2xl font-bold">Booking Requests</h1>
            <p className="text-muted">Manage your tenant applications and active stays</p>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">📥</div>
            <h3>No Requests Yet</h3>
            <p className="text-muted">You will see booking requests here once tenants apply.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Property</th>
                  <th>Dates & Room</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(book => (
                  <tr key={book._id}>
                    <td>
                      <div className="font-bold">{book.tenant.name}</div>
                      <div className="text-xs text-muted">{book.tenant.email}</div>
                      <div className="text-xs text-muted">{book.tenant.phone}</div>
                    </td>
                    <td>
                      <div className="font-bold">{book.property.name}</div>
                      <div className="text-xs text-muted">{book.property.address.city}</div>
                    </td>
                    <td>
                      <div>RM: {book.room?.roomNumber} ({book.room?.type})</div>
                      <div className="text-xs text-muted">{new Date(book.checkIn).toLocaleDateString()} - {new Date(book.checkOut).toLocaleDateString()}</div>
                      <div className="text-xs text-muted">{book.duration} Month(s)</div>
                    </td>
                    <td className="font-bold text-primary">₹{book.totalAmount}</td>
                    <td>
                      <span className={`badge ${book.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                        {book.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        book.status === 'approved' || book.status === 'active' ? 'badge-success' : 
                        book.status === 'rejected' || book.status === 'cancelled' ? 'badge-danger' : 
                        'badge-warning'
                      }`}>
                        {book.status}
                      </span>
                    </td>
                    <td>
                      {book.status === 'pending' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleStatus(book._id, 'approved')} className="btn btn-sm btn-success p-1" title="Approve"><CheckCircle size={16} /></button>
                          <button onClick={() => handleStatus(book._id, 'rejected')} className="btn btn-sm btn-danger p-1" title="Reject"><XCircle size={16} /></button>
                        </div>
                      )}
                      {(book.status === 'approved' && book.paymentStatus === 'paid' && !book.isCheckedIn) && (
                        <button onClick={() => handleVerifyOTP(book._id)} className="btn btn-sm btn-primary" title="Check-in Verification">Verify OTP</button>
                      )}
                      {(book.status === 'approved' && book.paymentStatus === 'paid' && book.isCheckedIn) && (
                        <button onClick={() => handleStatus(book._id, 'active')} className="btn btn-sm btn-success">Mark Active</button>
                      )}
                      {book.status === 'active' && (
                        <button onClick={() => handleStatus(book._id, 'completed')} className="btn btn-sm btn-secondary">Checkout</button>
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
