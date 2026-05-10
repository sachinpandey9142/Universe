export const seedUniversities = [
  { name: 'Lovely Professional University', code: 'LPU', city: 'Phagwara', state: 'Punjab', color: '#4F46E5' },
  { name: 'University of Delhi', code: 'DU', city: 'Delhi', state: 'Delhi', color: '#0EA5E9' },
  { name: 'Vellore Institute of Technology', code: 'VIT', city: 'Vellore', state: 'Tamil Nadu', color: '#14B8A6' },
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
