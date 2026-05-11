import mongoose from 'mongoose';
import { UniversityModel } from './models/University';
import dotenv from 'dotenv';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/campushub');
    console.log('Connected to MongoDB');

    const existing = await UniversityModel.findOne({ code: 'TEST' });
    if (!existing) {
      await UniversityModel.create({
        name: 'Test University',
        code: 'TEST',
        city: 'Test City',
        state: 'TS'
      });
      console.log('Created TEST university.');
    } else {
      console.log('TEST university already exists.');
    }
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

seed();
