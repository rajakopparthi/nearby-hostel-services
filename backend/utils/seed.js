const User = require('../models/User');
const Property = require('../models/Property');
const Room = require('../models/Room');
const Review = require('../models/Review');
const Booking = require('../models/Booking');

const seed = async () => {
  // Create users
  const admin = await User.create({ name: 'Admin User', email: 'admin@stayhub.com', password: 'Admin@123', role: 'admin', phone: '9000000001', city: 'Mumbai' });
  const owner1 = await User.create({ name: 'Rajesh Sharma', email: 'owner@stayhub.com', password: 'Owner@123', role: 'owner', phone: '9000000002', city: 'Bangalore' });
  const owner2 = await User.create({ name: 'Priya Mehta', email: 'owner2@stayhub.com', password: 'Owner@123', role: 'owner', phone: '9000000003', city: 'Mumbai' });
  const tenant1 = await User.create({ name: 'Arjun Kumar', email: 'tenant@stayhub.com', password: 'Tenant@123', role: 'tenant', phone: '9000000004', city: 'Bangalore' });
  const tenant2 = await User.create({ name: 'Sneha Patel', email: 'tenant2@stayhub.com', password: 'Tenant@123', role: 'tenant', phone: '9000000005', city: 'Mumbai' });

  // Create properties
  const prop1 = await Property.create({
    owner: owner1._id,
    name: 'Green Valley PG',
    type: 'pg',
    description: 'A comfortable and affordable PG accommodation for working professionals and students. Located in the heart of Koramangala with excellent connectivity.',
    address: { street: '12th Main, Koramangala', city: 'Bangalore', state: 'Karnataka', pincode: '560034' },
    location: { type: 'Point', coordinates: [77.6278, 12.9279] },
    amenities: ['WiFi', 'AC', 'Meals Included', 'Laundry', 'Security', 'Parking', 'Gym'],
    rules: ['No late night entry after 11PM', 'No cooking in rooms', 'No guests overnight'],
    gender: 'co-ed',
    images: [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
    ],
    priceRange: { min: 8000, max: 15000 },
    totalRooms: 20,
    availableRooms: 8,
    rating: 4.5,
    reviewCount: 12,
    isVerified: true,
    tags: ['working-professionals', 'students', 'near-metro'],
    nearbyPlaces: ['Koramangala Park', 'Forum Mall', 'HSR Layout Metro'],
  });

  const prop2 = await Property.create({
    owner: owner1._id,
    name: 'Sunrise Hostel',
    type: 'hostel',
    description: 'Budget-friendly student hostel with all basic amenities. Perfect for students looking for affordable accommodation near universities.',
    address: { street: 'Near Bangalore University, Jnanabharathi', city: 'Bangalore', state: 'Karnataka', pincode: '560056' },
    location: { type: 'Point', coordinates: [77.5596, 12.9484] },
    amenities: ['WiFi', 'Meals Included', 'Security', 'Library', 'Indoor Games'],
    rules: ['Study hours 9PM-11PM', 'No loud music', 'Monthly fee by 5th'],
    gender: 'male',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
    ],
    priceRange: { min: 4000, max: 8000 },
    totalRooms: 40,
    availableRooms: 15,
    rating: 4.2,
    reviewCount: 28,
    isVerified: true,
    tags: ['students', 'budget', 'near-university'],
    nearbyPlaces: ['Bangalore University', 'BMS Engineering', 'Namma Metro'],
  });

  const prop3 = await Property.create({
    owner: owner2._id,
    name: 'Urban Nest PG',
    type: 'pg',
    description: 'Premium PG accommodation for working professionals in Bandra. Modern amenities, great food, and a vibrant community.',
    address: { street: 'Linking Road, Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
    location: { type: 'Point', coordinates: [72.8280, 19.0544] },
    amenities: ['WiFi', 'AC', 'Meals Included', 'Housekeeping', 'Security', 'Netflix', 'Gym', 'Rooftop'],
    rules: ['No smoking on premises', 'Guests allowed in common areas only', 'Power backup available'],
    gender: 'female',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      'https://images.unsplash.com/photo-1493809842364-78817add7fe?w=800',
    ],
    priceRange: { min: 15000, max: 25000 },
    totalRooms: 15,
    availableRooms: 5,
    rating: 4.8,
    reviewCount: 34,
    isVerified: true,
    tags: ['working-professionals', 'premium', 'female-only'],
    nearbyPlaces: ['Bandra Station', 'Linking Road Market', 'BKC Office Hub'],
  });

  const prop4 = await Property.create({
    owner: owner2._id,
    name: 'Scholar\'s Den Hostel',
    type: 'hostel',
    description: 'Co-ed hostel near Mumbai University campus. Affordable and safe with round-the-clock security.',
    address: { street: 'Vidyanagari Campus Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400098' },
    location: { type: 'Point', coordinates: [72.8559, 19.0821] },
    amenities: ['WiFi', 'Canteen', 'Security', 'Common Room', 'Laundry'],
    rules: ['Entry till 10PM', 'Common room open till midnight', 'Guests not allowed in rooms'],
    gender: 'co-ed',
    images: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
    ],
    priceRange: { min: 5000, max: 9000 },
    totalRooms: 50,
    availableRooms: 20,
    rating: 4.0,
    reviewCount: 19,
    isVerified: true,
    tags: ['students', 'co-ed', 'near-university'],
    nearbyPlaces: ['Mumbai University', 'Kalina Campus', 'Santacruz Station'],
  });

  const prop5 = await Property.create({
    owner: owner1._id,
    name: 'TechPark Residency',
    type: 'apartment',
    description: 'Fully furnished shared apartments near Electronic City tech park. Ideal for IT professionals.',
    address: { street: 'Phase 1, Electronic City', city: 'Bangalore', state: 'Karnataka', pincode: '560100' },
    location: { type: 'Point', coordinates: [77.6667, 12.8406] },
    amenities: ['WiFi', 'AC', 'Parking', 'Security', 'Power Backup', 'Gym', 'Swimming Pool'],
    rules: ['Professional atmosphere maintained', 'No parties on weekdays'],
    gender: 'co-ed',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
    ],
    priceRange: { min: 12000, max: 20000 },
    totalRooms: 24,
    availableRooms: 6,
    rating: 4.6,
    reviewCount: 21,
    isVerified: true,
    tags: ['IT-professionals', 'furnished', 'near-techpark'],
    nearbyPlaces: ['Infosys EC', 'Wipro SEZ', 'Electronic City Metro'],
  });

  // Create rooms for prop1
  await Room.create([
    { property: prop1._id, roomNumber: 'A101', type: 'single', capacity: 1, price: 10000, deposit: 10000, amenities: ['AC', 'Attached Bathroom'], isAvailable: true },
    { property: prop1._id, roomNumber: 'A102', type: 'double', capacity: 2, price: 8000, deposit: 8000, amenities: ['AC', 'Common Bathroom'], isAvailable: true },
    { property: prop1._id, roomNumber: 'B201', type: 'single', capacity: 1, price: 12000, deposit: 12000, amenities: ['AC', 'Attached Bathroom', 'Balcony'], isAvailable: false },
    { property: prop1._id, roomNumber: 'B202', type: 'triple', capacity: 3, price: 7000, deposit: 7000, amenities: ['Fan', 'Common Bathroom'], isAvailable: true },
  ]);

  // Create rooms for prop2
  await Room.create([
    { property: prop2._id, roomNumber: 'G01', type: 'dormitory', capacity: 6, price: 4000, deposit: 4000, amenities: ['Fan', 'Locker'], isAvailable: true },
    { property: prop2._id, roomNumber: 'G02', type: 'double', capacity: 2, price: 6000, deposit: 6000, amenities: ['Fan', 'Attached Bathroom'], isAvailable: true },
    { property: prop2._id, roomNumber: '101', type: 'single', capacity: 1, price: 8000, deposit: 8000, amenities: ['Fan', 'Attached Bathroom'], isAvailable: true },
  ]);

  // Create rooms for prop3
  await Room.create([
    { property: prop3._id, roomNumber: 'P1', type: 'single', capacity: 1, price: 20000, deposit: 20000, amenities: ['AC', 'Attached Bathroom', 'Smart TV'], isAvailable: true },
    { property: prop3._id, roomNumber: 'P2', type: 'single', capacity: 1, price: 18000, deposit: 18000, amenities: ['AC', 'Attached Bathroom'], isAvailable: true },
    { property: prop3._id, roomNumber: 'P3', type: 'double', capacity: 2, price: 15000, deposit: 15000, amenities: ['AC', 'Attached Bathroom'], isAvailable: true },
  ]);

  // Create reviews
  await Review.create([
    { tenant: tenant1._id, property: prop1._id, rating: 5, comment: 'Excellent PG! The food is amazing and the location is super convenient. Staff is very helpful and the premises are always clean.', categories: { cleanliness: 5, safety: 5, location: 5, valueForMoney: 4 } },
    { tenant: tenant2._id, property: prop1._id, rating: 4, comment: 'Good amenities and great connectivity. WiFi could be a bit faster but overall a great place to stay.', categories: { cleanliness: 4, safety: 5, location: 5, valueForMoney: 4 } },
    { tenant: tenant1._id, property: prop3._id, rating: 5, comment: 'Premium experience! Best PG I have stayed in Mumbai. The rooftop area is amazing for evenings.', categories: { cleanliness: 5, safety: 5, location: 4, valueForMoney: 4 } },
    { tenant: tenant2._id, property: prop2._id, rating: 4, comment: 'Budget-friendly and safe hostel. Perfect for students. The library is a great addition.', categories: { cleanliness: 4, safety: 5, location: 3, valueForMoney: 5 } },
    { tenant: tenant1._id, property: prop5._id, rating: 5, comment: 'Perfect for IT professionals. Very close to the tech park and the apartment is well-furnished.', categories: { cleanliness: 5, safety: 5, location: 5, valueForMoney: 4 } },
  ]);

  console.log('Seeded: 5 users, 5 properties, rooms, and reviews');
};

module.exports = seed;
