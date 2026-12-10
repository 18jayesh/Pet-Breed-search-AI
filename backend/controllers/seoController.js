import { z } from 'zod';
import { ensureDatabaseInitialized, isDatabaseReady, query } from '../config/db.js';
import { DEFAULT_BLOGS, DEFAULT_ROBOTS_TXT } from '../data/defaultCmsSeed.js';

const SITE_URL = (process.env.SITE_URL || 'https://whatismypetbreed.com').replace(/\/+$/, '');

const STATIC_ROUTES = [
  { path: '/', title: 'Home — AI Pet Breed Identifier & Calculators', section: 'Main & Scanners', changefreq: 'weekly', priority: '1.0' },
  { path: '/ai-dog-breed-identifier', title: 'AI Dog Breed Scanner & Dog Calculators Hub', section: 'Main & Scanners', changefreq: 'weekly', priority: '0.95' },
  { path: '/ai-cat-breed-identifier', title: 'AI Cat Breed Identifier by Picture', section: 'Main & Scanners', changefreq: 'weekly', priority: '0.95' },
  { path: '/tools', title: 'All 15 Dog & Cat Calculators Hub', section: 'Main & Scanners', changefreq: 'weekly', priority: '0.9' },
  // Cat Calculators
  { path: '/tools/cat-age-calculator', title: 'Cat Age Calculator', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/cat-calorie-calculator', title: 'Cat Calorie Calculator', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/cat-coat-color-calculator', title: 'Cat Coat Color Genetics Calculator', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/cat-size-by-breed-calculator', title: 'Cat Size by Breed Calculator', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/kitten-growth-calculator', title: 'Kitten Growth & Milestone Tracker', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/cat-benadryl-dosage-calculator', title: 'Cat Benadryl Dosage Calculator', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/cat-surgery-cost-calculator', title: 'Cat Surgery Cost Calculator', section: 'Cat Calculators', changefreq: 'monthly', priority: '0.85' },
  // Dog Calculators
  { path: '/tools/dog-age-calculator', title: 'Dog Age Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/dog-coat-color-calculator', title: 'Dog Coat Color Genetics Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/dog-calorie-calculator', title: 'Dog Calorie Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/dog-cost-calculator', title: 'Dog Ownership Cost Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/dog-benadryl-dosage-calculator', title: 'Dog Benadryl Dosage Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/puppy-growth-predictor', title: 'Puppy Growth Predictor', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/dog-size-calculator', title: 'Dog Size by Breed Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  { path: '/tools/dog-surgery-cost-calculator', title: 'Dog Surgery Cost Calculator', section: 'Dog Calculators', changefreq: 'monthly', priority: '0.85' },
  // Resources
  { path: '/blogs', title: 'Pet Care & Breed Science Blogs', section: 'Resources', changefreq: 'daily', priority: '0.85' },
  { path: '/about', title: 'About Us', section: 'Resources', changefreq: 'monthly', priority: '0.75' },
  { path: '/contact', title: 'Contact Us', section: 'Resources', changefreq: 'monthly', priority: '0.7' },
  { path: '/sitemap', title: 'HTML Sitemap', section: 'Resources', changefreq: 'daily', priority: '0.6' },
];

const sitemapEntrySchema = z.object({
  id: z.string().max(80).optional(),
  title: z.string().trim().min(1, 'Link title is required.').max(150),
  path: z
    .string()
    .trim()
    .min(1, 'Path or URL is required.')
    .max(300)
    .refine((val) => val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'), {
      message: 'Path must start with / (or https://).',
    }),
  section: z.string().trim().min(1).max(80).default('Custom Links'),
  changefreq: z.enum(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']).default('weekly'),
  priority: z.string().trim().regex(/^(0(\.\d{1,2})?|1(\.0{1,2})?)$/, 'Priority must be between 0.0 and 1.0').default('0.8'),
  enabled: z.boolean().default(true),
});

const updateSeoFilesSchema = z.object({
  sitemapEntries: z.array(sitemapEntrySchema).max(200).default([]),
  robotsTxt: z.string().max(20000).default(DEFAULT_ROBOTS_TXT),
});

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatIsoDate(dateVal) {
  try {
    return new Date(dateVal || Date.now()).toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

function normalizePath(pathVal) {
  if (!pathVal) return '/';
  if (pathVal.startsWith('http://') || pathVal.startsWith('https://')) return pathVal;
  return pathVal.startsWith('/') ? pathVal : `/${pathVal}`;
}

export async function buildSitemapDataset() {
  const today = new Date().toISOString().split('T')[0];
  const itemMap = new Map();

  for (const item of STATIC_ROUTES) {
    itemMap.set(item.path, {
      path: item.path,
      loc: `${SITE_URL}${item.path === '/' ? '/' : item.path}`,
      title: item.title,
      section: item.section,
      lastmod: today,
      changefreq: item.changefreq,
      priority: item.priority,
      source: 'system',
    });
  }

  let robotsTxt = DEFAULT_ROBOTS_TXT;
  let customEntries = [];
  let dbSource = 'fallback';

  if (isDatabaseReady()) {
    dbSource = 'postgres';
    const [pagesRes, blogsRes, globalRes] = await Promise.all([
      query('SELECT page_name, route_path, slug, seo_title, updated_at FROM page_configs ORDER BY id ASC'),
      query(
        'SELECT title, slug, category, updated_at, published_at FROM blogs WHERE published = true ORDER BY published_at DESC'
      ),
      query('SELECT sitemap_entries, robots_txt FROM global_settings WHERE id = 1 LIMIT 1'),
    ]);

    for (const p of pagesRes.rows) {
      const cleanRoute = (p.route_path || '').trim();
      if (cleanRoute && itemMap.has(cleanRoute)) {
        const existing = itemMap.get(cleanRoute);
        existing.lastmod = formatIsoDate(p.updated_at);
        if (p.page_name) existing.title = p.page_name;
      }

      const customSlug = (p.slug || '').trim().replace(/^\/+/, '');
      if (customSlug && !customSlug.startsWith('admin')) {
        const customPath =
          cleanRoute.startsWith('/tools/') && !customSlug.startsWith('tools/')
            ? `/tools/${customSlug}`
            : `/${customSlug}`;
        if (!itemMap.has(customPath)) {
          itemMap.set(customPath, {
            path: customPath,
            loc: `${SITE_URL}${customPath}`,
            title: p.seo_title || p.page_name || customSlug,
            section: cleanRoute.startsWith('/tools/') ? 'Custom Tool Slugs' : 'Custom Page Slugs',
            lastmod: formatIsoDate(p.updated_at),
            changefreq: 'monthly',
            priority: '0.8',
            source: 'page_slug',
          });
        }
      }
    }

    for (const b of blogsRes.rows) {
      const blogPath = `/blogs/${b.slug}`;
      itemMap.set(blogPath, {
        path: blogPath,
        loc: `${SITE_URL}${blogPath}`,
        title: b.title,
        section: 'Blog Articles',
        category: b.category,
        lastmod: formatIsoDate(b.updated_at || b.published_at),
        changefreq: 'weekly',
        priority: '0.75',
        source: 'blog',
      });
    }

    const globalRow = globalRes.rows[0];
    if (globalRow) {
      if (globalRow.robots_txt && globalRow.robots_txt.trim()) {
        robotsTxt = globalRow.robots_txt;
      }
      if (Array.isArray(globalRow.sitemap_entries)) {
        customEntries = globalRow.sitemap_entries;
        for (const entry of customEntries) {
          if (entry.enabled === false) continue;
          const normPath = normalizePath(entry.path);
          if (normPath.startsWith('/admin')) continue;
          const loc = normPath.startsWith('http') ? normPath : `${SITE_URL}${normPath}`;
          itemMap.set(normPath, {
            path: normPath,
            loc,
            title: entry.title || normPath,
            section: entry.section || 'Custom Links',
            lastmod: today,
            changefreq: entry.changefreq || 'weekly',
            priority: entry.priority || '0.8',
            source: 'admin_custom',
          });
        }
      }
    }
  } else {
    for (const b of DEFAULT_BLOGS) {
      const blogPath = `/blogs/${b.slug}`;
      itemMap.set(blogPath, {
        path: blogPath,
        loc: `${SITE_URL}${blogPath}`,
        title: b.title,
        section: 'Blog Articles',
        category: b.category,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.75',
        source: 'blog',
      });
    }
  }

  return {
    source: dbSource,
    siteUrl: SITE_URL,
    generatedAt: new Date().toISOString(),
    items: Array.from(itemMap.values()),
    customEntries,
    robotsTxt,
  };
}

export async function getDynamicSitemap(req, res) {
  try {
    await ensureDatabaseInitialized().catch(() => false);
    const dataset = await buildSitemapDataset();
    const urlsXml = dataset.items
      .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300');
    return res.status(200).send(xml);
  } catch (err) {
    console.error('[Sitemap] Generation failed:', err.message);
    return res.status(500).send('Unable to generate sitemap');
  }
}

export async function getDynamicRobotsTxt(req, res) {
  try {
    await ensureDatabaseInitialized().catch(() => false);
    let content = DEFAULT_ROBOTS_TXT;
    if (isDatabaseReady()) {
      const r = await query('SELECT robots_txt FROM global_settings WHERE id = 1 LIMIT 1');
      if (r.rows[0]?.robots_txt?.trim()) {
        content = r.rows[0].robots_txt;
      }
    }
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300');
    return res.status(200).send(content.endsWith('\n') ? content : `${content}\n`);
  } catch (err) {
    console.error('[Robots.txt] Generation failed:', err.message);
    return res.status(500).type('text/plain').send(DEFAULT_ROBOTS_TXT);
  }
}

export async function getPublicSitemapJson(req, res, next) {
  try {
    await ensureDatabaseInitialized().catch(() => false);
    const dataset = await buildSitemapDataset();
    return res.status(200).json({
      success: true,
      source: dataset.source,
      siteUrl: dataset.siteUrl,
      generatedAt: dataset.generatedAt,
      totalUrls: dataset.items.length,
      items: dataset.items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function adminGetSeoFiles(req, res, next) {
  try {
    const ready = await ensureDatabaseInitialized();
    if (!ready) {
      return res.status(503).json({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'PostgreSQL database is currently unavailable.' },
      });
    }
    const dataset = await buildSitemapDataset();
    return res.status(200).json({
      success: true,
      sitemapEntries: dataset.customEntries,
      robotsTxt: dataset.robotsTxt,
      liveItems: dataset.items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateSeoFiles(req, res, next) {
  try {
    const ready = await ensureDatabaseInitialized();
    if (!ready) {
      return res.status(503).json({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'PostgreSQL database is currently unavailable.' },
      });
    }

    const parsed = updateSeoFilesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid sitemap or robots.txt data.',
        },
      });
    }

    const normalizedEntries = parsed.data.sitemapEntries.map((entry, idx) => ({
      ...entry,
      id: entry.id || `custom-${Date.now()}-${idx}`,
      path: normalizePath(entry.path),
    }));

    await query(
      `UPDATE global_settings
       SET sitemap_entries = $1::jsonb,
           robots_txt = $2,
           updated_at = NOW()
       WHERE id = 1`,
      [JSON.stringify(normalizedEntries), parsed.data.robotsTxt]
    );

    const dataset = await buildSitemapDataset();
    return res.status(200).json({
      success: true,
      sitemapEntries: dataset.customEntries,
      robotsTxt: dataset.robotsTxt,
      liveItems: dataset.items,
      message: 'Sitemap links and robots.txt saved & synced to frontend and /sitemap.xml!',
    });
  } catch (err) {
    return next(err);
  }
}
