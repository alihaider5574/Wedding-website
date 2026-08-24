/**
 * seed.js — One-time script to upload local images to Cloudinary
 * and seed MongoDB Atlas with default data + Cloudinary URLs.
 *
 * Usage:
 *   1. Fill in your .env file with MONGODB_URI and Cloudinary credentials
 *   2. Run: node seed.js
 *   3. This will upload all images from public/images/ to Cloudinary
 *      and insert default data into MongoDB with the Cloudinary URLs
 *
 * ⚠️ Only run this once! It will skip seeding if data already exists.
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { readdirSync } from 'fs';
import { join, dirname, basename, extname } from 'path';
import { fileURLToPath } from 'url';

import { Hero, Story, Events, Travel, Party, Gallery, Rsvp, Registry, Faq, Footer } from './models/index.js';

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

  const urlMap = {}; // maps "/images/filename.png" -> cloudinary URL

  for (const file of files) {
    const localPath = join(imagesDir, file);
    const publicId = `wedding/${basename(file, extname(file))}`;

    try {
      const result = await cloudinary.uploader.upload(localPath, {
        public_id: publicId,
        overwrite: true,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      });
      urlMap[`/images/${file}`] = result.secure_url;
      console.log(`  ✅ ${file} → ${result.secure_url}`);
    } catch (err) {
      console.error(`  ❌ Failed to upload ${file}:`, err.message);
      // Fall back to local path
      urlMap[`/images/${file}`] = `/images/${file}`;
    }
  }

  return urlMap;
}

// =========================================
//  2. Replace local image paths with Cloudinary URLs
// =========================================
function replaceImageUrls(obj, urlMap) {
  if (typeof obj === 'string') {
    return urlMap[obj] || obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => replaceImageUrls(item, urlMap));
  }
  if (obj && typeof obj === 'object') {
    const result = {};
    for (const [key, val] of Object.entries(obj)) {
      result[key] = replaceImageUrls(val, urlMap);
    }
    return result;
  }
  return obj;
}

// =========================================
//  3. Seed MongoDB
// =========================================
async function seed() {
  // Connect to MongoDB
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>')) {
    console.error('❌ Please set MONGODB_URI in your .env file first!');
    process.exit(1);
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
    console.error('❌ Please set Cloudinary credentials in your .env file first!');
    process.exit(1);
  }

  console.log('🔗 Connecting to MongoDB Atlas...');
  await mongoose.connect(uri);
  console.log('✅ Connected!\n');

  // Upload images first
  const urlMap = await uploadImages();
  console.log(`\n📦 Image URL mapping complete (${Object.keys(urlMap).length} images)\n`);

  // Default data (same as server.js defaults)
  const DEFAULTS = {
    hero: {
      preTitle: 'Together with their families',
      name1: 'Alexander',
      name2: 'Isabella',
      weddingDate: '2026-10-18T16:00:00',
      venue: 'The Grand Estate, Napa Valley',
      ctaText: 'Kindly Respond',
      heroImage: '/images/hero.png',
    },
    story: {
      label: 'Our Journey',
      title: 'Our Story',
      subtitle: 'Every love story is beautiful, but ours is our favorite — a winding path of laughter, quiet moments, and the kind of knowing that settles deep in your bones.',
      milestones: [
        { year: 'Summer 2019', title: 'How We Met', description: 'A mutual friend\'s rooftop dinner party in the city.', image: '/images/gallery4.png' },
        { year: 'Spring 2020', title: 'The First "I Love You"', description: 'During a Sunday morning hike through the redwoods.', image: '/images/gallery1.png' },
        { year: 'December 2022', title: 'Moving In Together', description: 'A tiny apartment with creaky floors and a kitchen barely big enough for two.', image: '/images/gallery3.png' },
        { year: 'June 2025', title: 'The Proposal', description: 'At sunset, with the waves below and the sky burning gold.', image: '/images/gallery6.png' },
      ],
    },
    gallery: {
      label: 'Captured Moments',
      title: 'Gallery',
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
    party: {
      label: 'The People We Love',
      title: 'Wedding Party',
      subtitle: 'The extraordinary people standing beside us on our day',
      bridesmaids: [
        { name: 'Sophia Chen', role: 'Maid of Honor', bio: 'Isabella\'s best friend since college.', image: '/images/gallery1.png' },
        { name: 'Olivia Martinez', role: 'Bridesmaid', bio: 'Isabella\'s sister and the family\'s resident comedian.', image: '/images/gallery4.png' },
        { name: 'Emma Thompson', role: 'Bridesmaid', bio: 'A childhood friend who flew across the country.', image: '/images/gallery6.png' },
      ],
      groomsmen: [
        { name: 'James Mitchell', role: 'Best Man', bio: 'Alexander\'s brother and lifelong partner in crime.', image: '/images/gallery2.png' },
        { name: 'Daniel Park', role: 'Groomsman', bio: 'College roommate turned business partner.', image: '/images/gallery3.png' },
        { name: 'Lucas Rivera', role: 'Groomsman', bio: 'Alexander\'s oldest friend.', image: '/images/gallery5.png' },
      ],
    },
  };

  // Replace image URLs with Cloudinary URLs
  const seededData = replaceImageUrls(DEFAULTS, urlMap);

  // Seed each collection (skip if data exists)
  const seeds = [
    { model: Hero, key: 'hero' },
    { model: Story, key: 'story' },
    { model: Gallery, key: 'gallery' },
    { model: Party, key: 'party' },
  ];

  // These don't have images, seed with originals
  const noImageSeeds = [
    { model: Events, data: {
      label: 'The Celebration', title: 'Event Details',
      subtitle: 'We would be honored to have you share in the joy of our wedding day',
      ceremony: { label: 'The Ceremony', title: 'Exchange of Vows', time: 'Four o\'clock in the afternoon', location: 'The Rose Garden', venue: 'The Grand Estate', address: '1234 Vineyard Lane\nNapa Valley, CA 94558', dressCode: 'Black Tie Optional' },
      reception: { label: 'The Reception', title: 'Dinner & Dancing', time: 'Six o\'clock in the evening', location: 'The Grand Ballroom', venue: 'The Grand Estate', address: '1234 Vineyard Lane\nNapa Valley, CA 94558', dressCode: 'Cocktail attire welcome' },
      mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d49715.07226863959!2d-122.32!3d38.30',
      directionsUrl: 'https://maps.google.com/?q=Napa+Valley+CA',
    }},
    { model: Travel, data: {
      label: 'Getting There', title: 'Travel & Stay',
      subtitle: 'Napa Valley is a destination worth savoring.',
      hotels: [
        { name: 'The Vineyard Inn', stars: 5, distance: '0.5 miles from venue', description: 'A boutique hotel nestled among the vineyards.', link: '#', image: '' },
        { name: 'Napa Valley Lodge', stars: 4, distance: '2 miles from venue', description: 'Charming lodge with a pool and spa.', link: '#', image: '' },
        { name: 'The Harvest Inn', stars: 4, distance: '3.5 miles from venue', description: 'Cozy and affordable with beautiful garden grounds.', link: '#', image: '' },
      ],
      transport: ['The nearest airport is SFO.', 'Complimentary valet parking.', 'Shuttle available.', 'VINE bus regional transit.'],
      attractions: ['Opus One Winery', 'Oxbow Public Market', 'Napa Valley Wine Train', 'Hot air balloon rides'],
    }},
    { model: Registry, data: {
      label: 'With Gratitude', title: 'Registry',
      note: 'Your presence at our wedding is the greatest gift of all.',
      registries: [
        { name: 'Crate & Barrel', description: 'Kitchen essentials and home décor.', icon: 'home', link: '#' },
        { name: 'Honeymoon Fund', description: 'Help us create unforgettable memories.', icon: 'plane', link: '#' },
        { name: 'Williams Sonoma', description: 'Cookware, linens, and things that make a house a home.', icon: 'gift', link: '#' },
      ],
    }},
    { model: Faq, data: {
      label: 'Questions', title: 'Frequently Asked',
      subtitle: 'Everything you need to know before the big day',
      questions: [
        { q: 'What is the dress code?', a: 'Black tie optional.' },
        { q: 'Can I bring a plus-one?', a: 'Only guests named on the invitation.' },
        { q: 'Are children welcome?', a: 'Adults-only celebration.' },
        { q: 'Where should I park?', a: 'Complimentary valet parking.' },
        { q: 'When is the RSVP deadline?', a: 'September 1, 2026.' },
      ],
    }},
    { model: Footer, data: {
      monogram: 'A & I',
      hashtag: '#AlexanderAndIsabella',
      contactEmail: 'wedding@alexanderandisabella.com',
      contactPhone: '(555) 123-4567',
      contactName: 'Sarah Mitchell (Maid of Honor)',
      creditText: 'Made with love for October 18, 2026',
    }},
  ];

  console.log('\n🌱 Seeding database...\n');

  for (const { model, key } of seeds) {
    const count = await model.countDocuments();
    if (count === 0) {
      await model.create(seededData[key]);
      console.log(`  ✅ Seeded ${key} (with Cloudinary image URLs)`);
    } else {
      console.log(`  ⏭️  ${key} already has data, skipping`);
    }
  }

  for (const { model, data } of noImageSeeds) {
    const count = await model.countDocuments();
    if (count === 0) {
      await model.create(data);
      console.log(`  ✅ Seeded ${model.modelName}`);
    } else {
      console.log(`  ⏭️  ${model.modelName} already has data, skipping`);
    }
  }

  console.log('\n🎉 Seed complete! Your database and images are ready.');
  console.log('   You can now run: node server.js\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
