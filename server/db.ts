import pg from 'pg';
import dotenv from 'dotenv';
import { HOTEL_ROOMS, LOYALTY_TIERS } from '../src/data.js';

dotenv.config();

const { Pool } = pg;

// Construct connection parameters for Azure Database for PostgreSQL
const connectionString = process.env.DATABASE_URL || process.env.AZURE_POSTGRES_CONNECTION_STRING;

export const pool = new Pool(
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

let isDbConnected = false;

/**
 * Checks PostgreSQL connectivity and auto-initializes tables & seed data if needed
 */
export async function initializeDatabase() {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL database successfully (Azure / Local).');
    isDbConnected = true;

    // Create tables if not exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS loyalty_tiers (
        name VARCHAR(50) PRIMARY KEY,
        min_points INT NOT NULL DEFAULT 0,
        discount_rate NUMERIC(4, 2) NOT NULL DEFAULT 0.00,
        exclusive_deal TEXT NOT NULL,
        color VARCHAR(100),
        bg_color VARCHAR(100),
        border_color VARCHAR(100),
        icon_name VARCHAR(50)
      );

      CREATE TABLE IF NOT EXISTS rooms (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100) NOT NULL,
        price NUMERIC(12, 2) NOT NULL,
        rating NUMERIC(3, 2) DEFAULT 4.5,
        reviews_count INT DEFAULT 0,
        image TEXT NOT NULL,
        beds VARCHAR(100) NOT NULL,
        capacity INT NOT NULL DEFAULT 2,
        size INT NOT NULL DEFAULT 30,
        amenities TEXT[] DEFAULT '{}',
        description TEXT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        is_out_of_order BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS members (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        points INT DEFAULT 0,
        tier VARCHAR(50) REFERENCES loyalty_tiers(name) ON UPDATE CASCADE ON DELETE SET NULL,
        joined_date DATE DEFAULT CURRENT_DATE,
        is_admin BOOLEAN DEFAULT FALSE,
        password_hash TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(50) PRIMARY KEY,
        room_id VARCHAR(50) REFERENCES rooms(id) ON DELETE RESTRICT,
        room_name VARCHAR(255) NOT NULL,
        room_type VARCHAR(100) NOT NULL,
        room_price NUMERIC(12, 2) NOT NULL,
        image TEXT,
        check_in DATE NOT NULL,
        check_out DATE NOT NULL,
        nights INT NOT NULL,
        total_guests INT NOT NULL DEFAULT 1,
        original_amount NUMERIC(12, 2) NOT NULL,
        discount_amount NUMERIC(12, 2) DEFAULT 0,
        points_redeemed INT DEFAULT 0,
        points_redeemed_value NUMERIC(12, 2) DEFAULT 0,
        final_amount NUMERIC(12, 2) NOT NULL,
        earned_points INT DEFAULT 0,
        payment_method VARCHAR(100) NOT NULL,
        payment_card_last4 VARCHAR(10),
        booking_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(20) NOT NULL CHECK (status IN ('Upcoming', 'Completed', 'Cancelled', 'No show')),
        guest_name VARCHAR(255),
        guest_phone VARCHAR(50),
        guest_email VARCHAR(255),
        guest_notes TEXT
      );
    `);

    // Seed loyalty tiers if table is empty
    const tiersRes = await client.query('SELECT COUNT(*) FROM loyalty_tiers');
    if (parseInt(tiersRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding default loyalty tiers into PostgreSQL...');
      for (const tier of LOYALTY_TIERS) {
        await client.query(
          `INSERT INTO loyalty_tiers (name, min_points, discount_rate, exclusive_deal, color, bg_color, border_color, icon_name)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (name) DO NOTHING`,
          [tier.name, tier.minPoints, tier.discountRate, tier.exclusiveDeal, tier.color, tier.bgColor, tier.borderColor, tier.iconName]
        );
      }
    }

    // Seed rooms if table is empty
    const roomsRes = await client.query('SELECT COUNT(*) FROM rooms');
    if (parseInt(roomsRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial 10 hotel rooms into PostgreSQL...');
      for (const r of HOTEL_ROOMS) {
        await client.query(
          `INSERT INTO rooms (id, name, type, price, rating, reviews_count, image, beds, capacity, size, amenities, description, quantity)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
           ON CONFLICT (id) DO NOTHING`,
          [r.id, r.name, r.type, r.price, r.rating, r.reviewsCount, r.image, r.beds, r.capacity, r.size, r.amenities, r.description, r.quantity]
        );
      }
    }

    client.release();
    return true;
  } catch (err) {
    console.warn('⚠️ Could not connect to PostgreSQL database (will run in in-memory/API fallback mode):', (err as Error).message);
    isDbConnected = false;
    return false;
  }
}

export function getIsDbConnected() {
  return isDbConnected;
}
