const express = require('express');
const Property = require('../models/Property');
const Room = require('../models/Room');
const Review = require('../models/Review');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

// GET /api/properties - search with filters
router.get('/', async (req, res) => {
  try {
    const { city, type, gender, minPrice, maxPrice, amenities, search, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (type) query.type = type;
    if (gender) query.gender = gender;
    if (amenities) {
      const arr = amenities.split(',');
      query.amenities = { $all: arr };
    }
    if (minPrice || maxPrice) {
      query['priceRange.min'] = {};
      if (minPrice) query['priceRange.min'].$gte = Number(minPrice);
      if (maxPrice) query['priceRange.min'].$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { 'address.city': new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
      ];
    }
    const skip = (page - 1) * limit;
    const [properties, total] = await Promise.all([
      Property.find(query).populate('owner', 'name email phone').sort('-createdAt').skip(skip).limit(Number(limit)),
      Property.countDocuments(query),
    ]);
    res.json({ properties, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/properties/:id
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner', 'name email phone avatar');
    if (!property) return res.status(404).json({ message: 'Property not found' });
    const rooms = await Room.find({ property: property._id });
    const reviews = await Review.find({ property: property._id }).populate('tenant', 'name avatar').sort('-createdAt');
    res.json({ property, rooms, reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/properties - owner creates property
router.post('/', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const data = { ...req.body, owner: req.user._id };
    const property = await Property.create(data);
    res.status(201).json(property);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/properties/:id
router.put('/:id', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (req.user.role === 'owner' && property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Property.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/properties/:id
router.delete('/:id', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Not found' });
    if (req.user.role === 'owner' && property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Property.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Property deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/properties/owner/my - owner's own properties
router.get('/owner/my', protect, requireRole('owner'), async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).sort('-createdAt');
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/properties/:id/verify - admin verifies listing
router.put('/:id/verify', protect, requireRole('admin'), async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, { isVerified: req.body.isVerified }, { new: true });
    res.json(property);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
