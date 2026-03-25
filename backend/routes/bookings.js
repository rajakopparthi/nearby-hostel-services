const express = require('express');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Property = require('../models/Property');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

// POST /api/bookings - tenant creates booking
router.post('/', protect, requireRole('tenant'), async (req, res) => {
  try {
    const { property, room, checkIn, checkOut, duration, notes } = req.body;
    const roomDoc = await Room.findById(room);
    if (!roomDoc || !roomDoc.isAvailable) {
      return res.status(400).json({ message: 'Room not available' });
    }
    const totalAmount = roomDoc.price * (duration || 1);
    const booking = await Booking.create({
      tenant: req.user._id,
      property,
      room,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      duration: duration || 1,
      totalAmount,
      depositAmount: roomDoc.deposit,
      notes: notes || '',
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/my - tenant's bookings
router.get('/my', protect, requireRole('tenant'), async (req, res) => {
  try {
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate('property', 'name address images type')
      .populate('room', 'roomNumber type price')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/owner - owner sees booking requests for their properties
router.get('/owner', protect, requireRole('owner'), async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).select('_id');
    const propIds = properties.map((p) => p._id);
    const bookings = await Booking.find({ property: { $in: propIds } })
      .populate('tenant', 'name email phone')
      .populate('property', 'name address')
      .populate('room', 'roomNumber type price')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings - admin sees all bookings
router.get('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('tenant', 'name email')
      .populate('property', 'name address.city')
      .populate('room', 'roomNumber type price')
      .sort('-createdAt')
      .limit(100);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/bookings/:id/status - owner approves/rejects or tenant cancels
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status, cancelReason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Owner updating
    if (req.user.role === 'owner') {
      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Owner can only approve or reject' });
      }
      booking.status = status;
      if (status === 'approved') {
        await Room.findByIdAndUpdate(booking.room, { isAvailable: false });
      }
    } else if (req.user.role === 'tenant') {
      if (booking.tenant.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      booking.status = 'cancelled';
      booking.cancelReason = cancelReason || '';
      await Room.findByIdAndUpdate(booking.room, { isAvailable: true });
    } else if (req.user.role === 'admin') {
      booking.status = status;
    }
    booking.updatedAt = Date.now();
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/bookings/:id/pay - mock payment
router.put('/:id/pay', protect, requireRole('tenant'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const transactionId = 'TXN' + Date.now();
    booking.paymentStatus = 'paid';
    booking.paymentMethod = req.body.paymentMethod || 'card';
    booking.transactionId = transactionId;
    await booking.save();
    res.json({ message: 'Payment successful', transactionId, booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/bookings/:id/arrive - tenant generates check-in OTP
router.post('/:id/arrive', protect, requireRole('tenant'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (booking.status !== 'approved' || booking.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Booking not fully confirmed or paid' });
    }
    
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    booking.otp = otp;
    await booking.save();
    
    res.json({ message: 'OTP generated', otp });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/bookings/:id/verify-otp - owner verifies tenant check-in
router.post('/:id/verify-otp', protect, requireRole('owner'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('property');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (booking.otp !== req.body.otp || !booking.otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    
    booking.isCheckedIn = true;
    booking.otp = null; // Clear OTP after use
    await booking.save();
    
    res.json({ message: 'Check-in verified successfully', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
