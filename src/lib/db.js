import { Pool } from "pg";

let pool;

export function getDbPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL ist nicht gesetzt.");
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
  }

  return pool;
}

export const DEFAULT_PRICES = {
  "2v2": {
    "Silver I -> Silver II": 2.35,
    "Silver II -> Silver III": 2.35,
    "Silver III -> Gold I": 2.85,
    "Gold I -> Gold II": 2.85,
    "Gold II -> Gold III": 3.30,
    "Gold III -> Platinum I": 3.80,
    "Platinum I -> Platinum II": 4.25,
    "Platinum II -> Platinum III": 4.75,
    "Platinum III -> Diamond I": 5.70,
    "Diamond I -> Diamond II": 6.65,
    "Diamond II -> Diamond III": 7.60,
    "Diamond III -> Champion I": 9.50,
    "Champion I -> Champion II": 11.40,
    "Champion II -> Champion III": 14.25,
    "Champion III -> Grand Champion I": 19.00,
  },
  "1v1": {
    "Silver I -> Silver II": 2.85,
    "Silver II -> Silver III": 2.85,
    "Silver III -> Gold I": 3.30,
    "Gold I -> Gold II": 3.80,
    "Gold II -> Gold III": 4.25,
    "Gold III -> Platinum I": 4.75,
    "Platinum I -> Platinum II": 5.70,
    "Platinum II -> Platinum III": 6.65,
    "Platinum III -> Diamond I": 7.60,
    "Diamond I -> Diamond II": 9.50,
    "Diamond II -> Diamond III": 11.40,
    "Diamond III -> Champion I": 14.25,
  },
};

export async function ensureSchema() {
  const db = getDbPool();

  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_code TEXT UNIQUE NOT NULL,
      discord_tag TEXT NOT NULL,
      mode TEXT NOT NULL,
      current_rank TEXT NOT NULL,
      target_rank TEXT NOT NULL,
      gc_reward BOOLEAN NOT NULL DEFAULT FALSE,
      total_price NUMERIC(10, 2) NOT NULL,
      psc_reference TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Ausstehend',
      order_status TEXT NOT NULL DEFAULT 'Offen',
      client_ip TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      discord_tag TEXT,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      approved BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const existing = await db.query(`SELECT key FROM app_settings WHERE key = 'config'`);
  if (existing.rows.length === 0) {
    const initialConfig = {
      gcRewardPrice: 14.25,
      notifyEmail: process.env.ORDER_NOTIFY_EMAIL || "",
      prices: DEFAULT_PRICES,
    };
    await db.query(
      `INSERT INTO app_settings (key, value) VALUES ('config', $1::jsonb)`,
      [JSON.stringify(initialConfig)]
    );
  }
}
