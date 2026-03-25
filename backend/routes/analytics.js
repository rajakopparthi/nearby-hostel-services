const express = require('express');
const User = require('../models/User');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

// GET /api/analytics/admin - platform-wide stats
router.get('/admin', protect, requireRole('admin'), async (req, res) => {
  try {
    const [totalUsers, totalProperties, totalBookings, totalRevenue] = await Promise.all([
      User.countDocuments(),
      Property.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    ]);

    const roleStats = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
    const bookingStats = await Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

    // Monthly bookings for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyBookings = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const unverifiedProperties = await Property.countDocuments({ isVerified: false, isActive: true });

    res.json({
      totalUsers,
      totalProperties,
      totalBookings,
      totalRevenue: totalRevenue[0]?.total || 0,
      roleStats,
      bookingStats,
      monthlyBookings,
      unverifiedProperties,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/owner - owner's property stats
router.get('/owner', protect, requireRole('owner'), async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).select('_id name');
    const propIds = properties.map((p) => p._id);

    const [totalBookings, activeBookings, totalRevenue] = await Promise.all([
      Booking.countDocuments({ property: { $in: propIds } }),
      Booking.countDocuments({ property: { $in: propIds }, status: 'active' }),
      Booking.aggregate([
        { $match: { property: { $in: propIds }, paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const bookingsByProperty = await Booking.aggregate([
      { $match: { property: { $in: propIds } } },
      { $group: { _id: '$property', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
    ]);

    const monthlyRevenue = await Booking.aggregate([
      { $match: { property: { $in: propIds }, paymentStatus: 'paid' } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({ properties, totalBookings, activeBookings, totalRevenue: totalRevenue[0]?.total || 0, bookingsByProperty, monthlyRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
