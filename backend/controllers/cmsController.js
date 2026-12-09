import { z } from 'zod';
import { isDatabaseReady, query } from '../config/db.js';
import { DEFAULT_GLOBAL_SCHEMA, DEFAULT_PAGE_CONFIGS } from '../data/defaultCmsSeed.js';

const faqItemSchema = z.object({
  question: z.string().trim().min(1, 'FAQ question is required.').max(400),
  answer: z.string().trim().min(1, 'FAQ answer is required.').max(2000),
});

const ctaBannerSchema = z.object({
  enabled: z.boolean().default(false),
  badge: z.string().trim().max(80).default(''),
  heading: z.string().trim().max(200).default(''),
  subheading: z.string().trim().max(500).default(''),
  buttonText: z.string().trim().max(80).default(''),
  buttonUrl: z.string().trim().max(300).default('/'),
});

const pageUpdateSchema = z.object({
  slug: z.string().trim().max(150).default(''),
  seo_title: z.string().trim().max(255).default(''),
  meta_description: z.string().trim().max(500).default(''),
  schema_json: z.string().max(20000).default(''),
  faqs: z.array(faqItemSchema).max(30).default([]),
  cta_banner: ctaBannerSchema.default({ enabled: false }),
});

const globalUpdateSchema = z.object({
  site_name: z.string().trim().min(1).max(150).default('What Is My Pet Breed'),
  global_schema_json: z.string().max(30000).default(''),
  global_head_code: z.string().max(30000).default(''),
  global_body_code: z.string().max(30000).default(''),
  default_cta_banner: ctaBannerSchema.default({ enabled: false }),
  buy_me_coffee_url: z.string().trim().url().max(300).default('https://buymeacoffee.com/whatismypetbreed'),
});

const blogPayloadSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(255),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and hyphens.'),
  category: z.string().trim().min(1).max(80).default('Pet Care'),
  excerpt: z.string().trim().max(1000).default(''),
  content: z.string().trim().min(10, 'Blog content is too short.').max(100000),
  cover_image: z.string().trim().max(500).default(''),
  author_name: z.string().trim().max(120).default('What Is My Pet Breed Editorial'),
  seo_title: z.string().trim().max(255).default(''),
  meta_description: z.string().trim().max(500).default(''),
  schema_json: z.string().max(20000).default(''),
  faqs: z.array(faqItemSchema).max(20).default([]),
  cta_banner: ctaBannerSchema.default({ enabled: false }),
  published: z.boolean().default(true),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(255),
  subject: z.string().trim().min(2, 'Subject is required.').max(255),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(5000),
});

function validateOptionalJson(jsonText, fieldLabel) {
  const trimmed = (jsonText || '').trim();
  if (!trimmed) return null;
  try {
    JSON.parse(trimmed);
    return null;
  } catch {
    return `${fieldLabel} must be valid JSON (JSON-LD).`;
  }
}

function ensureDb(res) {
  if (!isDatabaseReady()) {
    res.status(503).json({
      success: false,
      error: {
        code: 'DB_UNAVAILABLE',
        message: 'PostgreSQL database is currently unavailable.',
      },
    });
    return false;
  }
  return true;
}

// ============================================================
// PUBLIC ENDPOINTS
// ============================================================

