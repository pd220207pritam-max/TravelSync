import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Destination from '../models/Destination.js';
import Trip from '../models/Trip.js';
import Expense from '../models/Expense.js';

dotenv.config();

const categoriesData = [
  { name: 'Adventure', description: 'Thrilling expeditions, hikes, and outdoor pursuits.' },
  { name: 'Beach', description: 'Sun-drenched coastlines, crystal waters, and island retreats.' },
  { name: 'Mountains', description: 'Alpine peaks, scenic passes, and serene ridge trails.' },
  { name: 'Historical', description: 'Timeless architecture, ancient ruins, and cultural heritage.' },
  { name: 'Nature', description: 'National parks, lush rainforests, and wildlife sanctuaries.' },
  { name: 'City', description: 'Vibrant skylines, culinary hubs, and cosmopolitan escapes.' },
];

const destinationsData = [
  {
    name: 'Santorini',
    country: 'Greece',
    region: 'Cyclades',
    category: 'Beach',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: 'Iconic whitewashed cliffside villages overlooking the deep blue Aegean Sea.',
    description:
      'Perched atop dramatic volcanic cliffs, Santorini blends sunlit Cycladic architecture with world-famous sunsets in Oia, volcanic beaches, and crisp local Assyrtiko wines. Spend your days sailing across the caldera, wandering marble lanes in Fira, and dining over the water.',
    estimatedBudget: 2400,
    recommendedDays: 5,
    bestTimeToVisit: 'May – October',
    rating: 4.9,
    reviewCount: 1248,
    highlights: ['Oia Sunset', 'Caldera Catamaran Cruise', 'Ancient Akrotiri', 'Red Beach'],
    isPopular: true,
    isTrending: true,
  },
  {
    name: 'Kyoto',
    country: 'Japan',
    region: 'Kansai',
    category: 'Historical',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: 'Timeless wooden temples, bamboo groves, and serene tea houses.',
    description:
      'Japan’s cultural heart invites slow discovery—from the vermilion torii gates of Fushimi Inari at dawn to quiet matcha ceremonies in Gion. In spring cherry blossoms frame ancient canals; in autumn maple leaves set hillside shrines ablaze.',
    estimatedBudget: 2100,
    recommendedDays: 6,
    bestTimeToVisit: 'March – May & Oct – Nov',
    rating: 4.9,
    reviewCount: 1892,
    highlights: ['Fushimi Inari Shrine', 'Arashiyama Bamboo Grove', 'Kinkaku-ji', 'Gion District'],
    isPopular: true,
    isTrending: true,
  },
  {
    name: 'Swiss Alps & Zermatt',
    country: 'Switzerland',
    region: 'Valais',
    category: 'Mountains',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: 'Car-free alpine charm beneath the unmistakable silhouette of the Matterhorn.',
    description:
      'Experience precision Swiss hospitality surrounded by towering glacial peaks. Ride the Gornergrat railway for panoramic vistas, ski pristine winter slopes, or hike wildflower meadows along mirror-clear alpine lakes in summer.',
    estimatedBudget: 3200,
    recommendedDays: 5,
    bestTimeToVisit: 'Dec – Mar & Jun – Sep',
    rating: 4.8,
    reviewCount: 932,
    highlights: ['Matterhorn Glacier Paradise', 'Gornergrat Railway', 'Five Lakes Walk', 'Alpine Fondue'],
    isPopular: true,
    isTrending: false,
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    region: 'Lesser Sunda',
    category: 'Nature',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: 'Emerald rice terraces, sacred water temples, and tranquil surf coves.',
    description:
      'Bali pairs spiritual serenity with effortless tropical luxury. Unwind in Ubud’s rainforest villas, climb Mount Batur for sunrise, explore Uluwatu’s cliffside temples, and savour vibrant Balinese cuisine.',
    estimatedBudget: 1350,
    recommendedDays: 7,
    bestTimeToVisit: 'April – October',
    rating: 4.8,
    reviewCount: 2150,
    highlights: ['Tegallalang Rice Terraces', 'Uluwatu Temple', 'Mount Batur Sunrise', 'Nusa Penida'],
    isPopular: true,
    isTrending: true,
  },
  {
    name: 'Banff National Park',
    country: 'Canada',
    region: 'Alberta',
    category: 'Nature',
    image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: 'Turquoise glacial lakes framed by the rugged Canadian Rockies.',
    description:
      'Canada’s oldest national park is a sanctuary of crystalline waters, pine valleys, and dramatic limestone peaks. Paddle Lake Louise, drive the legendary Icefields Parkway, and spot elk along quiet mountain corridors.',
    estimatedBudget: 1950,
    recommendedDays: 5,
    bestTimeToVisit: 'June – September',
    rating: 4.9,
    reviewCount: 1120,
    highlights: ['Moraine Lake', 'Lake Louise Canoeing', 'Icefields Parkway', 'Johnston Canyon'],
    isPopular: false,
    isTrending: true,
  },
  {
    name: 'Amalfi Coast',
    country: 'Italy',
    region: 'Campania',
    category: 'Beach',
    image: 'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: 'Pastel cliffside towns scented with lemon groves and Mediterranean breezes.',
    description:
      'Winding coastal roads link Positano, Amalfi, and Ravello above sparkling Tyrrhenian waters. Indulge in fresh seafood pasta, boutique cliffside hotels, and private boat days to Capri.',
    estimatedBudget: 2750,
    recommendedDays: 5,
    bestTimeToVisit: 'May – September',
    rating: 4.8,
    reviewCount: 1410,
    highlights: ['Positano Beach', 'Path of the Gods', 'Ravello Gardens', 'Capri Boat Trip'],
    isPopular: true,
    isTrending: false,
  },
  {
    name: 'Queenstown',
    country: 'New Zealand',
    region: 'Otago',
    category: 'Adventure',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1200&q=80',
    gallery: [],
    shortDescription: 'The adventure capital of the world set beside Lake Wakatipu.',
    description:
      'Surrounded by the Remarkables mountain range, Queenstown thrills travellers with skydiving, jet boating, canyon swings, and scenic wine cycling. Pair adrenaline-filled mornings with tranquil lakeside evenings.',
    estimatedBudget: 2600,
    recommendedDays: 6,
    bestTimeToVisit: 'December – February',
    rating: 4.9,
    reviewCount: 840,
    highlights: ['Milford Sound Cruise', 'Skyline Gondola', 'Shotover Jet', 'Central Otago Vineyards'],
    isPopular: false,
    isTrending: true,
  },
  {
    name: 'New York City',
    country: 'United States',
    region: 'New York',
    category: 'City',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
    gallery: [],
    shortDescription: 'Unmatched skyline energy, iconic museums, and world-class dining.',
    description:
      'From morning coffee walks along the High Line to Broadway curtains in Midtown, New York moves at an electric pace. Explore diverse neighborhoods across Manhattan and Brooklyn, architectural landmarks, and rooftop views.',
    estimatedBudget: 2900,
    recommendedDays: 5,
    bestTimeToVisit: 'April – June & Sep – Nov',
    rating: 4.7,
    reviewCount: 3120,
    highlights: ['Central Park', 'The Met Museum', 'Brooklyn Bridge', 'Top of the Rock'],
    isPopular: true,
    isTrending: false,
  },
  {
    name: 'Rome',
    country: 'Italy',
    region: 'Lazio',
    category: 'Historical',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80',
    gallery: [],
    shortDescription: 'An open-air museum of ancient empires, piazzas, and espresso culture.',
    description:
      'Walk millennia of history from the Colosseum to the Pantheon and Vatican Museums. Every corner reveals Renaissance fountains, ivy-clad trattorias, and sunlit stone squares built for lingering.',
    estimatedBudget: 1900,
    recommendedDays: 4,
    bestTimeToVisit: 'April – June & Sep – Oct',
    rating: 4.8,
    reviewCount: 2480,
    highlights: ['Colosseum & Forum', 'Trevi Fountain', 'Vatican Museums', 'Trastevere Dining'],
    isPopular: false,
    isTrending: false,
  },
  {
    name: 'Reykjavik & Golden Circle',
    country: 'Iceland',
    region: 'Capital Region',
    category: 'Adventure',
    image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=1200&q=80',
    gallery: [],
    shortDescription: 'Geothermal lagoons, roaring waterfalls, and the northern lights.',
    description:
      'Iceland’s compact capital serves as the launchpad to otherworldly landscapes of black-sand beaches, erupting geysers, and glacier hikes. Unwind in warm mineral waters under dancing auroras.',
    estimatedBudget: 2850,
    recommendedDays: 5,
    bestTimeToVisit: 'Sep – Mar (Aurora) & Jun – Aug',
    rating: 4.9,
    reviewCount: 785,
    highlights: ['Blue Lagoon', 'Gullfoss Waterfall', 'Northern Lights Tour', 'Thingvellir Park'],
    isPopular: false,
    isTrending: true,
  },
  {
    name: 'Singapore',
    country: 'Singapore',
    region: 'Southeast Asia',
    category: 'City',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80',
    gallery: [],
    shortDescription: 'Futuristic gardens, gleaming architecture, and Michelin hawker stalls.',
    description:
      'A sleek city-state where lush vertical gardens meet effortless public transit and dynamic culinary traditions. Wander Marina Bay at dusk, explore heritage shophouses in Joo Chiat, and savor world-class street food.',
    estimatedBudget: 2050,
    recommendedDays: 4,
    bestTimeToVisit: 'February – April',
    rating: 4.8,
    reviewCount: 1640,
    highlights: ['Gardens by the Bay', 'Marina Bay Sands', 'Hawker Centres', 'Sentosa Island'],
    isPopular: false,
    isTrending: false,
  },
  {
    name: 'Patagonia',
    country: 'Chile',
    region: 'Magallanes',
    category: 'Mountains',
    image: 'https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1200&q=80',
    gallery: [],
    shortDescription: 'Granite spires, windswept steppe, and vast southern glaciers.',
    description:
      'At the edge of the Americas, Torres del Paine delivers raw, unforgettable wilderness. Trek iconic granite peaks, cruise past calving blue icebergs, and stay in minimalist eco-lodges overlooking silent valleys.',
    estimatedBudget: 3100,
    recommendedDays: 8,
    bestTimeToVisit: 'November – March',
    rating: 4.9,
    reviewCount: 620,
    highlights: ['Torres del Paine Base', 'Grey Glacier', 'French Valley', 'Wildlife Safari'],
    isPopular: false,
    isTrending: false,
  },
];

