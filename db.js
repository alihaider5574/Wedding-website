import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : false,
  max: 5,
});

// =========================================
//  Initialize tables
// =========================================
export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sections (
      name TEXT PRIMARY KEY,
      data JSONB NOT NULL DEFAULT '{}',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS rsvps (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      attendance TEXT NOT NULL CHECK (attendance IN ('yes','no')),
      guest_count TEXT DEFAULT '1',
      meal TEXT,
      song_request TEXT,
      notes TEXT,
      submitted_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  console.log('✅ Database tables ready');
}

// =========================================
//  Section CRUD (for hero, story, events, etc.)
// =========================================
export async function getSection(name) {
  const { rows } = await pool.query(
    'SELECT data FROM sections WHERE name = $1',
    [name]
  );
  return rows[0]?.data || null;
}

export async function upsertSection(name, data) {
  const { rows } = await pool.query(
    `INSERT INTO sections (name, data, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (name) DO UPDATE SET data = $2, updated_at = NOW()
     RETURNING data`,
    [name, JSON.stringify(data)]
  );
  return rows[0]?.data || null;
}

export async function updateSectionPartial(name, updates) {
  const current = await getSection(name);
  if (!current) return null;
  const merged = { ...current, ...updates };
  return upsertSection(name, merged);
}

// =========================================
//  RSVP CRUD
// =========================================
export async function getAllRsvps() {
  const { rows } = await pool.query(
    'SELECT * FROM rsvps ORDER BY submitted_at DESC'
  );
  return rows;
}

export async function createRsvp(data) {
  const { rows } = await pool.query(
    `INSERT INTO rsvps (name, email, attendance, guest_count, meal, song_request, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [data.name, data.email, data.attendance, data.guestCount, data.meal, data.songRequest, data.notes]
  );
  return rows[0];
}

export async function deleteRsvp(id) {
  await pool.query('DELETE FROM rsvps WHERE id = $1', [id]);
}

// =========================================
//  Seed helper
// =========================================
export async function seedIfEmpty(defaults) {
  for (const [name, data] of Object.entries(defaults)) {
    const existing = await getSection(name);
    if (!existing) {
      await upsertSection(name, data);
      console.log(`  🌱 Seeded ${name}`);
    }
  }
  console.log('✅ Database seed check complete');
}

export { pool };
