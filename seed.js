/**
 * seed.js — Upload local images to Cloudinary + seed Neon PostgreSQL
 *
 * Usage:
 *   1. Fill in your .env file
 *   2. Run: node seed.js
 */

import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';
import { readdirSync } from 'fs';
import { join, dirname, basename, extname } from 'path';
import { fileURLToPath } from 'url';
import { initDB, upsertSection, getSection, pool } from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// =========================================
//  1. Upload local images to Cloudinary
// =========================================
async function uploadImages() {
  const imagesDir = join(__dirname, 'public', 'images');
  const files = readdirSync(imagesDir).filter(f =>
    ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(extname(f).toLowerCase())
  );

  console.log(`\n📸 Uploading ${files.length} images to Cloudinary...\n`);

  const urlMap = {};

  for (const file of files) {
    const localPath = join(imagesDir, file);
    const publicId = `wedding/${basename(file, extname(file))}`;

    try {
      const result = await cloudinary.uploader.upload(localPath, {
        public_id: publicId,
        overwrite: true,
        resource_type: 'image',
      });
      urlMap[`/images/${file}`] = result.secure_url;
      console.log(`  ✅ ${file} → ${result.secure_url}`);
    } catch (err) {
      console.error(`  ❌ Failed to upload ${file}:`, err.message);
      urlMap[`/images/${file}`] = `/images/${file}`;
    }
  }

  return urlMap;
}

// =========================================
//  2. Replace local paths with Cloudinary URLs
// =========================================
function replaceUrls(obj, urlMap) {
  if (typeof obj === 'string') return urlMap[obj] || obj;
  if (Array.isArray(obj)) return obj.map(item => replaceUrls(item, urlMap));
  if (obj && typeof obj === 'object') {
    const result = {};
    for (const [key, val] of Object.entries(obj)) {
      result[key] = replaceUrls(val, urlMap);
    }
    return result;
  }
  return obj;
}

