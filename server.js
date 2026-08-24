import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

import {
  initDB, getSection, upsertSection, updateSectionPartial,
  getAllRsvps, createRsvp, deleteRsvp, seedIfEmpty,
} from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// =========================================
//  CLOUDINARY CONFIG
// =========================================
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const cloudStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'wedding',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  },
});

const upload = multer({
  storage: cloudStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// =========================================
//  MIDDLEWARE
// =========================================
app.use(cors());
app.use(express.json());

// Serve static images (fallback for default local images)
const IMAGES_DIR = join(__dirname, 'public', 'images');
if (existsSync(IMAGES_DIR)) {
  app.use('/images', express.static(IMAGES_DIR));
}

// =========================================
//  DB INITIALIZATION (lazy for serverless)
// =========================================
let dbReady = false;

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
      { name: 'The Vineyard Inn', stars: 5, distance: '0.5 miles from venue', description: 'A boutique hotel nestled among the vineyards. We\'ve reserved a room block — mention "Hartwell-Ross Wedding" when booking.', link: '#', image: '' },
      { name: 'Napa Valley Lodge', stars: 4, distance: '2 miles from venue', description: 'Charming lodge with a pool and spa. Complimentary wine tasting for guests.', link: '#', image: '' },
      { name: 'The Harvest Inn', stars: 4, distance: '3.5 miles from venue', description: 'Cozy and affordable with beautiful garden grounds.', link: '#', image: '' },
    ],
    transport: [
      'The nearest airport is SFO, approximately 1.5 hours from the venue.',
      'Complimentary valet parking will be provided at the venue.',
      'A shuttle will run between The Vineyard Inn and the venue from 3:30 PM to midnight.',
      'The VINE bus offers regional transit throughout Napa Valley.',
    ],
    attractions: [
      'Opus One Winery — world-class tastings just minutes away.',
      'Oxbow Public Market — artisan food, wine, and local crafts.',
      'Napa Valley Wine Train — a scenic rail experience.',
      'Hot air balloon rides over the vineyards at sunrise.',
    ],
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

async function ensureDB() {
  if (dbReady) return;
  await initDB();
  await seedIfEmpty(DEFAULTS);
  dbReady = true;
}

// Middleware: ensure DB is ready on every API call (important for serverless cold starts)
app.use('/api', async (req, res, next) => {
  try {
    await ensureDB();
    next();
  } catch (err) {
    console.error('DB init error:', err);
    res.status(500).json({ success: false, error: 'Database connection failed' });
  }
});

// =========================================
//  ROOT — API Overview
// =========================================
app.get('/api', (req, res) => {
  res.json({
    name: '💒 Wedding Website API',
    status: 'Running',
    database: 'Neon PostgreSQL',
    images: 'Cloudinary',
  });
});

// =========================================
//  GENERAL IMAGE UPLOAD
// =========================================
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  console.log(`📸 Image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, filename: req.file.filename });
});

// =========================================
//  GENERIC SECTION ROUTES (hero, story, events, travel, party, gallery, registry, faq, footer)
// =========================================
const SECTION_NAMES = ['hero', 'story', 'events', 'travel', 'party', 'gallery', 'registry', 'faq', 'footer'];

for (const name of SECTION_NAMES) {
  // GET
  app.get(`/api/${name}`, async (req, res) => {
    const data = await getSection(name);
    res.json({ success: true, data });
  });

  // PUT
  app.put(`/api/${name}`, async (req, res) => {
    const current = await getSection(name);
    if (!current) return res.status(404).json({ success: false, error: `${name} not found` });
    const updated = { ...current, ...req.body };
    await upsertSection(name, updated);
    console.log(`✅ ${name} updated`);
    res.json({ success: true, data: updated });
  });
}

// =========================================
//  HERO IMAGE UPLOAD
// =========================================
app.post('/api/hero/image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const current = await getSection('hero');
  const updated = { ...current, heroImage: imageUrl };
  await upsertSection('hero', updated);
  console.log(`✅ Hero image updated: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, data: updated });
});

// =========================================
//  STORY IMAGE UPLOAD
// =========================================
app.post('/api/story/image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const milestoneIndex = parseInt(req.body.milestoneIndex);
  if (!isNaN(milestoneIndex)) {
    const current = await getSection('story');
    if (current?.milestones?.[milestoneIndex]) {
      current.milestones[milestoneIndex].image = imageUrl;
      await upsertSection('story', current);
    }
  }
  console.log(`✅ Story image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl });
});

// =========================================
//  PARTY IMAGE UPLOAD
// =========================================
app.post('/api/party/image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const { side, index } = req.body;
  const idx = parseInt(index);
  if (side && !isNaN(idx)) {
    const current = await getSection('party');
    if (current?.[side]?.[idx]) {
      current[side][idx].image = imageUrl;
      await upsertSection('party', current);
    }
  }
  console.log(`✅ Party member image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl });
});

