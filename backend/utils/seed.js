import { Achievement } from '../models/Achievement.js';
import { WeeklyChallenge } from '../models/WeeklyChallenge.js';
import { GreenLocation } from '../models/GreenLocation.js';
import { PlantationDrive } from '../models/PlantationDrive.js';
import { Pledge } from '../models/Pledge.js';
import { User } from '../models/User.js';
import { env } from '../config/env.js';

export const DEFAULT_ACHIEVEMENTS = [
  {
    slug: 'first-pledge',
    title: 'Earth Ally',
    description: 'Signed your first global environmental pledge.',
    icon: 'heart-handshake',
    category: 'community',
    criteriaType: 'pledges_made',
    criteriaValue: 1
  },
  {
    slug: 'first-goal',
    title: 'Action Starter',
    description: 'Completed your first personal green goal in the planner.',
    icon: 'check-circle',
    category: 'planner',
    criteriaType: 'goals_completed',
    criteriaValue: 1
  },
  {
    slug: 'five-goals',
    title: 'Consistency Champion',
    description: 'Completed 5 sustainable action goals.',
    icon: 'flame',
    category: 'planner',
    criteriaType: 'goals_completed',
    criteriaValue: 5
  },
  {
    slug: 'weekly-warrior',
    title: 'Weekly Challenge Finisher',
    description: 'Completed a global weekly sustainability challenge.',
    icon: 'trophy',
    category: 'community',
    criteriaType: 'challenges_completed',
    criteriaValue: 1
  },
  {
    slug: 'map-guardian',
    title: 'Global Map Contributor',
    description: 'Submitted a green location that was verified for the World Green Map.',
    icon: 'map-pin',
    category: 'mapping',
    criteriaType: 'locations_suggested',
    criteriaValue: 1
  },
  {
    slug: 'score-100',
    title: 'Emerald Steward',
    description: 'Reached 100 participation Green Score points.',
    icon: 'award',
    category: 'milestone',
    criteriaType: 'score_threshold',
    criteriaValue: 100
  },
  {
    slug: 'score-500',
    title: 'Planetary Guardian',
    description: 'Reached 500 participation Green Score points.',
    icon: 'globe',
    category: 'milestone',
    criteriaType: 'score_threshold',
    criteriaValue: 500
  }
];

export async function ensureBaseCatalog() {
  const ops = DEFAULT_ACHIEVEMENTS.map((ach) => ({
    updateOne: {
      filter: { slug: ach.slug },
      update: { $set: ach },
      upsert: true
    }
  }));
  await Achievement.bulkWrite(ops);

  // Ensure at least 3 active weekly challenges exist for current week
  const activeCount = await WeeklyChallenge.countDocuments({ isActive: true });
  if (activeCount === 0) {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    await WeeklyChallenge.insertMany([
      {
        title: 'Zero Single-Use Plastic Week',
        description: 'Carry a reusable bottle, coffee cup, and shopping bag for 7 consecutive days.',
        category: 'reduce_plastic',
        pointsReward: 40,
        startDate: now,
        endDate: nextWeek,
        isActive: true
      },
      {
        title: 'Clean Commute Challenge',
        description: 'Replace at least 3 personal car or ride-hailing trips with walking, cycling, metro, or bus.',
        category: 'public_transport',
        pointsReward: 50,
        startDate: now,
        endDate: nextWeek,
        isActive: true
      },
      {
        title: 'Standby Power Audit',
        description: 'Unplug phantom-load electronics overnight and reduce daily household electricity use.',
        category: 'save_electricity',
        pointsReward: 35,
        startDate: now,
        endDate: nextWeek,
        isActive: true
      }
    ]);
  }

  // Create initial admin if configured via environment variables
  if (env.adminEmail && env.adminPassword) {
    const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });
    if (!existingAdmin) {
      const passwordHash = await User.hashPassword(env.adminPassword);
      await User.create({
        fullName: 'GreenCity Global Admin',
        email: env.adminEmail.toLowerCase(),
        passwordHash,
        role: 'admin',
        country: 'Global',
        countryCode: 'UN',
        city: 'Headquarters'
      });
    }
  }
}

