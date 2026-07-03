import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import * as mariadb from 'mariadb';

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST || 'localhost',
  port: Number(process.env.DATABASE_PORT) || 3306,
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'Root.123',
  database: process.env.DATABASE_NAME || 'healthpulse_db',
  connectionLimit: 5,
  allowPublicKeyRetrieval: true,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing data
  await prisma.favorite.deleteMany({});
  await prisma.biometric.deleteMany({});
  await prisma.article.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding Database...');

  // Create Users
  // In a production app, the password should be hashed (e.g. with bcrypt)
  const sarah = await prisma.user.create({
    data: {
      email: 'sarah@healthpulse.com',
      password: 'password123', // Default simple password for testing
      name: 'Sarah',
      role: 'USER', // Bio-Hacker
      avatar: '/images/avatars/sarah.jpg',
    },
  });

  const elena = await prisma.user.create({
    data: {
      email: 'elena.vance@healthpulse.com',
      password: 'password123',
      name: 'Dr. Elena Vance',
      role: 'EXPERT',
      avatar: '/images/avatars/elena.jpg',
    },
  });

  const julian = await prisma.user.create({
    data: {
      email: 'julian.thorne@healthpulse.com',
      password: 'password123',
      name: 'Julian Thorne',
      role: 'EXPERT',
      avatar: '/images/avatars/julian.jpg',
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@healthpulse.com',
      password: 'admin123', // Admin password
      name: 'System Admin',
      role: 'ADMIN',
      avatar: '/images/avatars/default.png',
    },
  });

  // Create Biometrics for Sarah
  // Today's metrics (matches dashboard screenshot)
  await prisma.biometric.create({
    data: {
      userId: sarah.id,
      sleepQuality: 92,
      hrvVariability: 68,
      vo2Max: 54.2,
      recoveryScore: 86,
      recordedDate: new Date(),
    },
  });

  // Past 6 days metrics to simulate history charts
  const baseDate = new Date();
  for (let i = 1; i <= 6; i++) {
    const date = new Date();
    date.setDate(baseDate.getDate() - i);
    await prisma.biometric.create({
      data: {
        userId: sarah.id,
        sleepQuality: 80 + Math.floor(Math.random() * 15),
        hrvVariability: 55 + Math.floor(Math.random() * 20),
        vo2Max: 54.2,
        recoveryScore: 70 + Math.floor(Math.random() * 20),
        recordedDate: date,
      },
    });
  }

  // Create Articles matching the screenshots
  const article1 = await prisma.article.create({
    data: {
      title: 'The Circadian Rhythm Evolution',
      content: 'Unlock elite cognitive performance by synchronizing your biological clock with advanced light-spectrum therapy and precision nutrient timing.',
      readTime: '8 min read',
      category: 'LONGEVITY',
      authorName: 'Dr. Elena Vance',
      authorTitle: 'NEURO-ENDOCRINOLOGY',
      authorAvatar: '/images/avatars/elena.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1511295742364-92767fa62d9f?q=80&w=600&auto=format&fit=crop',
      isFeatured: true,
    },
  });

  const article2 = await prisma.article.create({
    data: {
      title: 'Molecular Gastronomy for Cellular Longevity',
      content: 'Explore the connection between custom cellular nutrient compositions and the activation of longevity genes like sirtuins. How molecular structuring of daily macronutrients accelerates autophagy and cell cleanup.',
      readTime: '12 min read',
      category: 'LONGEVITY',
      authorName: 'Chef Julian Marx',
      authorTitle: 'MOLECULAR GASTRONOMIST',
      authorAvatar: '/images/avatars/julian_chef.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=600&auto=format&fit=crop',
    },
  });

  const article3 = await prisma.article.create({
    data: {
      title: 'Wearable Precision: The New Era of Metabolic Tracking',
      content: 'How next-generation bio-wearables are providing real-time data on cellular energy production and metabolic health. Learn how to calibrate raw data from photoplethysmography sensors for exact HRV.',
      readTime: '8 min read',
      category: 'METABOLISM',
      authorName: 'Dr. Elara Vance',
      authorTitle: 'METABOLIC MEDICINE',
      authorAvatar: '/images/avatars/elara.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?q=80&w=600&auto=format&fit=crop',
    },
  });

  const article4 = await prisma.article.create({
    data: {
      title: 'Mastering Cortisol: The Bio-Optimization Roadmap',
      content: 'Cortisol is often maligned as the "stress hormone," but in the high-performance ecosystem, it is a critical signaling molecule for metabolic flexibility and cognitive sharpness. To truly optimize, we must shift from suppression to management—aligning our peak cortisol production with our highest cognitive demands.',
      readTime: '10 min read',
      category: 'RECOVERY',
      authorName: 'Dr. Elena Vance',
      authorTitle: 'NEURO-ENDOCRINOLOGY',
      authorAvatar: '/images/avatars/elena.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600&auto=format&fit=crop',
    },
  });

  const article5 = await prisma.article.create({
    data: {
      title: 'Optimal Micro-nutrient Sequencing for Recovery',
      content: 'Explore the latest data on bioavailability and the temporal mapping of essential vitamins for cellular restoration. Learn when to ingest zinc, magnesium, and co-factors to maximize overnight repair cycles.',
      readTime: '8 min read',
      category: 'RECOVERY',
      authorName: 'Julian Thorne',
      authorTitle: 'BIO-MECHANICS M.SC.',
      authorAvatar: '/images/avatars/julian.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?q=80&w=600&auto=format&fit=crop',
    },
  });

  const article6 = await prisma.article.create({
    data: {
      title: 'Zone 2 Training: The Science of Longevity',
      content: 'How maintaining metabolic flexibility through low-intensity steady-state cardio alters mitochondrial density and overall longevity profiles. Explore heart rate threshold targets and weekly protocol layouts.',
      readTime: '12 min read',
      category: 'METABOLISM',
      authorName: 'Dr. Elena Vance',
      authorTitle: 'NEURO-ENDOCRINOLOGY',
      authorAvatar: '/images/avatars/elena.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600&auto=format&fit=crop',
    },
  });

  const article7 = await prisma.article.create({
    data: {
      title: 'Neuroplasticity and the Flow State',
      content: 'Understanding the prefrontal cortex deactivation during high-stakes focus sessions. Practical protocols for structural changes in neural connectivity through mindfulness, breathwork, and environmental engineering.',
      readTime: '15 min read',
      category: 'COGNITIVE',
      authorName: 'Dr. Elena Vance',
      authorTitle: 'NEURO-ENDOCRINOLOGY',
      authorAvatar: '/images/avatars/elena.jpg',
      imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?q=80&w=600&auto=format&fit=crop',
    },
  });

  // Seed some Favorites
  await prisma.favorite.create({
    data: {
      userId: sarah.id,
      articleId: article5.id,
    },
  });
  await prisma.favorite.create({
    data: {
      userId: sarah.id,
      articleId: article6.id,
    },
  });
  await prisma.favorite.create({
    data: {
      userId: sarah.id,
      articleId: article7.id,
    },
  });

  // Seed default Activity Goal for Sarah Chen
  await prisma.activityGoal.create({
    data: {
      userId: sarah.id,
      activityType: 'RUNNING',
      targetValue: 25.0,
      timeframe: 'WEEKLY',
    },
  });

  // Seed default Activity Logs for Sarah Chen
  await prisma.activityLog.create({
    data: {
      userId: sarah.id,
      activityType: 'RUNNING',
      duration: 45,
      metricValue: 8.2,
      extraInfo: JSON.stringify({ heartRate: 148 }),
      notes: 'Morning cardio trail run. Felt highly energetic and paced steadily.',
      createdAt: new Date(new Date().setDate(new Date().getDate() - 2)), // 2 days ago
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: sarah.id,
      activityType: 'RUNNING',
      duration: 30,
      metricValue: 5.0,
      extraInfo: JSON.stringify({ heartRate: 140 }),
      notes: 'Recovery run on treadmill. Low intensity.',
      createdAt: new Date(new Date().setDate(new Date().getDate() - 1)), // 1 day ago
    },
  });

  console.log('Seeding Completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