// =========================================
//  3. Seed data
// =========================================
async function seed() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL not set in .env!');
    process.exit(1);
  }
  if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
    console.error('❌ Cloudinary credentials not set in .env!');
    process.exit(1);
  }

  console.log('🔗 Connecting to Neon PostgreSQL...');
  await initDB();
  console.log('');

  // Upload images
  const urlMap = await uploadImages();
  console.log(`\n📦 Image mapping complete (${Object.keys(urlMap).length} images)\n`);

  // Default data
  const DEFAULTS = {
    hero: {
      preTitle: 'Together with their families',
      name1: 'Alexander', name2: 'Isabella',
      weddingDate: '2026-10-18T16:00:00',
      venue: 'The Grand Estate, Napa Valley',
      ctaText: 'Kindly Respond',
      heroImage: '/images/hero.png',
    },
    story: {
      label: 'Our Journey', title: 'Our Story',
      subtitle: 'Every love story is beautiful, but ours is our favorite — a winding path of laughter, quiet moments, and the kind of knowing that settles deep in your bones.',
      milestones: [
        { year: 'Summer 2019', title: 'How We Met', description: 'A mutual friend\'s rooftop dinner party in the city. She wore a yellow sundress; he couldn\'t stop telling terrible jokes. By dessert, they\'d exchanged numbers and the promise of "getting coffee sometime."', image: '/images/gallery4.png' },
        { year: 'Spring 2020', title: 'The First "I Love You"', description: 'During a Sunday morning hike through the redwoods, fog still clinging to the treetops. He said it first — halfway up the trail, slightly out of breath, completely certain.', image: '/images/gallery1.png' },
        { year: 'December 2022', title: 'Moving In Together', description: 'A tiny apartment with creaky floors and a kitchen barely big enough for two. They painted the walls on a whim, argued over bookshelves, and learned that love is also patience.', image: '/images/gallery3.png' },
        { year: 'June 2025', title: 'The Proposal', description: 'He planned a quiet weekend at the coast. At sunset, with the waves below and the sky burning gold, he knelt down. She laughed, then cried, then said yes before he could finish asking.', image: '/images/gallery6.png' },
      ],
    },
    events: {
      label: 'The Celebration', title: 'Event Details',
      subtitle: 'We would be honored to have you share in the joy of our wedding day',
      ceremony: { label: 'The Ceremony', title: 'Exchange of Vows', time: 'Four o\'clock in the afternoon', location: 'The Rose Garden', venue: 'The Grand Estate', address: '1234 Vineyard Lane\nNapa Valley, CA 94558', dressCode: 'Black Tie Optional' },
      reception: { label: 'The Reception', title: 'Dinner & Dancing', time: 'Six o\'clock in the evening', location: 'The Grand Ballroom', venue: 'The Grand Estate', address: '1234 Vineyard Lane\nNapa Valley, CA 94558', dressCode: 'Cocktail attire welcome' },
      mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d49715.07226863959!2d-122.32!3d38.30!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808450d8ccbb64e7%3A0x47c13fbc50e85fb9!2sNapa%2C%20CA!5e0!3m2!1sen!2sus!4v1',
      directionsUrl: 'https://maps.google.com/?q=Napa+Valley+CA',
    },
    travel: {
      label: 'Getting There', title: 'Travel & Stay',
      subtitle: 'Napa Valley is a destination worth savoring. We hope you\'ll extend your stay and enjoy everything wine country has to offer.',
      hotels: [
        { name: 'The Vineyard Inn', stars: 5, distance: '0.5 miles from venue', description: 'A boutique hotel nestled among the vineyards.', link: '#', image: '' },
        { name: 'Napa Valley Lodge', stars: 4, distance: '2 miles from venue', description: 'Charming lodge with a pool and spa.', link: '#', image: '' },
        { name: 'The Harvest Inn', stars: 4, distance: '3.5 miles from venue', description: 'Cozy and affordable with beautiful garden grounds.', link: '#', image: '' },
      ],
      transport: ['The nearest airport is SFO, approximately 1.5 hours from the venue.', 'Complimentary valet parking will be provided at the venue.', 'A shuttle will run between The Vineyard Inn and the venue from 3:30 PM to midnight.', 'The VINE bus offers regional transit throughout Napa Valley.'],
      attractions: ['Opus One Winery — world-class tastings just minutes away.', 'Oxbow Public Market — artisan food, wine, and local crafts.', 'Napa Valley Wine Train — a scenic rail experience.', 'Hot air balloon rides over the vineyards at sunrise.'],
    },
    party: {
      label: 'The People We Love', title: 'Wedding Party',
      subtitle: 'The extraordinary people standing beside us on our day — each one a chapter in the story of who we are',
      bridesmaids: [
        { name: 'Sophia Chen', role: 'Maid of Honor', bio: 'Isabella\'s best friend since college and the keeper of all her secrets.', image: '/images/gallery1.png' },
        { name: 'Olivia Martinez', role: 'Bridesmaid', bio: 'Isabella\'s sister and the family\'s resident comedian.', image: '/images/gallery4.png' },
        { name: 'Emma Thompson', role: 'Bridesmaid', bio: 'A childhood friend who flew across the country to be here.', image: '/images/gallery6.png' },
      ],
      groomsmen: [
        { name: 'James Mitchell', role: 'Best Man', bio: 'Alexander\'s brother and lifelong partner in crime.', image: '/images/gallery2.png' },
        { name: 'Daniel Park', role: 'Groomsman', bio: 'College roommate turned business partner.', image: '/images/gallery3.png' },
        { name: 'Lucas Rivera', role: 'Groomsman', bio: 'Alexander\'s oldest friend — bonded over terrible action movies.', image: '/images/gallery5.png' },
      ],
    },
    gallery: {
      label: 'Captured Moments', title: 'Gallery',
      subtitle: 'A glimpse of the moments, details, and places that make our story beautiful',
      photos: [
        { src: '/images/hero.png', alt: 'Couple in the garden at golden hour' },
        { src: '/images/gallery1.png', alt: 'Bridal bouquet with peonies and roses' },
        { src: '/images/gallery2.png', alt: 'Ceremony setup with floral arch' },
        { src: '/images/gallery3.png', alt: 'Elegant reception table setting' },
        { src: '/images/gallery4.png', alt: 'Couple walking through vineyard at sunset' },
        { src: '/images/gallery5.png', alt: 'Three-tier wedding cake with gold leaf' },
        { src: '/images/gallery6.png', alt: 'Wedding rings on velvet box' },
      ],
    },
    registry: {
      label: 'With Gratitude', title: 'Registry',
      note: 'Your presence at our wedding is the greatest gift of all. But if you\'d like to honor us with something more, we\'ve curated a few registries below.',
      registries: [
        { name: 'Crate & Barrel', description: 'Kitchen essentials, home décor, and the beautiful everyday things.', icon: 'home', link: '#' },
        { name: 'Honeymoon Fund', description: 'Help us create unforgettable memories on our honeymoon to the Amalfi Coast.', icon: 'plane', link: '#' },
        { name: 'Williams Sonoma', description: 'Cookware, linens, and things that make a house a home.', icon: 'gift', link: '#' },
      ],
    },
    faq: {
      label: 'Questions', title: 'Frequently Asked',
      subtitle: 'Everything you need to know before the big day',
      questions: [
        { q: 'What is the dress code?', a: 'Black tie optional. We\'d love for you to dress up and feel your best! The ceremony is outdoors on grass, so keep that in mind for footwear.' },
        { q: 'Can I bring a plus-one?', a: 'Due to venue capacity, we can only accommodate guests specifically named on the invitation. If you received a "plus one" on your invite, you\'re welcome to bring a guest.' },
        { q: 'Are children welcome?', a: 'While we love your little ones, we\'ve decided to make this an adults-only celebration so everyone can relax and enjoy the evening.' },
        { q: 'Where should I park?', a: 'Complimentary valet parking is available at the venue entrance. Self-parking is also available in the main lot.' },
        { q: 'Will the ceremony be indoors or outdoors?', a: 'The ceremony will be held outdoors in The Rose Garden, weather permitting. In case of rain, we have a backup in the Glass Conservatory.' },
        { q: 'When is the RSVP deadline?', a: 'Please respond by September 1, 2026.' },
        { q: 'Can I take photos during the ceremony?', a: 'We kindly ask for an unplugged ceremony — put your phones away and be fully present with us. The reception is fair game!' },
        { q: 'What time should I arrive?', a: 'We recommend arriving by 3:30 PM. The ceremony begins promptly at 4:00 PM.' },
      ],
    },
    footer: {
      monogram: 'A & I',
      hashtag: '#AlexanderAndIsabella',
      contactEmail: 'wedding@alexanderandisabella.com',
      contactPhone: '(555) 123-4567',
      contactName: 'Sarah Mitchell (Maid of Honor)',
      creditText: 'Made with love for October 18, 2026',
    },
  };

  // Replace image paths with Cloudinary URLs
  const seededData = replaceUrls(DEFAULTS, urlMap);

  console.log('🌱 Seeding database...\n');

  for (const [name, data] of Object.entries(seededData)) {
    const existing = await getSection(name);
    if (!existing) {
      await upsertSection(name, data);
      console.log(`  ✅ Seeded ${name}`);
    } else {
      // Update existing data with Cloudinary URLs
      await upsertSection(name, data);
      console.log(`  🔄 Updated ${name} with Cloudinary URLs`);
    }
  }

  console.log('\n🎉 Seed complete! Database and images are ready.\n');

  await pool.end();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
