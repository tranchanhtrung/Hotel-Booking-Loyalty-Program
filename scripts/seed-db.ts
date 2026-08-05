import pg from 'pg';
import dotenv from 'dotenv';
import { HOTEL_ROOMS, LOYALTY_TIERS } from '../src/data.js';

dotenv.config();

const { Pool } = pg;

async function runSeed() {
  console.log('🌱 Seeding initial records into Azure PostgreSQL...');

  const connectionString = process.env.DATABASE_URL || process.env.AZURE_POSTGRES_CONNECTION_STRING;
  const pool = new Pool(
    connectionString
      ? {
          connectionString,
          ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
        }
      : {
          host: process.env.AZURE_POSTGRES_HOST || process.env.DB_HOST || 'localhost',
          port: parseInt(process.env.AZURE_POSTGRES_PORT || process.env.DB_PORT || '5432', 10),
          user: process.env.AZURE_POSTGRES_USER || process.env.DB_USER || 'postgres',
          password: process.env.AZURE_POSTGRES_PASSWORD || process.env.DB_PASSWORD || '',
          database: process.env.AZURE_POSTGRES_DATABASE || process.env.DB_NAME || 'aurora_hotel',
          ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
        }
  );

  try {
    const client = await pool.connect();

    // 1. Seed Loyalty Tiers
    console.log('Inserting Loyalty Tiers...');
    for (const tier of LOYALTY_TIERS) {
      await client.query(
        `INSERT INTO loyalty_tiers (name, min_points, discount_rate, exclusive_deal, color, bg_color, border_color, icon_name)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (name) DO UPDATE SET
           min_points = EXCLUDED.min_points,
           discount_rate = EXCLUDED.discount_rate,
           exclusive_deal = EXCLUDED.exclusive_deal`,
        [tier.name, tier.minPoints, tier.discountRate, tier.exclusiveDeal, tier.color, tier.bgColor, tier.borderColor, tier.iconName]
      );
    }

    // 2. Seed Hotel Rooms
    console.log('Inserting 10 Hotel Room Categories...');
    for (const r of HOTEL_ROOMS) {
      await client.query(
        `INSERT INTO rooms (id, name, type, price, rating, reviews_count, image, beds, capacity, size, amenities, description, quantity)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           price = EXCLUDED.price,
           quantity = EXCLUDED.quantity`,
        [r.id, r.name, r.type, r.price, r.rating, r.reviewsCount, r.image, r.beds, r.capacity, r.size, r.amenities, r.description, r.quantity]
      );
    }

    console.log('✅ Seeding completed successfully!');
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

runSeed();
