import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

import { Hero, Story, Events, Travel, Party, Gallery, Rsvp, Registry, Faq, Footer } from './models/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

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

// Serve static images from public/images (for default/local images)
const IMAGES_DIR = join(__dirname, 'public', 'images');
if (existsSync(IMAGES_DIR)) {
  app.use('/images', express.static(IMAGES_DIR));
}

// Serve uploads folder (legacy support)
const UPLOADS_DIR = join(__dirname, 'public', 'uploads');
if (existsSync(UPLOADS_DIR)) {
  app.use('/uploads', express.static(UPLOADS_DIR));
}

// =========================================
//  MONGODB CONNECTION
// =========================================
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI is not set. Please check your .env file.');
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

// =========================================
//  SEED DEFAULTS (if collections are empty)
// =========================================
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
      { year: 'Summer 2019', title: 'How We Met', description: 'A mutual friend\'s rooftop dinner party in the city. She wore a yellow sundress; he couldn\'t stop telling terrible jokes. By dessert, they\'d exchanged numbers and the promise of "getting coffee sometime."', image: '/images/gallery4.png' },
      { year: 'Spring 2020', title: 'The First "I Love You"', description: 'During a Sunday morning hike through the redwoods, fog still clinging to the treetops. He said it first — halfway up the trail, slightly out of breath, completely certain.', image: '/images/gallery1.png' },
      { year: 'December 2022', title: 'Moving In Together', description: 'A tiny apartment with creaky floors and a kitchen barely big enough for two. They painted the walls on a whim, argued over bookshelves, and learned that love is also patience.', image: '/images/gallery3.png' },
      { year: 'June 2025', title: 'The Proposal', description: 'He planned a quiet weekend at the coast. At sunset, with the waves below and the sky burning gold, he knelt down. She laughed, then cried, then said yes before he could finish asking.', image: '/images/gallery6.png' },
    ],
  },
  events: {
    label: 'The Celebration',
    title: 'Event Details',
    subtitle: 'We would be honored to have you share in the joy of our wedding day',
    ceremony: {
      label: 'The Ceremony',
      title: 'Exchange of Vows',
      time: 'Four o\'clock in the afternoon',
      location: 'The Rose Garden',
      venue: 'The Grand Estate',
      address: '1234 Vineyard Lane\nNapa Valley, CA 94558',
      dressCode: 'Black Tie Optional',
    },
    reception: {
      label: 'The Reception',
      title: 'Dinner & Dancing',
      time: 'Six o\'clock in the evening',
      location: 'The Grand Ballroom',
      venue: 'The Grand Estate',
      address: '1234 Vineyard Lane\nNapa Valley, CA 94558',
      dressCode: 'Cocktail attire welcome',
    },
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d49715.07226863959!2d-122.32!3d38.30!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808450d8ccbb64e7%3A0x47c13fbc50e85fb9!2sNapa%2C%20CA!5e0!3m2!1sen!2sus!4v1',
    directionsUrl: 'https://maps.google.com/?q=Napa+Valley+CA',
  },
  travel: {
    label: 'Getting There',
    title: 'Travel & Stay',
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
    label: 'The People We Love',
    title: 'Wedding Party',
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
  registry: {
    label: 'With Gratitude',
    title: 'Registry',
    note: 'Your presence at our wedding is the greatest gift of all. But if you\'d like to honor us with something more, we\'ve curated a few registries below.',
    registries: [
      { name: 'Crate & Barrel', description: 'Kitchen essentials, home décor, and the beautiful everyday things.', icon: 'home', link: '#' },
      { name: 'Honeymoon Fund', description: 'Help us create unforgettable memories on our honeymoon to the Amalfi Coast.', icon: 'plane', link: '#' },
      { name: 'Williams Sonoma', description: 'Cookware, linens, and things that make a house a home.', icon: 'gift', link: '#' },
    ],
  },
  faq: {
    label: 'Questions',
    title: 'Frequently Asked',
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

async function seedIfEmpty() {
  const models = [
    { model: Hero, key: 'hero' },
    { model: Story, key: 'story' },
    { model: Events, key: 'events' },
    { model: Travel, key: 'travel' },
    { model: Party, key: 'party' },
    { model: Gallery, key: 'gallery' },
    { model: Registry, key: 'registry' },
    { model: Faq, key: 'faq' },
    { model: Footer, key: 'footer' },
  ];

  for (const { model, key } of models) {
    const count = await model.countDocuments();
    if (count === 0) {
      await model.create(DEFAULTS[key]);
      console.log(`  🌱 Seeded ${key}`);
    }
  }
  console.log('✅ Database seed check complete');
}

// =========================================
//  HELPER: Strip Mongoose metadata for clean API responses
// =========================================
function clean(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  delete obj._id;
  delete obj.__v;
  delete obj.createdAt;
  delete obj.updatedAt;
  return obj;
}

// =========================================
//  ROOT — API Overview
// =========================================
app.get('/api', (req, res) => {
  res.json({
    name: '💒 Wedding Website — Full Backend API',
    status: 'Running',
    database: 'MongoDB Atlas',
    images: 'Cloudinary',
    sections: {
      hero:     { get: 'GET /api/hero',     update: 'PUT /api/hero',     upload: 'POST /api/hero/image' },
      story:    { get: 'GET /api/story',    update: 'PUT /api/story',    upload: 'POST /api/story/image' },
      events:   { get: 'GET /api/events',   update: 'PUT /api/events' },
      travel:   { get: 'GET /api/travel',   update: 'PUT /api/travel' },
      party:    { get: 'GET /api/party',    update: 'PUT /api/party',    upload: 'POST /api/party/image' },
      gallery:  { get: 'GET /api/gallery',  update: 'PUT /api/gallery',  upload: 'POST /api/gallery/upload' },
      rsvp:     { get: 'GET /api/rsvp',     submit: 'POST /api/rsvp',   stats: 'GET /api/rsvp/stats' },
      registry: { get: 'GET /api/registry', update: 'PUT /api/registry' },
      faq:      { get: 'GET /api/faq',      update: 'PUT /api/faq' },
      footer:   { get: 'GET /api/footer',   update: 'PUT /api/footer' },
    },
    upload: 'POST /api/upload — General image upload (Cloudinary)',
  });
});

// =========================================
//  GENERAL IMAGE UPLOAD
// =========================================
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path; // Cloudinary URL
  console.log(`📸 Image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, filename: req.file.filename });
});

// =========================================
//  1. HERO
// =========================================
app.get('/api/hero', async (req, res) => {
  const doc = await Hero.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/hero', async (req, res) => {
  const doc = await Hero.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Hero not found' });
  Object.assign(doc, req.body);
  await doc.save();
  console.log('✅ Hero updated');
  res.json({ success: true, data: clean(doc) });
});

app.post('/api/hero/image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const doc = await Hero.findOne();
  doc.heroImage = imageUrl;
  await doc.save();
  console.log(`✅ Hero image updated: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, data: clean(doc) });
});

