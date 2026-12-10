import pg from 'pg';
import bcrypt from 'bcryptjs';
import { config } from './env.js';
import {
  DEFAULT_BLOGS,
  DEFAULT_GLOBAL_SCHEMA,
  DEFAULT_PAGE_CONFIGS,
  DEFAULT_ROBOTS_TXT,
} from '../data/defaultCmsSeed.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 15,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

let dbReady = false;
let lastDbError = '';

export function isDatabaseReady() {
  return dbReady;
}

export function getLastDbError() {
  return lastDbError;
}

export async function query(text, params = []) {
  return pool.query(text, params);
}

async function createDatabaseIfMissing() {
  try {
    const parsed = new URL(config.databaseUrl);
    const targetDb = parsed.pathname.replace(/^\//, '');
    if (!targetDb || !/^[a-zA-Z0-9_]+$/.test(targetDb)) return false;

    const adminUrl = new URL(config.databaseUrl);
    adminUrl.pathname = '/postgres';

    const adminPool = new Pool({
      connectionString: adminUrl.toString(),
      max: 2,
      connectionTimeoutMillis: 5000,
    });

    try {
      const check = await adminPool.query('SELECT 1 FROM pg_database WHERE datname = $1', [
        targetDb,
      ]);
      if (check.rowCount === 0) {
        await adminPool.query(`CREATE DATABASE "${targetDb}"`);
        console.log(`✅ [PostgreSQL] Created database "${targetDb}".`);
      }
      return true;
    } finally {
      await adminPool.end();
    }
  } catch (createErr) {
    lastDbError = createErr.message;
    return false;
  }
}

export async function initDatabase() {
  try {
    try {
      await pool.query('SELECT 1');
    } catch (connErr) {
      // Error code 3D000 = database does not exist yet -> auto-create it
      if (connErr.code === '3D000') {
        const created = await createDatabaseIfMissing();
        if (!created) throw connErr;
        await pool.query('SELECT 1');
      } else {
        throw connErr;
      }
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name VARCHAR(120) NOT NULL DEFAULT 'Site Admin',
        role VARCHAR(32) NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
        failed_attempts INT NOT NULL DEFAULT 0,
        locked_until TIMESTAMPTZ NULL,
        last_login_at TIMESTAMPTZ NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS blogs (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        category VARCHAR(80) NOT NULL DEFAULT 'Pet Care',
        excerpt TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL,
        cover_image TEXT NOT NULL DEFAULT '',
        author_name VARCHAR(120) NOT NULL DEFAULT 'What Is My Pet Breed Editorial',
        seo_title VARCHAR(255) NOT NULL DEFAULT '',
        meta_description TEXT NOT NULL DEFAULT '',
        schema_json TEXT NOT NULL DEFAULT '',
        faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
        cta_banner JSONB NOT NULL DEFAULT '{}'::jsonb,
        published BOOLEAN NOT NULL DEFAULT true,
        published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS page_configs (
        id SERIAL PRIMARY KEY,
        page_key VARCHAR(120) UNIQUE NOT NULL,
        page_name VARCHAR(150) NOT NULL,
        route_path VARCHAR(200) NOT NULL,
        slug VARCHAR(150) NOT NULL,
        seo_title VARCHAR(255) NOT NULL DEFAULT '',
        meta_description TEXT NOT NULL DEFAULT '',
        schema_json TEXT NOT NULL DEFAULT '',
        faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
        cta_banner JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS global_settings (
        id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
        site_name VARCHAR(150) NOT NULL DEFAULT 'What Is My Pet Breed',
        global_schema_json TEXT NOT NULL DEFAULT '',
        global_head_code TEXT NOT NULL DEFAULT '',
        global_body_code TEXT NOT NULL DEFAULT '',
        default_cta_banner JSONB NOT NULL DEFAULT '{}'::jsonb,
        buy_me_coffee_url TEXT NOT NULL DEFAULT 'https://buymeacoffee.com/whatismypetbreed',
        sitemap_entries JSONB NOT NULL DEFAULT '[]'::jsonb,
        robots_txt TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      ALTER TABLE global_settings ADD COLUMN IF NOT EXISTS sitemap_entries JSONB NOT NULL DEFAULT '[]'::jsonb;
      ALTER TABLE global_settings ADD COLUMN IF NOT EXISTS robots_txt TEXT NOT NULL DEFAULT '';

      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'unread',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Seed initial single-role admin user if none exists
    const adminCheck = await pool.query('SELECT id FROM admins LIMIT 1');
    if (adminCheck.rowCount === 0) {
      const passwordHash = await bcrypt.hash(config.adminPassword, 12);
      await pool.query(
        `INSERT INTO admins (email, password_hash, name, role)
         VALUES ($1, $2, $3, 'admin')
         ON CONFLICT (email) DO NOTHING`,
        [config.adminEmail.toLowerCase(), passwordHash, 'Administrator']
      );
      console.log(`✅ [PostgreSQL] Seeded initial admin account: ${config.adminEmail.toLowerCase()}`);
    }

    // Seed global_settings singleton
    await pool.query(
      `INSERT INTO global_settings (id, site_name, global_schema_json, buy_me_coffee_url, robots_txt)
       VALUES (1, $1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [
        'What Is My Pet Breed',
        DEFAULT_GLOBAL_SCHEMA,
        'https://buymeacoffee.com/whatismypetbreed',
        DEFAULT_ROBOTS_TXT,
      ]
    );
    await pool.query(
      `UPDATE global_settings
       SET robots_txt = $1
       WHERE id = 1 AND (robots_txt IS NULL OR BTRIM(robots_txt) = '')`,
      [DEFAULT_ROBOTS_TXT]
    );

    // Seed default page_configs idempotently
    for (const page of DEFAULT_PAGE_CONFIGS) {
      await pool.query(
        `INSERT INTO page_configs (page_key, page_name, route_path, slug, seo_title, meta_description)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (page_key) DO NOTHING`,
        [
          page.page_key,
          page.page_name,
          page.route_path,
          page.slug,
          page.seo_title,
          page.meta_description,
        ]
      );
    }

    // Seed starter blogs only when table is empty
    const blogCount = await pool.query('SELECT COUNT(*)::int AS total FROM blogs');
    if (blogCount.rows[0]?.total === 0) {
      for (const post of DEFAULT_BLOGS) {
        await pool.query(
          `INSERT INTO blogs (title, slug, category, excerpt, content, author_name, seo_title, meta_description, published)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (slug) DO NOTHING`,
          [
            post.title,
            post.slug,
            post.category,
            post.excerpt,
            post.content,
            post.author_name,
            post.seo_title,
            post.meta_description,
            post.published,
          ]
        );
      }
      console.log(`✅ [PostgreSQL] Seeded ${DEFAULT_BLOGS.length} starter blog posts.`);
    }

    dbReady = true;
    lastDbError = '';
    console.log('✅ [PostgreSQL] Database connected, schema verified, and CMS ready.');
    return true;
  } catch (err) {
    dbReady = false;
    lastDbError = err.message;
    console.warn(
      `⚠️  [PostgreSQL] Database unavailable (${err.message}). Verify DATABASE_URL & ensure PostgreSQL is running.`
    );
    return false;
  }
}

export async function ensureDatabaseInitialized() {
  if (dbReady) return true;
  return initDatabase();
}
