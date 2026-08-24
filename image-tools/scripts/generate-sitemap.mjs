/**
 * Generates public/sitemap.xml with every static page, category page
 * and tool page so search engines can index each one individually.
 *
 * Run: npm run sitemap   (also runs automatically before every build)
 * If you change SITE_URL in src/config/seo.ts, update it here too.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const SITE_URL = 'https://pixeltools.app'; // keep in sync with src/config/seo.ts
const today = new Date().toISOString().slice(0, 10);

// Extract every tool route from the source data (no TS compilation needed)
const toolsSource = readFileSync(join(root, 'src/data/toolsList.ts'), 'utf8');
const toolRoutes = [...toolsSource.matchAll(/route:\s*'([^']+)'/g)].map((m) => m[1]);

// Extract categories from tools.ts
const categoriesSource = readFileSync(join(root, 'src/data/tools.ts'), 'utf8');
const categoryKeys = [
  ...categoriesSource.matchAll(/^\s{2}(\w+):\s*\{\s*name:/gm),
].map((m) => m[1]);

const staticPages = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/tools', priority: '0.9', changefreq: 'weekly' },
  { path: '/pricing', priority: '0.6', changefreq: 'monthly' },
  { path: '/about', priority: '0.5', changefreq: 'monthly' },
];

const urls = [];

for (const p of staticPages) {
  urls.push(
    `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`
  );
}

for (const key of categoryKeys) {
  urls.push(
    `  <url><loc>${SITE_URL}/category/${key}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`
  );
}

for (const route of toolRoutes) {
  urls.push(
    `  <url><loc>${SITE_URL}${route}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`
  );
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;

writeFileSync(join(root, 'public/sitemap.xml'), xml);
console.log(`sitemap.xml written: ${urls.length} URLs (${staticPages.length} pages, ${categoryKeys.length} categories, ${toolRoutes.length} tools)`);
