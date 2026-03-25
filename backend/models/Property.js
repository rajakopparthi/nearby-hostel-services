const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['hostel', 'pg', 'apartment', 'shared_flat'], required: true },
  description: { type: String, default: '' },
  address: {
    street: String,
    city: { type: String, required: true },
    state: String,
    pincode: String,
    country: { type: String, default: 'India' },
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number], // [lng, lat]
  },
  amenities: [{ type: String }],
  rules: [{ type: String }],
  images: [{ type: String }],
  gender: { type: String, enum: ['male', 'female', 'co-ed'], default: 'co-ed' },
  totalRooms: { type: Number, default: 0 },
  availableRooms: { type: Number, default: 0 },
  priceRange: { min: { type: Number, default: 0 }, max: { type: Number, default: 0 } },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  tags: [String],
  nearbyPlaces: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

propertySchema.index({ location: '2dsphere' });
propertySchema.index({ 'address.city': 1, type: 1, isActive: 1 });

module.exports = mongoose.model('Property', propertySchema);
