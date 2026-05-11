import { connectDatabase } from '../config/db';
import { logger } from '../utils/logger';
import { UniversityModel } from '../models/University';
import { UserModel } from '../models/User';
import { PostModel } from '../models/Post';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { NotificationModel } from '../models/Notification';
import { ChatModel } from '../models/Chat';
import { seedPosts, seedUniversities, seedUsers } from './mockSeed';
import { hashPassword } from '../services/auth.service';

export async function seedDatabase() {
  await connectDatabase();

  const universities = await UniversityModel.insertMany(seedUniversities, { ordered: false });
  const universityMap = new Map(universities.map((item) => [item.shortName, item]));

  const users = [];
  for (const entry of seedUsers) {
    const university = universityMap.get(entry.universityCode);
    if (!university) continue;
    users.push(
      await UserModel.create({
        username: entry.username,
        fullName: entry.fullName,
        email: entry.email,
        passwordHash: await hashPassword(entry.password),
        universityId: university._id,
        xp: 320,
        credibilityScore: 92,
        level: 'Explorer',
        verifiedEmail: true,
      })
    );
  }

  const aarav = users[0];
  const nisha = users[1];
  const lpu = universities.find((item) => item.shortName === 'LPU');
  const du = universities.find((item) => item.shortName === 'DU');

  if (aarav && lpu) {
    await HostelModel.create({
      title: 'Skyline Hostel',
      universityId: lpu._id,
      rentMonthly: 8500,
      amenities: ['WiFi', 'Laundry', 'Study room'],
      distanceKm: 1.2,
      wifiQuality: 4.5,
      foodQuality: 4,
      safetyScore: 4.7,
      verifiedStay: true,
      media: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'],
    });
  }

  if (nisha && du) {
    await FoodPlaceModel.create({
      title: 'Midnight Diner',
      universityId: du._id,
      category: 'Cafe',
      priceRange: '₹₹',
      tasteRating: 4.9,
      hygieneScore: 4.8,
      crowdedness: 0.7,
      distanceKm: 0.8,
      lateNight: true,
      studentDiscount: '10% after 9 PM',
      media: ['https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80'],
    });
  }

  await ChatModel.create({
    roomId: 'freshers-hub',
    universityId: lpu?._id ?? universities[0]._id,
    title: 'Freshers Hub',
    members: users.map((item) => item._id),
    latestMessage: 'Welcome to CampusHub.',
    latestMessageAt: new Date(),
  });

  await NotificationModel.create({
    userId: users[0]?._id,
    type: 'alert',
    title: 'Scam alert near Gate 3',
    body: 'Fake rental listings are targeting first-year students.',
  });

  const author = users[0];
  if (author && lpu) {
    await PostModel.create(
      seedPosts.map((post, index) => ({
        authorId: author._id,
        universityId: lpu._id,
        type: post.type,
        caption: post.caption,
        media: post.media,
        priceLabel: post.priceLabel,
        tags: post.tags,
        distanceKm: index === 0 ? 1.2 : 0.8,
        trustScore: 90,
        verifiedVisit: true,
      }))
    );
  }

  logger.info('Seed data written successfully');
}

if (process.argv.includes('--run')) {
  seedDatabase().catch((error) => {
    logger.error('Seed failed', error);
    process.exit(1);
  });
}
