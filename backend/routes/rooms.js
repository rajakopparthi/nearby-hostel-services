const express = require('express');
const Room = require('../models/Room');
const Property = require('../models/Property');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

// GET /api/rooms/property/:propertyId
router.get('/property/:propertyId', async (req, res) => {
  try {
    const rooms = await Room.find({ property: req.params.propertyId });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/rooms
router.post('/', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const property = await Property.findById(req.body.property);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (req.user.role === 'owner' && property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const room = await Room.create(req.body);
    // Update property room count and price range
    const allRooms = await Room.find({ property: req.body.property });
    const prices = allRooms.map((r) => r.price);
    await Property.findByIdAndUpdate(req.body.property, {
      totalRooms: allRooms.length,
      availableRooms: allRooms.filter((r) => r.isAvailable).length,
      priceRange: { min: Math.min(...prices), max: Math.max(...prices) },
    });
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/rooms/:id
router.put('/:id', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/rooms/:id
router.delete('/:id', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
