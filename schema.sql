-- ====================================================================
-- AURORA RESORT & HOTEL - AZURE POSTGRESQL DATABASE SCHEMA
-- Compatible with Azure Database for PostgreSQL Flexible Server
-- ====================================================================

-- 1. LOYALTY TIERS TABLE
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

-- 2. ROOMS TABLE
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

-- 3. MEMBERS TABLE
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

-- 4. BOOKINGS TABLE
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

-- 5. PROMOTIONS TABLE
CREATE TABLE IF NOT EXISTS promotions (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_percent INT NOT NULL,
  description TEXT,
  valid_until DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. HOTEL SETTINGS TABLE
CREATE TABLE IF NOT EXISTS hotel_settings (
  id INT PRIMARY KEY DEFAULT 1,
  name VARCHAR(255) NOT NULL DEFAULT 'L''Horizon Aurora Resort & Spa',
  star_rating INT DEFAULT 5,
  address VARCHAR(255) DEFAULT 'Đường Bờ Biển 01, Bãi Dài, Phú Quốc',
  phone VARCHAR(50) DEFAULT '0297 388 9999',
  email VARCHAR(255) DEFAULT 'reservation@lhorizon-aurora.com',
  website VARCHAR(255) DEFAULT 'https://lhorizon-aurora.com',
  check_in_time VARCHAR(20) DEFAULT '14:00',
  check_out_time VARCHAR(20) DEFAULT '12:00',
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES FOR OPTIMAL QUERY PERFORMANCE ON AZURE POSTGRESQL
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_check_in ON bookings(check_in);
CREATE INDEX IF NOT EXISTS idx_bookings_check_out ON bookings(check_out);
CREATE INDEX IF NOT EXISTS idx_bookings_guest_email ON bookings(guest_email);
CREATE INDEX IF NOT EXISTS idx_members_email ON members(email);