// =========================================
//  GALLERY UPLOAD & DELETE
// =========================================
app.post('/api/gallery/upload', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const alt = req.body.alt || 'Wedding photo';
  const current = await getSection('gallery');
  current.photos.push({ src: imageUrl, alt });
  await upsertSection('gallery', current);
  console.log(`✅ Gallery photo added: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, data: current });
});

app.delete('/api/gallery/:index', async (req, res) => {
  const idx = parseInt(req.params.index);
  const current = await getSection('gallery');
  if (current?.photos?.[idx]) {
    current.photos.splice(idx, 1);
    await upsertSection('gallery', current);
    console.log(`✅ Gallery photo removed at index ${idx}`);
    res.json({ success: true, data: current });
  } else {
    res.status(404).json({ success: false, error: 'Photo not found' });
  }
});

// =========================================
//  RSVP
// =========================================
app.get('/api/rsvp', async (req, res) => {
  const responses = await getAllRsvps();
  const attending = responses.filter(r => r.attendance === 'yes');
  const declined = responses.filter(r => r.attendance === 'no');
  const totalGuests = attending.reduce((sum, r) => sum + parseInt(r.guest_count || '1'), 0);
  res.json({
    success: true,
    summary: { total: responses.length, attending: attending.length, declined: declined.length, totalGuests },
    responses: responses.map(r => ({
      id: r.id,
      name: r.name,
      email: r.email,
      attendance: r.attendance,
      guestCount: r.guest_count,
      meal: r.meal,
      songRequest: r.song_request,
      notes: r.notes,
      submittedAt: r.submitted_at,
    })),
  });
});

app.post('/api/rsvp', async (req, res) => {
  const { name, email, attendance, guestCount, meal, songRequest, notes } = req.body;
  const errors = {};
  if (!name || !name.trim()) errors.name = 'Name is required';
  if (!email || !email.trim()) errors.email = 'Email is required';
  else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Invalid email';
  if (!attendance) errors.attendance = 'Attendance required';
  if (attendance === 'yes' && !meal) errors.meal = 'Meal preference required';
  if (Object.keys(errors).length > 0) return res.status(400).json({ success: false, errors });

  const entry = await createRsvp({
    name: name.trim(),
    email: email.trim(),
    attendance,
    guestCount: attendance === 'yes' ? (guestCount || '1') : '0',
    meal: attendance === 'yes' ? meal : null,
    songRequest: songRequest?.trim() || null,
    notes: notes?.trim() || null,
  });

  console.log(`✨ RSVP: ${entry.name} — ${attendance === 'yes' ? 'Attending' : 'Declined'}`);
  res.status(201).json({ success: true, message: `Thank you, ${entry.name}!`, data: entry });
});

app.get('/api/rsvp/stats', async (req, res) => {
  const responses = await getAllRsvps();
  const attending = responses.filter(r => r.attendance === 'yes');
  const mealCounts = {};
  attending.forEach(r => { if (r.meal) mealCounts[r.meal] = (mealCounts[r.meal] || 0) + 1; });
  res.json({
    success: true,
    stats: {
      totalResponses: responses.length,
      attending: attending.length,
      declined: responses.length - attending.length,
      totalGuests: attending.reduce((s, r) => s + parseInt(r.guest_count || '1'), 0),
      mealPreferences: mealCounts,
      songRequests: attending.filter(r => r.song_request).map(r => ({ name: r.name, song: r.song_request })),
    },
  });
});

app.delete('/api/rsvp/:id', async (req, res) => {
  await deleteRsvp(req.params.id);
  res.json({ success: true, deleted: req.params.id });
});

// =========================================
//  SERVE FRONTEND (Production — local only, Vercel handles this itself)
// =========================================
if (process.env.VERCEL !== '1') {
  const distPath = join(__dirname, 'dist');
  if (existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(join(distPath, 'index.html'));
    });
  }
}

// =========================================
//  START SERVER (only when run directly, not on Vercel)
// =========================================
if (process.env.VERCEL !== '1') {
  const PORT = process.env.PORT || 3001;
  ensureDB().then(() => {
    app.listen(PORT, () => {
      console.log(`\n🎉 Wedding Backend running at http://localhost:${PORT}`);
      console.log(`   Database: Neon PostgreSQL`);
      console.log(`   Images: Cloudinary\n`);
    });
  }).catch(err => {
    console.error('❌ Failed to start:', err);
    process.exit(1);
  });
}

// Export for Vercel serverless function
export default app;
