export const seedUniversities = [
  { 
    name: 'Lovely Professional University', 
    shortName: 'LPU', 
    city: 'Phagwara', 
    state: 'Punjab', 
    country: 'India',
    color: '#4F46E5',
    location: { type: 'Point', coordinates: [75.7033, 31.2560] },
    geoFenceRadiusMeters: 5000,
    studentCount: 30000,
    verified: true
  },
  { 
    name: 'University of Delhi', 
    shortName: 'DU', 
    city: 'Delhi', 
    state: 'Delhi', 
    country: 'India',
    color: '#0EA5E9',
    location: { type: 'Point', coordinates: [77.2090, 28.5800] },
    geoFenceRadiusMeters: 10000,
    studentCount: 150000,
    verified: true
  },
  { 
    name: 'Vellore Institute of Technology', 
    shortName: 'VIT', 
    city: 'Vellore', 
    state: 'Tamil Nadu', 
    country: 'India',
    color: '#14B8A6',
    location: { type: 'Point', coordinates: [79.1559, 12.9692] },
    geoFenceRadiusMeters: 5000,
    studentCount: 25000,
    verified: true
  },
];

export const seedUsers = [
  {
    username: 'aarav',
    fullName: 'Aarav Singh',
    email: 'aarav@campushub.edu',
    password: 'Password@123',
    universityCode: 'LPU',
  },
  {
    username: 'nisha',
    fullName: 'Nisha Verma',
    email: 'nisha@campushub.edu',
    password: 'Password@123',
    universityCode: 'DU',
  },
];

export const seedPosts = [
  {
    type: 'Hostel Review',
    caption: 'Skyline Hostel is clean, WiFi is stable, and food is decent for the price.',
    media: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'],
    priceLabel: '₹8.5k / month',
    tags: ['Verified stay', 'WiFi 4.5/5', 'Food 4/5'],
  },
  {
    type: 'Food Review',
    caption: 'Late-night momos with a student discount and surprisingly good hygiene.',
    media: ['https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80'],
    priceLabel: '₹110 avg',
    tags: ['Late-night', 'Discount', 'Hygiene 4.8/5'],
  },
];