// =========================================
//  2. OUR STORY
// =========================================
app.get('/api/story', async (req, res) => {
  const doc = await Story.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/story', async (req, res) => {
  const doc = await Story.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Story not found' });
  Object.assign(doc, req.body);
  await doc.save();
  console.log('✅ Story updated');
  res.json({ success: true, data: clean(doc) });
});

app.post('/api/story/image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const milestoneIndex = parseInt(req.body.milestoneIndex);
  if (!isNaN(milestoneIndex)) {
    const doc = await Story.findOne();
    if (doc.milestones[milestoneIndex]) {
      doc.milestones[milestoneIndex].image = imageUrl;
      doc.markModified('milestones');
      await doc.save();
    }
  }
  console.log(`✅ Story image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl });
});

// =========================================
//  3. EVENT DETAILS
// =========================================
app.get('/api/events', async (req, res) => {
  const doc = await Events.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/events', async (req, res) => {
  const doc = await Events.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Events not found' });
  Object.assign(doc, req.body);
  doc.markModified('ceremony');
  doc.markModified('reception');
  await doc.save();
  console.log('✅ Events updated');
  res.json({ success: true, data: clean(doc) });
});

// =========================================
//  4. TRAVEL & ACCOMMODATION
// =========================================
app.get('/api/travel', async (req, res) => {
  const doc = await Travel.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/travel', async (req, res) => {
  const doc = await Travel.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Travel not found' });
  Object.assign(doc, req.body);
  doc.markModified('hotels');
  doc.markModified('transport');
  doc.markModified('attractions');
  await doc.save();
  console.log('✅ Travel updated');
  res.json({ success: true, data: clean(doc) });
});

// =========================================
//  5. WEDDING PARTY
// =========================================
app.get('/api/party', async (req, res) => {
  const doc = await Party.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/party', async (req, res) => {
  const doc = await Party.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Party not found' });
  Object.assign(doc, req.body);
  doc.markModified('bridesmaids');
  doc.markModified('groomsmen');
  await doc.save();
  console.log('✅ Wedding party updated');
  res.json({ success: true, data: clean(doc) });
});

app.post('/api/party/image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const { side, index } = req.body;
  const idx = parseInt(index);
  if (side && !isNaN(idx)) {
    const doc = await Party.findOne();
    if (doc[side] && doc[side][idx]) {
      doc[side][idx].image = imageUrl;
      doc.markModified(side);
      await doc.save();
    }
  }
  console.log(`✅ Party member image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl });
});

// =========================================
//  6. GALLERY
// =========================================
app.get('/api/gallery', async (req, res) => {
  const doc = await Gallery.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/gallery', async (req, res) => {
  const doc = await Gallery.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Gallery not found' });
  Object.assign(doc, req.body);
  doc.markModified('photos');
  await doc.save();
  console.log('✅ Gallery updated');
  res.json({ success: true, data: clean(doc) });
});