export async function seedOptionalDemoData() {
  const existingDemoLocations = await GreenLocation.countDocuments({ isDemo: true });
  if (existingDemoLocations === 0) {
    await GreenLocation.insertMany([
      {
        name: 'Central Park Conservancy Greenspace',
        category: 'park',
        description: 'Urban green lung supporting biodiversity, pedestrian mobility, and public recreation.',
        country: 'United States',
        countryCode: 'US',
        stateProvince: 'New York',
        city: 'New York',
        location: { type: 'Point', coordinates: [-73.9654, 40.7829] },
        verificationStatus: 'verified',
        sourceAttribution: 'Sample Demo Reference Entry',
        isDemo: true
      },
      {
        name: 'Gardens by the Bay Sustainability Hub',
        category: 'garden',
        description: 'Biophilic urban garden showcasing rainwater harvesting and solar supertrees.',
        country: 'Singapore',
        countryCode: 'SG',
        city: 'Singapore',
        location: { type: 'Point', coordinates: [103.8636, 1.2816] },
        verificationStatus: 'verified',
        sourceAttribution: 'Sample Demo Reference Entry',
        isDemo: true
      },
      {
        name: 'Karura Urban Forest Reserve',
        category: 'forest',
        description: 'Protected urban forest ecosystem with native reforestation trails.',
        country: 'Kenya',
        countryCode: 'KE',
        city: 'Nairobi',
        location: { type: 'Point', coordinates: [36.8266, -1.2421] },
        verificationStatus: 'verified',
        sourceAttribution: 'Sample Demo Reference Entry',
        isDemo: true
      },
      {
        name: 'Ibirapuera Green & Cycling Corridor',
        category: 'green_space',
        description: 'Public park and low-carbon cycling corridor.',
        country: 'Brazil',
        countryCode: 'BR',
        stateProvince: 'São Paulo',
        city: 'São Paulo',
        location: { type: 'Point', coordinates: [-46.6576, -23.5874] },
        verificationStatus: 'verified',
        sourceAttribution: 'Sample Demo Reference Entry',
        isDemo: true
      },
      {
        name: 'Tiergarten Ecological Zone',
        category: 'park',
        description: 'Central urban woodland and bicycle transit spine.',
        country: 'Germany',
        countryCode: 'DE',
        city: 'Berlin',
        location: { type: 'Point', coordinates: [13.3501, 52.5145] },
        verificationStatus: 'verified',
        sourceAttribution: 'Sample Demo Reference Entry',
        isDemo: true
      },
      {
        name: 'Yoyogi Park & Urban Canopy',
        category: 'park',
        description: 'Dense urban tree canopy mitigating city heat-island effect.',
        country: 'Japan',
        countryCode: 'JP',
        city: 'Tokyo',
        location: { type: 'Point', coordinates: [139.6949, 35.6717] },
        verificationStatus: 'verified',
        sourceAttribution: 'Sample Demo Reference Entry',
        isDemo: true
      },
      {
        name: 'Community Solar Microgrid Initiative',
        category: 'renewable_energy',
        description: 'Community-proposed solar array mapping entry awaiting verification.',
        country: 'India',
        countryCode: 'IN',
        stateProvince: 'Maharashtra',
        city: 'Pune',
        location: { type: 'Point', coordinates: [73.8567, 18.5204] },
        verificationStatus: 'community_pending',
        sourceAttribution: 'Sample Community Demo Submission',
        isDemo: true
      }
    ]);
  }

  const existingDrives = await PlantationDrive.countDocuments({ isDemo: true });
  if (existingDrives === 0) {
    const nextMonth = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000);
    await PlantationDrive.insertMany([
      {
        title: 'Global Urban Canopy Native Sapling Drive',
        description: 'Community-led native tree planting to restore urban shade and bird habitats.',
        organizer: 'GreenCity Global Volunteers (Demo)',
        country: 'Kenya',
        countryCode: 'KE',
        city: 'Nairobi',
        coordinates: { lat: -1.2421, lng: 36.8266 },
        eventDate: nextMonth,
        targetTrees: 500,
        treesPlanted: 120,
        status: 'upcoming',
        isDemo: true
      },
      {
        title: 'Riverfront Riparian Restoration',
        description: 'Planting flood-resilient native shrubs along urban riverbanks.',
        organizer: 'Clean Rivers Alliance (Demo)',
        country: 'United Kingdom',
        countryCode: 'GB',
        city: 'London',
        coordinates: { lat: 51.5074, lng: -0.1278 },
        eventDate: nextMonth,
        targetTrees: 300,
        treesPlanted: 85,
        status: 'upcoming',
        isDemo: true
      }
    ]);
  }

  const existingDemoPledges = await Pledge.countDocuments({ isDemo: true });
  if (existingDemoPledges === 0) {
    await Pledge.insertMany([
      {
        publicDisplayName: 'A. Silva',
        category: 'sustainable_transport',
        statement: 'I pledge to commute by bicycle or metro at least 4 days a week.',
        country: 'Brazil',
        countryCode: 'BR',
        city: 'São Paulo',
        isDemo: true
      },
      {
        publicDisplayName: 'M. Sato',
        category: 'save_electricity',
        statement: 'I pledge to cut household peak electricity use by 20% this quarter.',
        country: 'Japan',
        countryCode: 'JP',
        city: 'Tokyo',
        isDemo: true
      },
      {
        publicDisplayName: 'L. Mensah',
        category: 'protect_forests',
        statement: 'I pledge to support native urban tree planting in my neighborhood.',
        country: 'Ghana',
        countryCode: 'GH',
        city: 'Accra',
        isDemo: true
      }
    ]);
  }
}

// Allow running directly via `node utils/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  import('../config/db.js').then(async ({ connectDatabase, disconnectDatabase }) => {
    await connectDatabase();
    await ensureBaseCatalog();
    await seedOptionalDemoData();
    console.log('[Seed] Catalog and sample demo data seeded.');
    await disconnectDatabase();
    process.exit(0);
  });
}
