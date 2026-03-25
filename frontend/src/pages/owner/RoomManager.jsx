import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';

export default function RoomManager() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New room modal state
  const [showModal, setShowModal] = useState(false);
  const [newRoom, setNewRoom] = useState({ roomNumber: '', type: 'single', capacity: 1, price: '', deposit: '', amenities: '' });

  const fetchData = async () => {
    try {
      const [propRes, roomRes] = await Promise.all([
        api.get(`/properties/${id}`),
        api.get(`/rooms/property/${id}`)
      ]);
      setProperty(propRes.data.property);
      setRooms(roomRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        property: id,
        ...newRoom,
        amenities: newRoom.amenities.split(',').map(s => s.trim()).filter(Boolean)
      };
      await api.post('/rooms', payload);
      toast.success('Room added');
      setShowModal(false);
      setNewRoom({ roomNumber: '', type: 'single', capacity: 1, price: '', deposit: '', amenities: '' });
      fetchData(); // refresh
    } catch (err) {
      toast.error('Failed to add room');
    }
  };

  const handleDelete = async (roomId) => {
    if (!window.confirm('Delete this room permanently?')) return;
    try {
      await api.delete(`/rooms/${roomId}`);
      toast.success('Room deleted');
      fetchData();
    } catch (err) {
      toast.error('Could not delete room');
    }
  };

  if (loading) return <div className="page loading"><div className="spinner"></div></div>;

  return (
    <div className="dash-layout">
      <div className="dash-main">
        <Link to="/owner/properties" className="btn btn-ghost mb-4 -ml-4" style={{ marginLeft: '-16px' }}><ArrowLeft size={16} /> Back to Properties</Link>
        
        <div className="dash-header">
          <div>
            <h1 className="text-2xl font-bold">Manage Rooms: {property?.name}</h1>
            <p className="text-muted">Total Rooms: {rooms.length} | Available: {rooms.filter(r => r.isAvailable).length}</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn btn-primary"><Plus size={18} /> Add New Room</button>
        </div>

        <div className="grid grid-3">
          {rooms.map(room => (
            <div key={room._id} className="card flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <h3 className="uppercase">{room.type} ({room.capacity} Pax)</h3>
                <span className={`badge ${room.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                  {room.isAvailable ? 'Available' : 'Occupied'}
                </span>
              </div>
              <p className="text-muted text-sm mb-4">Room.No: <strong className="text-primary">{room.roomNumber}</strong></p>
              
              <div className="grid grid-2 gap-2 text-sm bg-card2 p-3 rounded mb-4" style={{ background: 'var(--bg-card2)', borderRadius: '6px', padding: '12px' }}>
                <div><span className="text-muted block text-xs">Monthly Rent</span><strong className="text-lg">₹{room.price}</strong></div>
                <div><span className="text-muted block text-xs">Deposit Amount</span><strong className="text-lg">₹{room.deposit}</strong></div>
              </div>

              <div className="mt-auto flex justify-end gap-2 border-t pt-4" style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                <button onClick={() => handleDelete(room._id)} className="btn btn-danger btn-sm"><Trash2 size={14} /> Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Modal */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              <h2 className="mb-4">Add New Room</h2>
              <form onSubmit={handleAddRoom} className="flex flex-col gap-4">
                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Room Number / ID</label>
                    <input type="text" className="form-input" required value={newRoom.roomNumber} onChange={e => setNewRoom({...newRoom, roomNumber: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-input" required value={newRoom.type} onChange={e => setNewRoom({...newRoom, type: e.target.value, capacity: e.target.value === 'single' ? 1 : e.target.value === 'double' ? 2 : e.target.value === 'triple' ? 3 : 6})}>
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="triple">Triple</option>
                      <option value="dormitory">Dormitory</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Monthly Price (₹)</label>
                    <input type="number" className="form-input" required value={newRoom.price} onChange={e => setNewRoom({...newRoom, price: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Deposit Amount (₹)</label>
                    <input type="number" className="form-input" required value={newRoom.deposit} onChange={e => setNewRoom({...newRoom, deposit: e.target.value})} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Room Amenities (Comma separated)</label>
                  <input type="text" className="form-input" placeholder="AC, Balcony, Attached Bath..." value={newRoom.amenities} onChange={e => setNewRoom({...newRoom, amenities: e.target.value})} />
                </div>

                <div className="flex justify-end gap-4 mt-4">
                  <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center' }}>Save Room</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
