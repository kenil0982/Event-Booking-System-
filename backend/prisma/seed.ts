import bcrypt from 'bcrypt';
import { PrismaClient, Role } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const prisma = new PrismaClient();

const day = 24 * 60 * 60 * 1000;
const inDays = (n: number, hour = 19) => {
  const d = new Date(Date.now() + n * day);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const sampleEvents = [
  { eventCode: 'MUS-001', name: 'Arijit Singh Live in Concert', venue: 'NSCI Dome, Mumbai', category: 'Music', dateTime: inDays(7), ticketPrice: 2499, availableSeats: 250, imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800' },
  { eventCode: 'MUS-002', name: 'Sunburn Jazz Nights', venue: 'Blue Frog, Pune', category: 'Music', dateTime: inDays(14, 20), ticketPrice: 799, availableSeats: 120, imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800' },
  { eventCode: 'TEC-001', name: 'Bangalore Tech Summit 2027', venue: 'BIEC, Bengaluru', category: 'Conference', dateTime: inDays(21, 9), ticketPrice: 3500, availableSeats: 500, imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800' },
  { eventCode: 'COM-001', name: 'Stand-up Comedy Special', venue: 'Canvas Laugh Club, Mumbai', category: 'Comedy', dateTime: inDays(5, 21), ticketPrice: 599, availableSeats: 80, imageUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800' },
  { eventCode: 'SPT-001', name: 'IPL Fan Park Screening', venue: 'Jio World Garden, Mumbai', category: 'Sports', dateTime: inDays(10, 18), ticketPrice: 499, availableSeats: 2, imageUrl: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800' },
  { eventCode: 'THE-001', name: 'Hamlet - A Modern Retelling', venue: 'Prithvi Theatre, Mumbai', category: 'Theatre', dateTime: inDays(12, 19), ticketPrice: 650, availableSeats: 0, imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800' },
  { eventCode: 'ART-001', name: 'Contemporary Art Expo', venue: 'Jehangir Art Gallery, Mumbai', category: 'Art', dateTime: inDays(30, 11), ticketPrice: 200, availableSeats: 300, imageUrl: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800' },
  { eventCode: 'FOD-001', name: 'Street Food Festival', venue: 'Phoenix Marketcity, Ahmedabad', category: 'Food', dateTime: inDays(3, 17), ticketPrice: 150, availableSeats: 400, imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800' },
];

async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin user');
  }

  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { role: Role.ADMIN },
    create: {
      name: process.env.ADMIN_NAME ?? 'Admin',
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 12),
      role: Role.ADMIN,
    },
  });

  for (const event of sampleEvents) {
    await prisma.event.upsert({ where: { eventCode: event.eventCode }, update: {}, create: event });
  }

  console.log(`Seeded admin ${email} and ${sampleEvents.length} events`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
