import mongoose from 'mongoose';

// ===========================
//  Hero
// ===========================
const heroSchema = new mongoose.Schema({
  preTitle:    { type: String, default: '' },
  name1:       { type: String, default: '' },
  name2:       { type: String, default: '' },
  weddingDate: { type: String, default: '' },
  venue:       { type: String, default: '' },
  ctaText:     { type: String, default: 'Kindly Respond' },
  heroImage:   { type: String, default: '' },
}, { timestamps: true });

// ===========================
//  Our Story
// ===========================
const milestoneSchema = new mongoose.Schema({
  year:        { type: String, default: '' },
  title:       { type: String, default: '' },
  description: { type: String, default: '' },
  image:       { type: String, default: '' },
}, { _id: false });

const storySchema = new mongoose.Schema({
  label:      { type: String, default: '' },
  title:      { type: String, default: '' },
  subtitle:   { type: String, default: '' },
  milestones: [milestoneSchema],
}, { timestamps: true });

// ===========================
//  Events
// ===========================
const eventDetailSchema = new mongoose.Schema({
  label:     { type: String, default: '' },
  title:     { type: String, default: '' },
  time:      { type: String, default: '' },
  location:  { type: String, default: '' },
  venue:     { type: String, default: '' },
  address:   { type: String, default: '' },
  dressCode: { type: String, default: '' },
}, { _id: false });

const eventsSchema = new mongoose.Schema({
  label:         { type: String, default: '' },
  title:         { type: String, default: '' },
  subtitle:      { type: String, default: '' },
  ceremony:      eventDetailSchema,
  reception:     eventDetailSchema,
  mapEmbed:      { type: String, default: '' },
  directionsUrl: { type: String, default: '' },
}, { timestamps: true });

// ===========================
//  Travel & Accommodation
// ===========================
const hotelSchema = new mongoose.Schema({
  name:        { type: String, default: '' },
  stars:       { type: Number, default: 4 },
  distance:    { type: String, default: '' },
  description: { type: String, default: '' },
  link:        { type: String, default: '#' },
  image:       { type: String, default: '' },
}, { _id: false });

const travelSchema = new mongoose.Schema({
  label:       { type: String, default: '' },
  title:       { type: String, default: '' },
  subtitle:    { type: String, default: '' },
  hotels:      [hotelSchema],
  transport:   [String],
  attractions: [String],
}, { timestamps: true });

// ===========================
//  Wedding Party
// ===========================
const partyMemberSchema = new mongoose.Schema({
  name:  { type: String, default: '' },
  role:  { type: String, default: '' },
  bio:   { type: String, default: '' },
  image: { type: String, default: '' },
}, { _id: false });

const partySchema = new mongoose.Schema({
  label:       { type: String, default: '' },
  title:       { type: String, default: '' },
  subtitle:    { type: String, default: '' },
  bridesmaids: [partyMemberSchema],
  groomsmen:   [partyMemberSchema],
}, { timestamps: true });

// ===========================
//  Gallery
// ===========================
const photoSchema = new mongoose.Schema({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
}, { _id: false });

const gallerySchema = new mongoose.Schema({
  label:    { type: String, default: '' },
  title:    { type: String, default: '' },
  subtitle: { type: String, default: '' },
  photos:   [photoSchema],
}, { timestamps: true });

// ===========================
//  RSVP
// ===========================
const rsvpSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true },
  attendance:  { type: String, enum: ['yes', 'no'], required: true },
  guestCount:  { type: String, default: '1' },
  meal:        { type: String, default: null },
  songRequest: { type: String, default: null },
  notes:       { type: String, default: null },
  submittedAt: { type: String, default: () => new Date().toISOString() },
}, { timestamps: true });

// ===========================
//  Registry
// ===========================
const registryItemSchema = new mongoose.Schema({
  name:        { type: String, default: '' },
  description: { type: String, default: '' },
  icon:        { type: String, default: '' },
  link:        { type: String, default: '#' },
}, { _id: false });

const registrySchema = new mongoose.Schema({
  label:      { type: String, default: '' },
  title:      { type: String, default: '' },
  note:       { type: String, default: '' },
  registries: [registryItemSchema],
}, { timestamps: true });

// ===========================
//  FAQ
// ===========================
const faqItemSchema = new mongoose.Schema({
  q: { type: String, default: '' },
  a: { type: String, default: '' },
}, { _id: false });

const faqSchema = new mongoose.Schema({
  label:     { type: String, default: '' },
  title:     { type: String, default: '' },
  subtitle:  { type: String, default: '' },
  questions: [faqItemSchema],
}, { timestamps: true });

// ===========================
//  Footer
// ===========================
const footerSchema = new mongoose.Schema({
  monogram:     { type: String, default: '' },
  hashtag:      { type: String, default: '' },
  contactEmail: { type: String, default: '' },
  contactPhone: { type: String, default: '' },
  contactName:  { type: String, default: '' },
  creditText:   { type: String, default: '' },
}, { timestamps: true });

// ===========================
//  Export Models
// ===========================
export const Hero     = mongoose.model('Hero', heroSchema);
export const Story    = mongoose.model('Story', storySchema);
export const Events   = mongoose.model('Events', eventsSchema);
export const Travel   = mongoose.model('Travel', travelSchema);
export const Party    = mongoose.model('Party', partySchema);
export const Gallery  = mongoose.model('Gallery', gallerySchema);
export const Rsvp     = mongoose.model('Rsvp', rsvpSchema);
export const Registry = mongoose.model('Registry', registrySchema);
export const Faq      = mongoose.model('Faq', faqSchema);
export const Footer   = mongoose.model('Footer', footerSchema);
