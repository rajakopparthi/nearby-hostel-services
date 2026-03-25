const express = require('express');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

// GET /api/recommendations - AI content-based recommendations for tenant
router.get('/', protect, requireRole('tenant'), async (req, res) => {
  try {
    // Get tenant's booking history to understand preferences
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate('property')
      .limit(20);

    let recommendedProperties = [];

    if (bookings.length > 0) {
      // Content-based: extract preferred amenities, city, type, and price range from history
      const cities = bookings.map((b) => b.property?.address?.city).filter(Boolean);
      const types = bookings.map((b) => b.property?.type).filter(Boolean);
      const bookedIds = bookings.map((b) => b.property?._id).filter(Boolean);

      const cityFreq = cities.reduce((acc, c) => { acc[c] = (acc[c] || 0) + 1; return acc; }, {});
      const typeFreq = types.reduce((acc, t) => { acc[t] = (acc[t] || 0) + 1; return acc; }, {});
      const topCity = Object.keys(cityFreq).sort((a, b) => cityFreq[b] - cityFreq[a])[0];
      const topType = Object.keys(typeFreq).sort((a, b) => typeFreq[b] - typeFreq[a])[0];

      // Find similar properties not yet booked
      const query = { isActive: true, isVerified: true, _id: { $nin: bookedIds } };
      if (topCity) query['address.city'] = new RegExp(topCity, 'i');
      if (topType) query.type = topType;

      recommendedProperties = await Property.find(query)
        .populate('owner', 'name')
        .sort('-rating -reviewCount')
        .limit(6);

      // If not enough, fill with top-rated verified properties
      if (recommendedProperties.length < 6) {
        const extra = await Property.find({
          isActive: true,
          isVerified: true,
          _id: { $nin: [...bookedIds, ...recommendedProperties.map((p) => p._id)] },
        })
          .populate('owner', 'name')
          .sort('-rating')
          .limit(6 - recommendedProperties.length);
        recommendedProperties = [...recommendedProperties, ...extra];
      }
    } else {
      // Cold start: show top-rated verified properties
      recommendedProperties = await Property.find({ isActive: true, isVerified: true })
        .populate('owner', 'name')
        .sort('-rating -reviewCount')
        .limit(6);
    }

    res.json({ recommendations: recommendedProperties, basedOn: bookings.length > 0 ? 'history' : 'popularity' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/recommendations/featured - Public featured properties (no auth)
router.get('/featured', async (req, res) => {
  try {
    const properties = await Property.find({ isActive: true, isVerified: true })
      .populate('owner', 'name')
      .sort('-rating -reviewCount')
      .limit(8);
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
