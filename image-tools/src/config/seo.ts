/**
 * Central SEO configuration.
 * IMPORTANT: When you deploy, replace SITE_URL with your real domain
 * (no trailing slash) and update it in public/robots.txt + regenerate the sitemap:
 *   npm run sitemap
 */
export const SITE_URL = 'https://pixeltools.app';

export const SITE_NAME = 'PixelTools';
export const SITE_TAGLINE = 'Free Online Image Tools';
export const DEFAULT_DESCRIPTION =
  'PixelTools – 155+ free online image tools. Compress, resize, crop, convert, edit, upscale, remove backgrounds, extract text (OCR) and more. No sign-up, no watermarks, works right in your browser.';
export const OG_IMAGE = '/og-image.png';
export const TWITTER_HANDLE = '@pixeltools';

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export interface PageSeo {
  title: string;
  description: string;
  keywords?: string[];
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

/** Build keyword-rich SEO fields for a tool page from its data. */
export function buildToolSeo(
  tool: { name: string; description: string; category: string; formats: string[]; id: string },
  categoryName: string
): PageSeo {
  const nameLower = tool.name.toLowerCase();
  const catLower = categoryName.toLowerCase();
  const formatKeywords = tool.formats.flatMap((f) => [
    `${f.toLowerCase()} ${catLower}`,
    `${f.toLowerCase()} tool online`,
  ]);
  return {
    title: `${tool.name} - Free Online ${categoryName} Tool`,
    description: `${tool.description}. Free, fast and secure – runs entirely in your browser with no sign-up and no watermarks. Supports ${tool.formats.join(', ')}. Try the ${nameLower} now.`,
    keywords: [
      nameLower,
      `${nameLower} online`,
      `free ${nameLower}`,
      `${nameLower} free`,
      `${nameLower} no watermark`,
      `${catLower} tools`,
      `image ${catLower}`,
      ...formatKeywords,
    ],
    path: `/tools/${tool.id}`,
    jsonLd: undefined,
  };
}
