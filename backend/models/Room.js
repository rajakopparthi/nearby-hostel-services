const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  roomNumber: { type: String, required: true },
  type: { type: String, enum: ['single', 'double', 'triple', 'dormitory'], required: true },
  capacity: { type: Number, required: true },
  currentOccupancy: { type: Number, default: 0 },
  price: { type: Number, required: true },
  deposit: { type: Number, default: 0 },
  amenities: [String],
  images: [String],
  floor: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  description: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Room', roomSchema);
