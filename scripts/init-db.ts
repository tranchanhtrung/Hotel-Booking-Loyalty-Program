import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

async function runInit() {
  console.log('🔄 Initializing Azure PostgreSQL Database Schema...');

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
    console.log('✅ Connected to target database server.');

    const schemaPath = path.join(process.cwd(), 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error('schema.sql not found at project root!');
    }

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await client.query(schemaSql);
    console.log('🎉 Database tables, constraints, and indexes created successfully!');
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Database initialization failed:', err);
    process.exit(1);
  }
}

runInit();