export async function getPublicBootstrap(req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return res.status(200).json({
        success: true,
        source: 'fallback',
        globalSettings: {
          site_name: 'What Is My Pet Breed',
          global_schema_json: DEFAULT_GLOBAL_SCHEMA,
          global_head_code: '',
          global_body_code: '',
          default_cta_banner: { enabled: false },
          buy_me_coffee_url: 'https://buymeacoffee.com/whatismypetbreed',
        },
        pages: DEFAULT_PAGE_CONFIGS.map((p) => ({
          ...p,
          schema_json: '',
          faqs: [],
          cta_banner: { enabled: false },
        })),
      });
    }

    const [globalRes, pagesRes] = await Promise.all([
      query('SELECT * FROM global_settings WHERE id = 1 LIMIT 1'),
      query('SELECT * FROM page_configs ORDER BY id ASC'),
    ]);

    return res.status(200).json({
      success: true,
      source: 'postgres',
      globalSettings: globalRes.rows[0] || null,
      pages: pagesRes.rows,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicBlogs(req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return res.status(200).json({ success: true, blogs: [], source: 'offline' });
    }

    const category = (req.query.category || '').trim();
    const search = (req.query.q || '').trim();

    let sql = `SELECT id, title, slug, category, excerpt, cover_image, author_name, published_at, created_at
               FROM blogs
               WHERE published = true`;
    const params = [];

    if (category && category !== 'All') {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      sql += ` AND (title ILIKE $${params.length} OR excerpt ILIKE $${params.length})`;
    }

    sql += ' ORDER BY published_at DESC, id DESC';

    const result = await query(sql, params);
    return res.status(200).json({ success: true, blogs: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicBlogBySlug(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const { slug } = req.params;
    const result = await query(
      'SELECT * FROM blogs WHERE slug = $1 AND published = true LIMIT 1',
      [slug]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'BLOG_NOT_FOUND', message: 'Blog article not found.' },
      });
    }
    return res.status(200).json({ success: true, blog: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function submitContactMessage(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Please check your form fields.',
        },
      });
    }

    const { name, email, subject, message } = parsed.data;
    const result = await query(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, created_at`,
      [name, email, subject, message]
    );

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! We have received your message.',
      id: result.rows[0].id,
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================================
// ADMIN CMS ENDPOINTS
// ============================================================

export async function adminGetPages(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const result = await query('SELECT * FROM page_configs ORDER BY id ASC');
    return res.status(200).json({ success: true, pages: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdatePage(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const { pageKey } = req.params;
    const parsed = pageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid page configuration.',
        },
      });
    }

    const jsonErr = validateOptionalJson(parsed.data.schema_json, 'Page Schema JSON-LD');
    if (jsonErr) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_JSON_LD', message: jsonErr },
      });
    }

    const { slug, seo_title, meta_description, schema_json, faqs, cta_banner } = parsed.data;

    const result = await query(
      `UPDATE page_configs
       SET slug = $1,
           seo_title = $2,
           meta_description = $3,
           schema_json = $4,
           faqs = $5::jsonb,
           cta_banner = $6::jsonb,
           updated_at = NOW()
       WHERE page_key = $7
       RETURNING *`,
      [
        slug,
        seo_title,
        meta_description,
        schema_json,
        JSON.stringify(faqs),
        JSON.stringify(cta_banner),
        pageKey,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'PAGE_NOT_FOUND', message: 'Page config not found.' },
      });
    }

    return res.status(200).json({ success: true, page: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function adminGetGlobalSettings(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const result = await query('SELECT * FROM global_settings WHERE id = 1 LIMIT 1');
    return res.status(200).json({ success: true, settings: result.rows[0] || null });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateGlobalSettings(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const parsed = globalUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid global settings payload.',
        },
      });
    }

    const jsonErr = validateOptionalJson(parsed.data.global_schema_json, 'Global Schema JSON-LD');
    if (jsonErr) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_JSON_LD', message: jsonErr },
      });
    }

    const {
      site_name,
      global_schema_json,
      global_head_code,
      global_body_code,
      default_cta_banner,
      buy_me_coffee_url,
    } = parsed.data;

    const result = await query(
      `UPDATE global_settings
       SET site_name = $1,
           global_schema_json = $2,
           global_head_code = $3,
           global_body_code = $4,
           default_cta_banner = $5::jsonb,
           buy_me_coffee_url = $6,
           updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [
        site_name,
        global_schema_json,
        global_head_code,
        global_body_code,
        JSON.stringify(default_cta_banner),
        buy_me_coffee_url,
      ]
    );

    return res.status(200).json({ success: true, settings: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function adminListBlogs(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const result = await query('SELECT * FROM blogs ORDER BY created_at DESC, id DESC');
    return res.status(200).json({ success: true, blogs: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function adminCreateBlog(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const parsed = blogPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid blog data.',
        },
      });
    }

    const jsonErr = validateOptionalJson(parsed.data.schema_json, 'Blog Schema JSON-LD');
    if (jsonErr) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_JSON_LD', message: jsonErr },
      });
    }

    const b = parsed.data;
    const result = await query(
      `INSERT INTO blogs (
         title, slug, category, excerpt, content, cover_image,
         author_name, seo_title, meta_description, schema_json, faqs, cta_banner, published
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13)
       RETURNING *`,
      [
        b.title,
        b.slug,
        b.category,
        b.excerpt,
        b.content,
        b.cover_image,
        b.author_name,
        b.seo_title || b.title,
        b.meta_description || b.excerpt,
        b.schema_json,
        JSON.stringify(b.faqs),
        JSON.stringify(b.cta_banner),
        b.published,
      ]
    );

    return res.status(201).json({ success: true, blog: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_SLUG', message: 'A blog post with this slug already exists.' },
      });
    }
    return next(err);
  }
}

export async function adminUpdateBlog(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Invalid blog ID.' },
      });
    }

    const parsed = blogPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid blog data.',
        },
      });
    }

    const jsonErr = validateOptionalJson(parsed.data.schema_json, 'Blog Schema JSON-LD');
    if (jsonErr) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_JSON_LD', message: jsonErr },
      });
    }

    const b = parsed.data;
    const result = await query(
      `UPDATE blogs
       SET title = $1,
           slug = $2,
           category = $3,
           excerpt = $4,
           content = $5,
           cover_image = $6,
           author_name = $7,
           seo_title = $8,
           meta_description = $9,
           schema_json = $10,
           faqs = $11::jsonb,
           cta_banner = $12::jsonb,
           published = $13,
           updated_at = NOW()
       WHERE id = $14
       RETURNING *`,
      [
        b.title,
        b.slug,
        b.category,
        b.excerpt,
        b.content,
        b.cover_image,
        b.author_name,
        b.seo_title || b.title,
        b.meta_description || b.excerpt,
        b.schema_json,
        JSON.stringify(b.faqs),
        JSON.stringify(b.cta_banner),
        b.published,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'BLOG_NOT_FOUND', message: 'Blog article not found.' },
      });
    }

    return res.status(200).json({ success: true, blog: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_SLUG', message: 'Another blog post already uses this slug.' },
      });
    }
    return next(err);
  }
}

export async function adminDeleteBlog(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Invalid blog ID.' },
      });
    }

    const result = await query('DELETE FROM blogs WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'BLOG_NOT_FOUND', message: 'Blog article not found.' },
      });
    }
    return res.status(200).json({ success: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}

export async function adminListMessages(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const result = await query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC');
    return res.status(200).json({ success: true, messages: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateMessageStatus(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const id = parseInt(req.params.id, 10);
    const status = req.body?.status;
    if (!['unread', 'read', 'archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATUS', message: 'Invalid status value.' },
      });
    }
    const result = await query(
      'UPDATE contact_messages SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Message not found.' },
      });
    }
    return res.status(200).json({ success: true, message: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function adminDeleteMessage(req, res, next) {
  try {
    if (!ensureDb(res)) return;
    const id = parseInt(req.params.id, 10);
    const result = await query('DELETE FROM contact_messages WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Message not found.' },
      });
    }
    return res.status(200).json({ success: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
