import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname, extname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3001;

// --- Directories ---
const DATA_DIR = join(__dirname, 'data');
const UPLOADS_DIR = join(__dirname, 'public', 'uploads');
const IMAGES_DIR = join(__dirname, 'public', 'images');

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true });

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images', express.static(IMAGES_DIR));

// --- Multer (Image Uploads) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, unique + extname(file.originalname));
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
    cb(null, allowed.includes(extname(file.originalname).toLowerCase()));
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// --- JSON DB Helpers ---
function readData(filename) {
  const filepath = join(DATA_DIR, filename);
  if (!existsSync(filepath)) return null;
  try { return JSON.parse(readFileSync(filepath, 'utf-8')); } catch { return null; }
}

function writeData(filename, data) {
  writeFileSync(join(DATA_DIR, filename), JSON.stringify(data, null, 2));
}

function ensureData(filename, defaults) {
  if (!readData(filename)) writeData(filename, defaults);
}

// --- Initialize Default Data ---
const DEFAULTS = {
  'hero.json': {
    preTitle: 'Together with their families',
    name1: 'Alexander',
    name2: 'Isabella',
    weddingDate: '2026-10-18T16:00:00',
    venue: 'The Grand Estate, Napa Valley',
    ctaText: 'Kindly Respond',
    heroImage: '/images/hero.png',
  },
  'story.json': {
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
  'events.json': {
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
  'travel.json': {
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
  'party.json': {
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
  'gallery.json': {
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
  'rsvp.json': [],
  'registry.json': {
    label: 'With Gratitude',
    title: 'Registry',
    note: 'Your presence at our wedding is the greatest gift of all. But if you\'d like to honor us with something more, we\'ve curated a few registries below.',
    registries: [
      { name: 'Crate & Barrel', description: 'Kitchen essentials, home décor, and the beautiful everyday things.', icon: 'home', link: '#' },
      { name: 'Honeymoon Fund', description: 'Help us create unforgettable memories on our honeymoon to the Amalfi Coast.', icon: 'plane', link: '#' },
      { name: 'Williams Sonoma', description: 'Cookware, linens, and things that make a house a home.', icon: 'gift', link: '#' },
    ],
  },
  'faq.json': {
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
  'footer.json': {
    monogram: 'A & I',
    hashtag: '#AlexanderAndIsabella',
    contactEmail: 'wedding@alexanderandisabella.com',
    contactPhone: '(555) 123-4567',
    contactName: 'Sarah Mitchell (Maid of Honor)',
    creditText: 'Made with love for October 18, 2026',
  },
};

// Initialize all data files with defaults
Object.entries(DEFAULTS).forEach(([file, data]) => ensureData(file, data));

// =========================================
//  ROOT — API Overview
// =========================================
app.get('/', (req, res) => {
  res.json({
    name: '💒 Wedding Website — Full Backend API',
    status: 'Running',
    frontend: 'http://localhost:5173',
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
    upload: 'POST /api/upload — General image upload',
  });
});

// =========================================
//  GENERAL IMAGE UPLOAD
// =========================================
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  console.log(`📸 Image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, filename: req.file.filename });
});

// =========================================
//  1. HERO
// =========================================
app.get('/api/hero', (req, res) => {
  res.json({ success: true, data: readData('hero.json') });
});

app.put('/api/hero', (req, res) => {
  const current = readData('hero.json');
  const updated = { ...current, ...req.body };
  writeData('hero.json', updated);
  console.log('✅ Hero updated');
  res.json({ success: true, data: updated });
});

app.post('/api/hero/image', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  const current = readData('hero.json');
  current.heroImage = imageUrl;
  writeData('hero.json', current);
  console.log(`✅ Hero image updated: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, data: current });
});

// =========================================
//  2. OUR STORY
// =========================================
app.get('/api/story', (req, res) => {
  res.json({ success: true, data: readData('story.json') });
});

app.put('/api/story', (req, res) => {
  const current = readData('story.json');
  const updated = { ...current, ...req.body };
  writeData('story.json', updated);
  console.log('✅ Story updated');
  res.json({ success: true, data: updated });
});

// Upload image for a specific milestone
app.post('/api/story/image', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  const milestoneIndex = parseInt(req.body.milestoneIndex);
  if (!isNaN(milestoneIndex)) {
    const current = readData('story.json');
    if (current.milestones[milestoneIndex]) {
      current.milestones[milestoneIndex].image = imageUrl;
      writeData('story.json', current);
    }
  }
  console.log(`✅ Story image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl });
});

// =========================================
//  3. EVENT DETAILS
// =========================================
app.get('/api/events', (req, res) => {
  res.json({ success: true, data: readData('events.json') });
});

app.put('/api/events', (req, res) => {
  const current = readData('events.json');
  const updated = { ...current, ...req.body };
  writeData('events.json', updated);
  console.log('✅ Events updated');
  res.json({ success: true, data: updated });
});

// =========================================
//  4. TRAVEL & ACCOMMODATION
// =========================================
app.get('/api/travel', (req, res) => {
  res.json({ success: true, data: readData('travel.json') });
});

app.put('/api/travel', (req, res) => {
  const current = readData('travel.json');
  const updated = { ...current, ...req.body };
  writeData('travel.json', updated);
  console.log('✅ Travel updated');
  res.json({ success: true, data: updated });
});

// =========================================
//  5. WEDDING PARTY
// =========================================
app.get('/api/party', (req, res) => {
  res.json({ success: true, data: readData('party.json') });
});

app.put('/api/party', (req, res) => {
  const current = readData('party.json');
  const updated = { ...current, ...req.body };
  writeData('party.json', updated);
  console.log('✅ Wedding party updated');
  res.json({ success: true, data: updated });
});

// Upload image for a party member
app.post('/api/party/image', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  const { side, index } = req.body; // side: 'bridesmaids' or 'groomsmen'
  const idx = parseInt(index);
  if (side && !isNaN(idx)) {
    const current = readData('party.json');
    if (current[side] && current[side][idx]) {
      current[side][idx].image = imageUrl;
      writeData('party.json', current);
    }
  }
  console.log(`✅ Party member image uploaded: ${imageUrl}`);
  res.json({ success: true, url: imageUrl });
});

// =========================================
//  6. GALLERY
// =========================================
app.get('/api/gallery', (req, res) => {
  res.json({ success: true, data: readData('gallery.json') });
});

app.put('/api/gallery', (req, res) => {
  const current = readData('gallery.json');
  const updated = { ...current, ...req.body };
  writeData('gallery.json', updated);
  console.log('✅ Gallery updated');
  res.json({ success: true, data: updated });
});

// Upload a new gallery photo
app.post('/api/gallery/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No image uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  const alt = req.body.alt || 'Wedding photo';
  const current = readData('gallery.json');
  current.photos.push({ src: imageUrl, alt });
  writeData('gallery.json', current);
  console.log(`✅ Gallery photo added: ${imageUrl}`);
  res.json({ success: true, url: imageUrl, data: current });
});

// Delete a gallery photo by index
app.delete('/api/gallery/:index', (req, res) => {
  const idx = parseInt(req.params.index);
  const current = readData('gallery.json');
  if (current.photos[idx]) {
    current.photos.splice(idx, 1);
    writeData('gallery.json', current);
    console.log(`✅ Gallery photo removed at index ${idx}`);
    res.json({ success: true, data: current });
  } else {
    res.status(404).json({ success: false, error: 'Photo not found' });
  }
});

// =========================================
//  7. RSVP
// =========================================
app.get('/api/rsvp', (req, res) => {
  const responses = readData('rsvp.json') || [];
  const attending = responses.filter(r => r.attendance === 'yes');
  const declined = responses.filter(r => r.attendance === 'no');
  const totalGuests = attending.reduce((sum, r) => sum + parseInt(r.guestCount || '1'), 0);
  res.json({
    success: true,
    summary: { total: responses.length, attending: attending.length, declined: declined.length, totalGuests },
    responses,
  });
});

app.post('/api/rsvp', (req, res) => {
  const { name, email, attendance, guestCount, meal, songRequest, notes } = req.body;
  const errors = {};
  if (!name || !name.trim()) errors.name = 'Name is required';
  if (!email || !email.trim()) errors.email = 'Email is required';
  else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Invalid email';
  if (!attendance) errors.attendance = 'Attendance required';
  if (attendance === 'yes' && !meal) errors.meal = 'Meal preference required';
  if (Object.keys(errors).length > 0) return res.status(400).json({ success: false, errors });

  const responses = readData('rsvp.json') || [];
  const entry = {
    id: Date.now(), name: name.trim(), email: email.trim(), attendance,
    guestCount: attendance === 'yes' ? (guestCount || '1') : '0',
    meal: attendance === 'yes' ? meal : null,
    songRequest: songRequest?.trim() || null,
    notes: notes?.trim() || null,
    submittedAt: new Date().toISOString(),
  };
  responses.push(entry);
  writeData('rsvp.json', responses);
  console.log(`✨ RSVP: ${entry.name} — ${attendance === 'yes' ? 'Attending' : 'Declined'}`);
  res.status(201).json({ success: true, message: `Thank you, ${entry.name}!`, data: entry });
});

app.get('/api/rsvp/stats', (req, res) => {
  const responses = readData('rsvp.json') || [];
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

// Delete an RSVP
app.delete('/api/rsvp/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const responses = readData('rsvp.json') || [];
  const filtered = responses.filter(r => r.id !== id);
  writeData('rsvp.json', filtered);
  res.json({ success: true, deleted: id });
});

// =========================================
//  8. REGISTRY
// =========================================
app.get('/api/registry', (req, res) => {
  res.json({ success: true, data: readData('registry.json') });
});

app.put('/api/registry', (req, res) => {
  const current = readData('registry.json');
  const updated = { ...current, ...req.body };
  writeData('registry.json', updated);
  console.log('✅ Registry updated');
  res.json({ success: true, data: updated });
});

// =========================================
//  9. FAQ
// =========================================
app.get('/api/faq', (req, res) => {
  res.json({ success: true, data: readData('faq.json') });
});

app.put('/api/faq', (req, res) => {
  const current = readData('faq.json');
  const updated = { ...current, ...req.body };
  writeData('faq.json', updated);
  console.log('✅ FAQ updated');
  res.json({ success: true, data: updated });
});

// =========================================
//  10. FOOTER
// =========================================
app.get('/api/footer', (req, res) => {
  res.json({ success: true, data: readData('footer.json') });
});

app.put('/api/footer', (req, res) => {
  const current = readData('footer.json');
  const updated = { ...current, ...req.body };
  writeData('footer.json', updated);
  console.log('✅ Footer updated');
  res.json({ success: true, data: updated });
});

// =========================================
//  START SERVER
// =========================================
app.listen(PORT, () => {
  console.log(`\n🎉 Wedding Backend running at http://localhost:${PORT}`);
  console.log(`\n📋 API Endpoints:`);
  console.log(`   GET  /                    — API overview`);
  console.log(`   POST /api/upload          — Upload any image`);
  console.log(`   ---`);
  console.log(`   GET  /api/hero            — Get hero data`);
  console.log(`   PUT  /api/hero            — Update hero data`);
  console.log(`   POST /api/hero/image      — Upload hero image`);
  console.log(`   ---`);
  console.log(`   GET  /api/story           — Get story data`);
  console.log(`   PUT  /api/story           — Update story data`);
  console.log(`   POST /api/story/image     — Upload story image`);
  console.log(`   ---`);
  console.log(`   GET  /api/events          — Get event details`);
  console.log(`   PUT  /api/events          — Update event details`);
  console.log(`   ---`);
  console.log(`   GET  /api/travel          — Get travel info`);
  console.log(`   PUT  /api/travel          — Update travel info`);
  console.log(`   ---`);
  console.log(`   GET  /api/party           — Get wedding party`);
  console.log(`   PUT  /api/party           — Update wedding party`);
  console.log(`   POST /api/party/image     — Upload member photo`);
  console.log(`   ---`);
  console.log(`   GET  /api/gallery         — Get gallery`);
  console.log(`   PUT  /api/gallery         — Update gallery`);
  console.log(`   POST /api/gallery/upload  — Upload gallery photo`);
  console.log(`   DEL  /api/gallery/:index  — Remove gallery photo`);
  console.log(`   ---`);
  console.log(`   GET  /api/rsvp            — Get all RSVPs`);
  console.log(`   POST /api/rsvp            — Submit RSVP`);
  console.log(`   GET  /api/rsvp/stats      — RSVP statistics`);
  console.log(`   DEL  /api/rsvp/:id        — Delete an RSVP`);
  console.log(`   ---`);
  console.log(`   GET  /api/registry        — Get registry`);
  console.log(`   PUT  /api/registry        — Update registry`);
  console.log(`   ---`);
  console.log(`   GET  /api/faq             — Get FAQ`);
  console.log(`   PUT  /api/faq             — Update FAQ`);
  console.log(`   ---`);
  console.log(`   GET  /api/footer          — Get footer`);
  console.log(`   PUT  /api/footer          — Update footer\n`);
});
