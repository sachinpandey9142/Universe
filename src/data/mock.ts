export type FeedType = 'Hostel Review' | 'Food Review' | 'Rental Recommendation' | 'Scam Alert' | 'Event Post' | 'General Social Post';

export const universities = [
  { id: 'lpu', name: 'LPU', city: 'Phagwara', color: '#4F46E5' },
  { id: 'du', name: 'DU', city: 'Delhi', color: '#0EA5E9' },
  { id: 'vit', name: 'VIT', city: 'Vellore', color: '#14B8A6' },
  { id: 'srm', name: 'SRM', city: 'Chennai', color: '#F97316' },
  { id: 'amity', name: 'Amity', city: 'Noida', color: '#EC4899' },
];

export const categories = [
  { id: 'hostels', label: 'Hostels / PG', subtitle: 'Verified stays nearby', gradient: ['#4F46E5', '#7C3AED'] },
  { id: 'food', label: 'Food Places', subtitle: 'Budget-friendly bites', gradient: ['#F97316', '#F59E0B'] },
  { id: 'rentals', label: 'Rentals', subtitle: 'Rooms and flats', gradient: ['#06B6D4', '#0891B2'] },
  { id: 'services', label: 'Services', subtitle: 'Repairs, laundry, more', gradient: ['#10B981', '#059669'] },
  { id: 'events', label: 'Events', subtitle: 'Campus and city plans', gradient: ['#EC4899', '#BE185D'] },
  { id: 'shopping', label: 'Shopping', subtitle: 'Stationery and essentials', gradient: ['#8B5CF6', '#6D28D9'] },
  { id: 'transport', label: 'Transport', subtitle: 'Autos, cabs, routes', gradient: ['#0EA5E9', '#2563EB'] },
  { id: 'gyms', label: 'Gyms', subtitle: 'Fitness around you', gradient: ['#22C55E', '#16A34A'] },
  { id: 'study', label: 'Study Spots', subtitle: 'Libraries and cafes', gradient: ['#6366F1', '#4F46E5'] },
  { id: 'health', label: 'Healthcare', subtitle: 'Clinics and pharmacies', gradient: ['#F43F5E', '#E11D48'] },
];

export const trendingPlaces = [
  { id: 't1', name: 'Skyline Hostel', type: 'Hostel', rating: 4.8, distance: '1.2 km', price: '₹8.5k', tag: 'Verified stay', image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80' },
  { id: 't2', name: 'Midnight Diner', type: 'Cafe', rating: 4.9, distance: '0.7 km', price: '₹120 avg', tag: 'Viral', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80' },
  { id: 't3', name: 'Green Leaf PG', type: 'PG', rating: 4.6, distance: '2.1 km', price: '₹6.9k', tag: 'Most reviewed', image: 'https://images.unsplash.com/photo-1455853828816-0fa5e8595e6f?auto=format&fit=crop&w=900&q=80' },
  { id: 't4', name: 'Lecture Lane', type: 'Study Spot', rating: 4.7, distance: '0.4 km', price: 'Free wifi', tag: 'Top pick', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80' },
];

export const posts = [
  {
    id: 'p1',
    type: 'Hostel Review' as FeedType,
    author: 'Aarav Singh',
    university: 'LPU',
    verified: true,
    timestamp: '12m ago',
    caption: 'Skyline Hostel is clean, the WiFi is actually stable, and the food is decent for the price. The warden is strict but fair.',
    rating: 4.7,
    distance: '1.2 km',
    priceTag: '₹8.5k / month',
    credibility: 92,
    hype: 180,
    likes: 128,
    comments: 34,
    saveCount: 52,
    media: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
    ],
    tags: ['Verified stay', 'WiFi 4.5/5', 'Food 4/5'],
  },
  {
    id: 'p2',
    type: 'Food Review' as FeedType,
    author: 'Nisha Verma',
    university: 'DU',
    verified: true,
    timestamp: '1h ago',
    caption: 'Late-night momos at this cafe are undefeated. Students get a 10% discount after 9 PM and the hygiene score is surprisingly high.',
    rating: 4.9,
    distance: '0.8 km',
    priceTag: '₹110 avg',
    credibility: 88,
    hype: 244,
    likes: 171,
    comments: 58,
    saveCount: 77,
    media: [
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=80',
    ],
    tags: ['Late-night', 'Discount', 'Hygiene 4.8/5'],
  },
  {
    id: 'p3',
    type: 'Scam Alert' as FeedType,
    author: 'Kabir Malhotra',
    university: 'VIT',
    verified: false,
    timestamp: '2h ago',
    caption: 'Avoid the broker near the main gate. Multiple students reported hidden maintenance charges after signing.',
    rating: 0,
    distance: '3.6 km',
    priceTag: 'Alert',
    credibility: 95,
    hype: 301,
    likes: 254,
    comments: 41,
    saveCount: 102,
    media: [
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80',
    ],
    tags: ['Report verified', 'Safety first'],
  },
  {
    id: 'p4',
    type: 'Event Post' as FeedType,
    author: 'Sana Khan',
    university: 'SRM',
    verified: true,
    timestamp: '4h ago',
    caption: 'Open mic tonight at the student hub. Free entry, indie music, and a surprise food stall collaboration.',
    rating: 4.5,
    distance: '0.9 km',
    priceTag: 'Free entry',
    credibility: 81,
    hype: 144,
    likes: 98,
    comments: 21,
    saveCount: 44,
    media: [
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
    ],
    tags: ['Tonight', 'Student hub'],
  },
];

export const communities = [
  { id: 'c1', name: 'LPU Community', members: '42k', online: '3.2k online', topic: 'Hostels, transport, food' },
  { id: 'c2', name: 'DU Community', members: '68k', online: '4.7k online', topic: 'College life, events, study spots' },
  { id: 'c3', name: 'VIT Community', members: '51k', online: '2.8k online', topic: 'PGs, placements, campus updates' },
  { id: 'c4', name: 'Freshers Hub', members: '89k', online: '8.1k online', topic: 'Guidance, Q&A, lost & found' },
];

export const alerts = [
  { id: 'a1', severity: 'Critical', title: 'Scam alert near Gate 3', description: 'Fake rental listings are targeting first-year students.', time: '8m ago' },
  { id: 'a2', severity: 'Warning', title: 'Waterlogging on North Road', description: 'Expect delays for cabs and autos after 6 PM.', time: '30m ago' },
  { id: 'a3', severity: 'Info', title: 'Campus fest shuttle schedule', description: 'Special buses will run every 20 minutes.', time: '1h ago' },
  { id: 'a4', severity: 'Info', title: 'Lost item found', description: 'A blue ID card was turned in at the library help desk.', time: '2h ago' },
];

export const achievements = [
  { id: 'b1', name: 'First Review', description: 'Posted your first trusted review', unlocked: true },
  { id: 'b2', name: 'Local Scout', description: 'Verified 5 nearby places', unlocked: true },
  { id: 'b3', name: 'Campus Guardian', description: 'Flagged a scam report', unlocked: false },
  { id: 'b4', name: 'City Master', description: 'Reached top contributor tier', unlocked: false },
];

export const quickStats = [
  { label: 'Posts', value: '84' },
  { label: 'Helpful votes', value: '1.8k' },
  { label: 'Verified visits', value: '23' },
  { label: 'Credibility', value: '96%' },
];

export const aiSuggestions = [
  'Add the exact rent breakup.',
  'Mention WiFi speed and food timings.',
  'Highlight any hidden charges.',
  'Add a quick safety note for new students.',
];
