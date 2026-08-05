import express from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { pool, initializeDatabase, getIsDbConnected } from './server/db.js';
import { HOTEL_ROOMS, LOYALTY_TIERS } from './src/data.js';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Initialize PostgreSQL Connection & Schema automatically on boot
  await initializeDatabase();

  // =========================================================
  // API ENDPOINTS FOR AZURE / PRODUCTION DATABASE SYNC
  // =========================================================

  // Health & Database Diagnostics Endpoint
  app.get('/api/health', async (req, res) => {
    let dbStatus = 'disconnected';
    let dbTime = null;

    try {
      const client = await pool.connect();
      const result = await client.query('SELECT NOW() as now');
      client.release();
      dbStatus = 'connected';
      dbTime = result.rows[0].now;
    } catch {
      dbStatus = 'disconnected';
    }

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatus,
        serverTime: dbTime,
        provider: process.env.DATABASE_URL ? 'Azure PostgreSQL / External' : 'Local / Custom'
      }
    });
  });

  // GET /api/rooms - Fetch all rooms
  app.get('/api/rooms', async (req, res) => {
    try {
      if (getIsDbConnected()) {
        const result = await pool.query('SELECT * FROM rooms ORDER BY price ASC');
        const rooms = result.rows.map(r => ({
          id: r.id,
          name: r.name,
          type: r.type,
          price: parseFloat(r.price),
          rating: parseFloat(r.rating),
          reviewsCount: r.reviews_count,
          image: r.image,
          beds: r.beds,
          capacity: r.capacity,
          size: r.size,
          amenities: r.amenities || [],
          description: r.description,
          quantity: r.quantity,
          isOutOfOrder: r.is_out_of_order
        }));
        return res.json(rooms);
      }
    } catch (err) {
      console.error('Error fetching rooms from PostgreSQL:', err);
    }
    // Fallback to initial data if DB disconnected
    res.json(HOTEL_ROOMS);
  });

  // POST /api/rooms - Update/Create rooms (Admin)
  app.post('/api/rooms', async (req, res) => {
    try {
      const rooms = req.body;
      if (!Array.isArray(rooms)) {
        return res.status(400).json({ error: 'Expected array of rooms' });
      }

      if (getIsDbConnected()) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          for (const r of rooms) {
            await client.query(
              `INSERT INTO rooms (id, name, type, price, rating, reviews_count, image, beds, capacity, size, amenities, description, quantity, is_out_of_order)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
               ON CONFLICT (id) DO UPDATE SET
                 name = EXCLUDED.name,
                 type = EXCLUDED.type,
                 price = EXCLUDED.price,
                 image = EXCLUDED.image,
                 beds = EXCLUDED.beds,
                 capacity = EXCLUDED.capacity,
                 size = EXCLUDED.size,
                 amenities = EXCLUDED.amenities,
                 description = EXCLUDED.description,
                 quantity = EXCLUDED.quantity,
                 is_out_of_order = EXCLUDED.is_out_of_order`,
              [r.id, r.name, r.type, r.price, r.rating ?? 4.5, r.reviewsCount ?? 0, r.image, r.beds, r.capacity, r.size, r.amenities, r.description, r.quantity, r.isOutOfOrder ?? false]
            );
          }
          await client.query('COMMIT');
        } catch (e) {
          await client.query('ROLLBACK');
          throw e;
        } finally {
          client.release();
        }
      }
      res.json({ success: true, count: rooms.length });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // GET /api/loyalty-tiers - Fetch tiers
  app.get('/api/loyalty-tiers', async (req, res) => {
    try {
      if (getIsDbConnected()) {
        const result = await pool.query('SELECT * FROM loyalty_tiers ORDER BY min_points ASC');
        if (result.rows.length > 0) {
          const tiers = result.rows.map(t => ({
            name: t.name,
            minPoints: t.min_points,
            discountRate: parseFloat(t.discount_rate),
            exclusiveDeal: t.exclusive_deal,
            color: t.color,
            bgColor: t.bg_color,
            borderColor: t.border_color,
            iconName: t.icon_name
          }));
          return res.json(tiers);
        }
      }
    } catch (err) {
      console.error('Error fetching tiers from PostgreSQL:', err);
    }
    res.json(LOYALTY_TIERS);
  });

  // POST /api/loyalty-tiers - Save tiers
  app.post('/api/loyalty-tiers', async (req, res) => {
    try {
      const tiers = req.body;
      if (!Array.isArray(tiers)) return res.status(400).json({ error: 'Expected array of tiers' });

      if (getIsDbConnected()) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          for (const t of tiers) {
            await client.query(
              `INSERT INTO loyalty_tiers (name, min_points, discount_rate, exclusive_deal, color, bg_color, border_color, icon_name)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               ON CONFLICT (name) DO UPDATE SET
                 min_points = EXCLUDED.min_points,
                 discount_rate = EXCLUDED.discount_rate,
                 exclusive_deal = EXCLUDED.exclusive_deal,
                 color = EXCLUDED.color,
                 bg_color = EXCLUDED.bg_color,
                 border_color = EXCLUDED.border_color,
                 icon_name = EXCLUDED.icon_name`,
              [t.name, t.minPoints, t.discountRate, t.exclusiveDeal, t.color, t.bgColor, t.borderColor, t.iconName]
            );
          }
          await client.query('COMMIT');
        } catch (e) {
          await client.query('ROLLBACK');
          throw e;
        } finally {
          client.release();
        }
      }
      res.json({ success: true, count: tiers.length });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // GET /api/bookings - Fetch all bookings
  app.get('/api/bookings', async (req, res) => {
    try {
      if (getIsDbConnected()) {
        const result = await pool.query('SELECT * FROM bookings ORDER BY booking_time DESC');
        const bookings = result.rows.map(b => ({
          id: b.id,
          roomId: b.room_id,
          roomName: b.room_name,
          roomType: b.room_type,
          roomPrice: parseFloat(b.room_price),
          image: b.image,
          checkIn: b.check_in ? b.check_in.toISOString().split('T')[0] : '',
          checkOut: b.check_out ? b.check_out.toISOString().split('T')[0] : '',
          nights: b.nights,
          totalGuests: b.total_guests,
          originalAmount: parseFloat(b.original_amount),
          discountAmount: parseFloat(b.discount_amount),
          pointsRedeemed: b.points_redeemed,
          pointsRedeemedValue: parseFloat(b.points_redeemed_value),
          finalAmount: parseFloat(b.final_amount),
          earnedPoints: b.earned_points,
          paymentMethod: b.payment_method,
          paymentCardLast4: b.payment_card_last4,
          bookingTime: b.booking_time ? new Date(b.booking_time).toISOString().replace('T', ' ').substring(0, 19) : '',
          status: b.status,
          guestName: b.guest_name,
          guestPhone: b.guest_phone,
          guestEmail: b.guest_email,
          guestNotes: b.guest_notes
        }));
        return res.json(bookings);
      }
    } catch (err) {
      console.error('Error fetching bookings from PostgreSQL:', err);
    }
    res.json([]);
  });

  // POST /api/bookings - Save or update booking
  app.post('/api/bookings', async (req, res) => {
    try {
      const b = req.body;
      if (!b || !b.id) return res.status(400).json({ error: 'Invalid booking body' });

      if (getIsDbConnected()) {
        await pool.query(
          `INSERT INTO bookings (
            id, room_id, room_name, room_type, room_price, image, check_in, check_out,
            nights, total_guests, original_amount, discount_amount, points_redeemed, points_redeemed_value,
            final_amount, earned_points, payment_method, payment_card_last4, booking_time, status,
            guest_name, guest_phone, guest_email, guest_notes
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
          ON CONFLICT (id) DO UPDATE SET
            status = EXCLUDED.status,
            guest_name = EXCLUDED.guest_name,
            guest_phone = EXCLUDED.guest_phone,
            guest_email = EXCLUDED.guest_email,
            guest_notes = EXCLUDED.guest_notes`,
          [
            b.id, b.roomId, b.roomName, b.roomType, b.roomPrice, b.image, b.checkIn, b.checkOut,
            b.nights, b.totalGuests, b.originalAmount, b.discountAmount, b.pointsRedeemed, b.pointsRedeemedValue,
            b.finalAmount, b.earnedPoints, b.paymentMethod, b.paymentCardLast4, b.bookingTime || new Date(), b.status,
            b.guestName, b.guestPhone, b.guestEmail, b.guestNotes
          ]
        );
      }
      res.json({ success: true, bookingId: b.id });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // =========================================================
  // VITE DEVELOPMENT MIDDLEWARE OR PRODUCTION STATIC SERVING
  // =========================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Aurora Hotel Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