app.post('/api/gallery/upload', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = req.file.path;
  const alt = req.body.alt || 'Wedding photo';
  const doc = await Gallery.findOne();
  doc.photos.push({ src: imageUrl, alt });
  doc.markModified('photos');
  await doc.save();
  console.log(`✅ Gallery photo added: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, data: clean(doc) });
});

app.delete('/api/gallery/:index', async (req, res) => {
  const idx = parseInt(req.params.index);
  const doc = await Gallery.findOne();
  if (doc.photos[idx]) {
    doc.photos.splice(idx, 1);
    doc.markModified('photos');
    await doc.save();
    console.log(`✅ Gallery photo removed at index ${idx}`);
    res.json({ success: true, data: clean(doc) });
  } else {
    res.status(404).json({ success: false, error: 'Photo not found' });
  }
});

// =========================================
//  7. RSVP
// =========================================
app.get('/api/rsvp', async (req, res) => {
  const responses = await Rsvp.find().lean();
  const attending = responses.filter(r => r.attendance === 'yes');
  const declined = responses.filter(r => r.attendance === 'no');
  const totalGuests = attending.reduce((sum, r) => sum + parseInt(r.guestCount || '1'), 0);
  res.json({
    success: true,
    summary: { total: responses.length, attending: attending.length, declined: declined.length, totalGuests },
    responses: responses.map(r => {
      const { _id, __v, createdAt, updatedAt, ...rest } = r;
      return { id: _id, ...rest };
    }),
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

  const entry = await Rsvp.create({
    name: name.trim(),
    email: email.trim(),
    attendance,
    guestCount: attendance === 'yes' ? (guestCount || '1') : '0',
    meal: attendance === 'yes' ? meal : null,
    songRequest: songRequest?.trim() || null,
    notes: notes?.trim() || null,
    submittedAt: new Date().toISOString(),
  });

  console.log(`✨ RSVP: ${entry.name} — ${attendance === 'yes' ? 'Attending' : 'Declined'}`);
  res.status(201).json({ success: true, message: `Thank you, ${entry.name}!`, data: { id: entry._id, ...entry.toObject() } });
});

app.get('/api/rsvp/stats', async (req, res) => {
  const responses = await Rsvp.find().lean();
  const attending = responses.filter(r => r.attendance === 'yes');
  const mealCounts = {};
  attending.forEach(r => { if (r.meal) mealCounts[r.meal] = (mealCounts[r.meal] || 0) + 1; });
  res.json({
    success: true,
    stats: {
      totalResponses: responses.length,
      attending: attending.length,
      declined: responses.length - attending.length,
      totalGuests: attending.reduce((s, r) => s + parseInt(r.guestCount || '1'), 0),
      mealPreferences: mealCounts,
      songRequests: attending.filter(r => r.songRequest).map(r => ({ name: r.name, song: r.songRequest })),
    },
  });
});

app.delete('/api/rsvp/:id', async (req, res) => {
  await Rsvp.findByIdAndDelete(req.params.id);
  res.json({ success: true, deleted: req.params.id });
});

// =========================================
//  8. REGISTRY
// =========================================
app.get('/api/registry', async (req, res) => {
  const doc = await Registry.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/registry', async (req, res) => {
  const doc = await Registry.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Registry not found' });
  Object.assign(doc, req.body);
  doc.markModified('registries');
  await doc.save();
  console.log('✅ Registry updated');
  res.json({ success: true, data: clean(doc) });
});

// =========================================
//  9. FAQ
// =========================================
app.get('/api/faq', async (req, res) => {
  const doc = await Faq.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/faq', async (req, res) => {
  const doc = await Faq.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'FAQ not found' });
  Object.assign(doc, req.body);
  doc.markModified('questions');
  await doc.save();
  console.log('✅ FAQ updated');
  res.json({ success: true, data: clean(doc) });
});

// =========================================
//  10. FOOTER
// =========================================
app.get('/api/footer', async (req, res) => {
  const doc = await Footer.findOne();
  res.json({ success: true, data: clean(doc) });
});

app.put('/api/footer', async (req, res) => {
  const doc = await Footer.findOne();
  if (!doc) return res.status(404).json({ success: false, error: 'Footer not found' });
  Object.assign(doc, req.body);
  await doc.save();
  console.log('✅ Footer updated');
  res.json({ success: true, data: clean(doc) });
});

// =========================================
//  SERVE FRONTEND (Production)
// =========================================
const distPath = join(__dirname, 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));

  // SPA catch-all — must be AFTER all API routes
  app.get('*', (req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

// =========================================
//  START
// =========================================
connectDB()
  .then(() => seedIfEmpty())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🎉 Wedding Backend running at http://localhost:${PORT}`);
      console.log(`   Database: MongoDB Atlas`);
      console.log(`   Images: Cloudinary`);
      if (existsSync(distPath)) {
        console.log(`   Frontend: Serving from dist/`);
      } else {
        console.log(`   Frontend: Run 'npm run dev' for Vite dev server`);
      }
      console.log('');
    });
  })
  .catch((err) => {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  });
