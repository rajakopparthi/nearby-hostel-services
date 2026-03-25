const express = require('express');
const Review = require('../models/Review');
const Property = require('../models/Property');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

// GET /api/reviews/property/:propertyId
router.get('/property/:propertyId', async (req, res) => {
  try {
    const reviews = await Review.find({ property: req.params.propertyId })
      .populate('tenant', 'name avatar')
      .sort('-createdAt');
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/reviews
router.post('/', protect, requireRole('tenant'), async (req, res) => {
  try {
    const { property, rating, comment, categories } = req.body;
    const existing = await Review.findOne({ tenant: req.user._id, property });
    if (existing) return res.status(400).json({ message: 'You already reviewed this property' });
    const review = await Review.create({ tenant: req.user._id, property, rating, comment, categories });

    // Update property rating
    const reviews = await Review.find({ property });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Property.findByIdAndUpdate(property, { rating: avgRating.toFixed(1), reviewCount: reviews.length });

    await review.populate('tenant', 'name avatar');
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/reviews/:id/reply - owner replies to review
router.put('/:id/reply', protect, requireRole('owner'), async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { ownerReply: req.body.reply }, { new: true });
    res.json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (req.user.role !== 'admin' && review.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