export const seedDatabase = async ({ force = false } = {}) => {
  const existingDestinations = await Destination.countDocuments();
  const existingUsers = await User.countDocuments();

  if (!force && existingDestinations > 0 && existingUsers > 0) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  console.log('Seeding TravelSync database...');

  if (force) {
    await Promise.all([
      Category.deleteMany({}),
      Destination.deleteMany({}),
      Trip.deleteMany({}),
      Expense.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  // Categories
  for (const cat of categoriesData) {
    await Category.findOneAndUpdate(
      { name: cat.name },
      { ...cat, slug: cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
      { upsert: true, new: true }
    );
  }

  // Destinations
  const seededDestinations = [];
  for (const dest of destinationsData) {
    const doc = await Destination.findOneAndUpdate(
      { name: dest.name, country: dest.country },
      dest,
      { upsert: true, new: true }
    );
    seededDestinations.push(doc);
  }

  // Demo & Admin users
  let adminUser = await User.findOne({ email: 'admin@travelsync.com' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Aria Chen',
      email: 'admin@travelsync.com',
      password: 'Password123!',
      role: 'admin',
      location: 'San Francisco, USA',
      bio: 'Head of Travel Operations at TravelSync.',
    });
  }

  let demoUser = await User.findOne({ email: 'demo@travelsync.com' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Jordan Rivera',
      email: 'demo@travelsync.com',
      password: 'Password123!',
      role: 'user',
      location: 'Seattle, USA',
      phone: '+1 (555) 234-8910',
      bio: 'Product designer and avid photographer exploring coastlines and historic cities.',
      favourites: [
        seededDestinations[0]._id,
        seededDestinations[1]._id,
        seededDestinations[2]._id,
      ],
    });
  }

  const userTripCount = await Trip.countDocuments({ user: demoUser._id });
  if (userTripCount === 0) {
    const now = new Date();
    const daysFromNow = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

    const kyotoTrip = await Trip.create({
      user: demoUser._id,
      title: 'Autumn in Kyoto',
      destination: 'Kyoto, Japan',
      destinationRef: seededDestinations[1]._id,
      coverImage: seededDestinations[1].image,
      startDate: daysFromNow(24),
      endDate: daysFromNow(30),
      travellers: 2,
      budget: 4200,
      status: 'upcoming',
      notes:
        'Book JR Pass two weeks ahead. Reserve kaiseki dinner in Gion for Day 3. Pack comfortable walking shoes for shrine trails.',
      itinerary: [
        {
          dayNumber: 1,
          time: '14:00',
          title: 'Check in at Boutique Ryokan in Higashiyama',
          location: 'Higashiyama Ward',
          type: 'Stay',
          estimatedCost: 0,
          notes: 'Drop luggage and enjoy welcome matcha.',
        },
        {
          dayNumber: 1,
          time: '17:30',
          title: 'Evening Walk Through Gion & Pontocho Alley',
          location: 'Gion District',
          type: 'Sightseeing',
          estimatedCost: 65,
          notes: 'Dinner reservation at Kamogawa river deck.',
        },
        {
          dayNumber: 2,
          time: '07:00',
          title: 'Fushimi Inari Taisha Early Hike',
          location: 'Fushimi Ward',
          type: 'Activity',
          estimatedCost: 0,
          notes: 'Arrive early to avoid crowds along the torii gates.',
        },
        {
          dayNumber: 2,
          time: '12:30',
          title: 'Nishiki Market Tasting Tour',
          location: 'Central Kyoto',
          type: 'Dining',
          estimatedCost: 55,
          notes: 'Try yuba, sesame ice cream, and local pickles.',
        },
        {
          dayNumber: 3,
          time: '08:30',
          title: 'Arashiyama Bamboo Grove & Tenryu-ji',
          location: 'Arashiyama',
          type: 'Sightseeing',
          estimatedCost: 30,
          notes: 'Rent bikes along the Katsura River.',
        },
      ],
    });

    const santoriniTrip = await Trip.create({
      user: demoUser._id,
      title: 'Santorini Summer Escape',
      destination: 'Santorini, Greece',
      destinationRef: seededDestinations[0]._id,
      coverImage: seededDestinations[0].image,
      startDate: daysFromNow(75),
      endDate: daysFromNow(80),
      travellers: 2,
      budget: 3800,
      status: 'upcoming',
      notes: 'Request caldera-facing balcony. Confirm ferry transfer from Athens Piraeus.',
      itinerary: [
        {
          dayNumber: 1,
          time: '15:00',
          title: 'Settle in at Oia Cliffside Suite',
          location: 'Oia Village',
          type: 'Stay',
          estimatedCost: 0,
          notes: '',
        },
        {
          dayNumber: 1,
          time: '19:15',
          title: 'Sunset Viewing at Oia Castle',
          location: 'Oia Castle Ruins',
          type: 'Sightseeing',
          estimatedCost: 0,
          notes: 'Best views 45 minutes before sunset.',
        },
        {
          dayNumber: 2,
          time: '10:30',
          title: 'Semi-Private Caldera Catamaran Cruise',
          location: 'Ammoudi Bay',
          type: 'Activity',
          estimatedCost: 320,
          notes: 'Includes lunch, snorkeling gear, and hot springs stop.',
        },
      ],
    });

    const banffTrip = await Trip.create({
      user: demoUser._id,
      title: 'Banff Alpine Weekend',
      destination: 'Banff National Park, Canada',
      destinationRef: seededDestinations[4]._id,
      coverImage: seededDestinations[4].image,
      startDate: daysFromNow(-60),
      endDate: daysFromNow(-55),
      travellers: 2,
      budget: 2600,
      status: 'completed',
      notes: 'Incredible turquoise water at Moraine Lake. Best memories driving the Icefields Parkway.',
      itinerary: [
        {
          dayNumber: 1,
          time: '08:00',
          title: 'Sunrise Canoeing on Lake Louise',
          location: 'Lake Louise',
          type: 'Activity',
          estimatedCost: 140,
          completed: true,
        },
        {
          dayNumber: 2,
          time: '10:00',
          title: 'Johnston Canyon Upper Falls Trail',
          location: 'Bow Valley Parkway',
          type: 'Activity',
          estimatedCost: 0,
          completed: true,
        },
      ],
    });

    await Expense.insertMany([
      {
        user: demoUser._id,
        trip: kyotoTrip._id,
        title: 'Round-trip Flights (SEA → KIX)',
        category: 'Transport',
        amount: 1420,
        date: daysFromNow(-5),
        notes: 'Booked economy flex seats.',
      },
      {
        user: demoUser._id,
        trip: kyotoTrip._id,
        title: 'Higashiyama Boutique Ryokan (Deposit)',
        category: 'Hotel',
        amount: 850,
        date: daysFromNow(-3),
        notes: 'Includes traditional breakfast.',
      },
      {
        user: demoUser._id,
        trip: kyotoTrip._id,
        title: 'Tea Ceremony & Kimono Rental',
        category: 'Activities',
        amount: 185,
        date: daysFromNow(-1),
        notes: 'Confirmed for Day 2 afternoon.',
      },
      {
        user: demoUser._id,
        trip: kyotoTrip._id,
        title: 'Kaiseki Dinner Reservation',
        category: 'Food',
        amount: 240,
        date: daysFromNow(-1),
        notes: 'Pre-paid seasonal menu.',
      },
      {
        user: demoUser._id,
        trip: santoriniTrip._id,
        title: 'Athens–Santorini Ferry Tickets',
        category: 'Transport',
        amount: 210,
        date: daysFromNow(-2),
        notes: 'Business class deck.',
      },
      {
        user: demoUser._id,
        trip: santoriniTrip._id,
        title: 'Oia Cave Suite Reservation',
        category: 'Hotel',
        amount: 1120,
        date: daysFromNow(-2),
        notes: 'Partial deposit.',
      },
      {
        user: demoUser._id,
        trip: banffTrip._id,
        title: 'Car Rental & Parks Canada Pass',
        category: 'Transport',
        amount: 490,
        date: daysFromNow(-61),
        notes: 'AWD SUV.',
      },
      {
        user: demoUser._id,
        trip: banffTrip._id,
        title: 'Alpine Lodge Stay (4 nights)',
        category: 'Hotel',
        amount: 1240,
        date: daysFromNow(-60),
        notes: 'Mountain view room.',
      },
      {
        user: demoUser._id,
        trip: banffTrip._id,
        title: 'Restaurants & Trail Supplies',
        category: 'Food',
        amount: 380,
        date: daysFromNow(-57),
        notes: 'Banff Ave dining.',
      },
      {
        user: demoUser._id,
        trip: banffTrip._id,
        title: 'Canoe Rental & Gondola',
        category: 'Activities',
        amount: 265,
        date: daysFromNow(-58),
        notes: '',
      },
      {
        user: demoUser._id,
        trip: banffTrip._id,
        title: 'Souvenirs & Local Coffee Beans',
        category: 'Other',
        amount: 95,
        date: daysFromNow(-55),
        notes: '',
      },
    ]);
  }

  console.log(
    `Seed complete: ${seededDestinations.length} destinations, ${categoriesData.length} categories.`
  );
};

// Allow standalone CLI execution: `npm run seed`
const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const forceFlag = process.argv.includes('--force');
  connectDB()
    .then(() => seedDatabase({ force: forceFlag }))
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}
